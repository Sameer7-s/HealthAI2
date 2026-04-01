"""
data_sepsis.py -- MIMIC-III Sepsis Case Extraction Pipeline
===========================================================
Extracts and prepares real sepsis patient cases from the MIMIC-III clinical
database demo for use in the OpenEnv medical-triage environment.

Usage:
    python -m server.data_sepsis          (from project root)
    python server/data_sepsis.py          (direct invocation)

Outputs:
    dataset/sepsis_cases.json   -- 10 processed cases ready for environment
    dataset/sepsis_stats.txt    -- summary statistics
"""

from __future__ import annotations

import json
import math
import os
import sys
import warnings
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

import numpy as np
import pandas as pd

warnings.filterwarnings("ignore", category=pd.errors.DtypeWarning)

# ═══════════════════════════════════════════════════════════════════
# Configuration
# ═══════════════════════════════════════════════════════════════════

# Path to the raw MIMIC-III demo CSVs
MIMIC_DATA_DIR = Path(
    os.environ.get(
        "MIMIC_DATA_DIR",
        r"c:\Users\owais\Desktop\mimic-iii-clinical-database-demo-1.4",
    )
)

# Output directory (inside the HealthAI2 project)
PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = PROJECT_ROOT / "dataset"

# ─── ICD-9 codes that indicate sepsis / septic shock ────────────
SEPSIS_ICD9_CODES: Dict[str, str] = {
    "99591": "Sepsis",
    "99592": "Severe sepsis",
    "78552": "Septic shock",
    "03810": "Septicemia (staph)",
    "03811": "Septicemia (MRSA)",
}

# ─── CHARTEVENTS ITEMID mappings ────────────────────────────────
VITAL_ITEMIDS: Dict[str, List[int]] = {
    "HR":   [211, 220045],
    "SBP":  [51, 442, 455, 6701, 220179, 220050],
    "DBP":  [8368, 8440, 8441, 8555, 220180, 220051],
    "MAP":  [456, 52, 6702, 443, 220052, 220181, 225312],
    "Resp": [618, 615, 220210, 224690],
    "Temp_F": [678, 223761],   # Fahrenheit -- will be converted
    "Temp_C": [223762, 676],   # Celsius
    "O2Sat": [646, 220277],
    "GCS":  [198, 220739],
}

# Flatten into a single lookup: itemid -> vital name
ITEMID_TO_VITAL: Dict[int, str] = {}
for vital_name, ids in VITAL_ITEMIDS.items():
    for iid in ids:
        ITEMID_TO_VITAL[iid] = vital_name

ALL_VITAL_ITEMIDS: Set[int] = set(ITEMID_TO_VITAL.keys())

# ─── LABEVENTS ITEMID mappings ──────────────────────────────────
LAB_ITEMIDS: Dict[str, int] = {
    "Lactate":    50813,
    "WBC":        51301,
    "Creatinine": 50912,
    "Glucose":    50931,
    "Bilirubin":  50885,
    "Platelets":  51265,
}
LAB_ITEMID_TO_NAME: Dict[int, str] = {v: k for k, v in LAB_ITEMIDS.items()}
ALL_LAB_ITEMIDS: Set[int] = set(LAB_ITEMIDS.values())

# Vitals expected per hour (for data-completeness calculation)
EXPECTED_VITALS = ["HR", "SBP", "MAP", "Resp", "Temp_C", "O2Sat"]

CHUNK_SIZE = 100_000  # rows per chunk when reading CHARTEVENTS

MAX_RETRIES = 3  # max retries per step before moving on
CHECKPOINT_FILE = OUTPUT_DIR / "progress_checkpoint.json"


# ===================================================================
# Checkpoint / Resume system
# ===================================================================

def _save_checkpoint(step: str, data: Dict[str, Any]) -> None:
    """Persist progress after a major step so the pipeline can resume."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    existing = _load_checkpoint()
    existing["last_completed_step"] = step
    existing["steps"] = existing.get("steps", {})
    existing["steps"][step] = data
    with open(CHECKPOINT_FILE, "w", encoding="utf-8") as f:
        json.dump(existing, f, indent=2, default=str)
    print(f"  [checkpoint] Saved progress after {step}")


def _load_checkpoint() -> Dict[str, Any]:
    """Load existing checkpoint if available."""
    if CHECKPOINT_FILE.exists():
        try:
            with open(CHECKPOINT_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except (json.JSONDecodeError, IOError):
            return {}
    return {}


def _clear_checkpoint() -> None:
    """Remove checkpoint file after successful completion."""
    if CHECKPOINT_FILE.exists():
        CHECKPOINT_FILE.unlink()
        print("  [checkpoint] Cleared -- pipeline complete")


def _step_completed(checkpoint: Dict[str, Any], step: str) -> bool:
    """Check whether a step was already completed in a previous run."""
    return step in checkpoint.get("steps", {})


# ===================================================================
# Retry decorator
# ===================================================================

def _retry(step_name: str, fn, *args, **kwargs):
    """Run *fn* up to MAX_RETRIES times, printing status on each retry."""
    last_err = None
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            return fn(*args, **kwargs)
        except Exception as exc:
            last_err = exc
            if attempt < MAX_RETRIES:
                print(f"  [!] {step_name} failed (attempt {attempt}/{MAX_RETRIES}): {exc}")
                print(f"  Retrying step {step_name}...")
            else:
                print(f"  [!] {step_name} failed after {MAX_RETRIES} attempts: {exc}")
    raise RuntimeError(
        f"{step_name} failed after {MAX_RETRIES} retries"
    ) from last_err


# ═══════════════════════════════════════════════════════════════════
# Helper: normalise column names to lowercase
# ═══════════════════════════════════════════════════════════════════

def _normalise_cols(df: pd.DataFrame) -> pd.DataFrame:
    """Lowercase all column names for consistency."""
    df.columns = [c.lower() for c in df.columns]
    return df


def _read_csv(name: str, **kwargs) -> pd.DataFrame:
    """Read a MIMIC CSV and normalise column names."""
    path = MIMIC_DATA_DIR / name
    if not path.exists():
        raise FileNotFoundError(f"Missing MIMIC file: {path}")
    df = pd.read_csv(path, **kwargs)
    return _normalise_cols(df)


# ═══════════════════════════════════════════════════════════════════
# STEP 1 -- Identify sepsis patients using ICD-9 codes
# ═══════════════════════════════════════════════════════════════════

def identify_sepsis_patients() -> pd.DataFrame:
    """Return DataFrame of sepsis-diagnosis rows with columns:
       subject_id, hadm_id, icd9_code, sepsis_label
    """
    print("STEP 1 -- Identifying sepsis patients via ICD-9 codes...")
    diag = _read_csv("DIAGNOSES_ICD.csv")
    diag["icd9_code"] = diag["icd9_code"].astype(str).str.strip()

    mask = diag["icd9_code"].isin(SEPSIS_ICD9_CODES.keys())
    sepsis_diag = diag.loc[mask, ["subject_id", "hadm_id", "icd9_code"]].copy()
    sepsis_diag["sepsis_label"] = sepsis_diag["icd9_code"].map(SEPSIS_ICD9_CODES)

    unique_patients = sepsis_diag["subject_id"].nunique()
    unique_admissions = sepsis_diag["hadm_id"].nunique()
    print(f"  -> Found {len(sepsis_diag)} diagnosis rows, "
          f"{unique_patients} unique patients, "
          f"{unique_admissions} unique admissions")
    return sepsis_diag


# ═══════════════════════════════════════════════════════════════════
# STEP 2 -- Extract ICU stays
# ═══════════════════════════════════════════════════════════════════

def extract_icu_stays(
    sepsis_diag: pd.DataFrame,
) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """Return (sepsis_icu_stays, nonsepsis_icu_stays) DataFrames."""
    print("STEP 2 -- Extracting ICU stays...")
    icu = _read_csv("ICUSTAYS.csv")
    icu["intime"] = pd.to_datetime(icu["intime"])
    icu["outtime"] = pd.to_datetime(icu["outtime"])

    # Sepsis ICU stays: join on subject_id + hadm_id
    sepsis_keys = sepsis_diag[["subject_id", "hadm_id"]].drop_duplicates()
    sepsis_icu = icu.merge(sepsis_keys, on=["subject_id", "hadm_id"], how="inner")

    # Non-sepsis ICU stays: controls
    all_sepsis_hadm = set(sepsis_keys["hadm_id"])
    nonsepsis_icu = icu[~icu["hadm_id"].isin(all_sepsis_hadm)].copy()

    print(f"  -> Sepsis ICU stays: {len(sepsis_icu)}")
    print(f"  -> Non-sepsis ICU stays (controls): {len(nonsepsis_icu)}")
    return sepsis_icu, nonsepsis_icu


# ═══════════════════════════════════════════════════════════════════
# STEP 3 -- Extract hourly vitals from CHARTEVENTS (chunked)
# ═══════════════════════════════════════════════════════════════════

def extract_hourly_vitals(
    target_icustay_ids: Set[int],
    target_subject_ids: Set[int],
    icu_intimes: Dict[int, datetime],
    start_chunk: int = 0,
    prior_records: Optional[List[Dict[str, Any]]] = None,
) -> Tuple[pd.DataFrame, int]:
    """Read CHARTEVENTS in chunks, filtering to target patients + vital ITEMIDs.

    Supports resuming from *start_chunk* with *prior_records* already collected.
    Returns (DataFrame, last_chunk_processed).
    """
    print("STEP 3 -- Extracting hourly vitals from CHARTEVENTS (chunked)...")
    if start_chunk > 0:
        print(f"  Resuming from chunk {start_chunk + 1}...")
    records: List[Dict[str, Any]] = list(prior_records or [])

    chunk_num = 0
    path = MIMIC_DATA_DIR / "CHARTEVENTS.csv"
    for chunk in pd.read_csv(path, chunksize=CHUNK_SIZE):
        chunk_num += 1

        # Skip chunks that were already processed in a previous run
        if chunk_num <= start_chunk:
            continue

        chunk = _normalise_cols(chunk)

        if chunk_num % 5 == 1:
            print(f"  Processing chunk {chunk_num}...")

        # Filter to target subjects and vital ITEMIDs
        mask = (
            chunk["subject_id"].isin(target_subject_ids)
            & chunk["itemid"].isin(ALL_VITAL_ITEMIDS)
            & chunk["icustay_id"].notna()
        )
        filtered = chunk.loc[mask].copy()
        if filtered.empty:
            continue

        filtered["icustay_id"] = filtered["icustay_id"].astype(int)
        filtered = filtered[filtered["icustay_id"].isin(target_icustay_ids)]
        if filtered.empty:
            continue

        filtered["charttime"] = pd.to_datetime(filtered["charttime"], errors="coerce")
        filtered = filtered.dropna(subset=["charttime", "valuenum"])
        filtered["valuenum"] = pd.to_numeric(filtered["valuenum"], errors="coerce")
        filtered = filtered.dropna(subset=["valuenum"])

        # Map itemid to vital name
        filtered["vital_name"] = filtered["itemid"].map(ITEMID_TO_VITAL)

        # Convert Fahrenheit to Celsius
        f_mask = filtered["vital_name"] == "Temp_F"
        if f_mask.any():
            filtered.loc[f_mask, "valuenum"] = (
                (filtered.loc[f_mask, "valuenum"] - 32.0) * 5.0 / 9.0
            )
            filtered.loc[f_mask, "vital_name"] = "Temp_C"

        # Compute hour offset from ICU admission
        for _, row in filtered.iterrows():
            icu_id = row["icustay_id"]
            if icu_id not in icu_intimes:
                continue
            intime = icu_intimes[icu_id]
            delta = row["charttime"] - intime
            hour = int(delta.total_seconds() // 3600)
            if 0 <= hour < 48:  # keep first 48 hours (select first 12 later)
                records.append({
                    "icustay_id": icu_id,
                    "hour": hour,
                    "vital_name": row["vital_name"],
                    "valuenum": row["valuenum"],
                })

    print(f"  -> Processed {chunk_num} chunks, extracted {len(records)} vital records")
    if not records:
        return pd.DataFrame(columns=["icustay_id", "hour", "vital_name", "valuenum"]), chunk_num
    return pd.DataFrame(records), chunk_num


# ═══════════════════════════════════════════════════════════════════
# STEP 4 -- Resample to hourly buckets
# ═══════════════════════════════════════════════════════════════════

def resample_hourly(
    vitals_df: pd.DataFrame,
    max_hours: int = 12,
) -> Dict[int, List[Dict[str, Any]]]:
    """Pivot vital records into per-ICU-stay hourly dictionaries.
    Returns: { icustay_id: [ {hour:0, HR:val, ...}, ...] }
    """
    print("STEP 4 -- Resampling to hourly buckets...")
    if vitals_df.empty:
        return {}

    # Pivot: mean of each vital per (icustay_id, hour)
    pivot = (
        vitals_df
        .groupby(["icustay_id", "hour", "vital_name"])["valuenum"]
        .mean()
        .reset_index()
        .pivot_table(
            index=["icustay_id", "hour"],
            columns="vital_name",
            values="valuenum",
            aggfunc="mean",
        )
        .reset_index()
    )

    result: Dict[int, List[Dict[str, Any]]] = {}

    for icu_id, grp in pivot.groupby("icustay_id"):
        grp = grp.sort_values("hour")

        # Re-index to fill missing hours 0..max_hours-1
        full_hours = pd.DataFrame({"hour": range(max_hours)})
        merged = full_hours.merge(grp, on="hour", how="left")

        # Assign icustay_id
        merged["icustay_id"] = icu_id

        # Forward-fill missing vitals
        vital_cols = [c for c in merged.columns if c not in ("icustay_id", "hour")]
        merged[vital_cols] = merged[vital_cols].ffill()

        # Compute data completeness per hour
        completeness = []
        for _, row in merged.iterrows():
            present = sum(1 for v in EXPECTED_VITALS if pd.notna(row.get(v)))
            completeness.append(round(present / len(EXPECTED_VITALS), 2))
        merged["data_completeness"] = completeness

        hourly_list = []
        for _, row in merged.iterrows():
            entry: Dict[str, Any] = {"hour": int(row["hour"])}
            for v in EXPECTED_VITALS + ["GCS"]:
                val = row.get(v)
                entry[v] = round(float(val), 2) if pd.notna(val) else None
            entry["data_completeness"] = row["data_completeness"]
            hourly_list.append(entry)

        result[int(icu_id)] = hourly_list

    print(f"  -> Built hourly timelines for {len(result)} ICU stays")
    return result


# ═══════════════════════════════════════════════════════════════════
# STEP 5 -- Extract lab values from LABEVENTS
# ═══════════════════════════════════════════════════════════════════

def extract_lab_values(
    target_subject_ids: Set[int],
    icu_intimes: Dict[int, datetime],
    icu_by_hadm: Dict[int, int],
    max_hours: int = 12,
) -> Dict[int, Dict[int, Dict[str, float]]]:
    """Returns: { icustay_id: { hour: { 'Lactate': val, ... } } }"""
    print("STEP 5 -- Extracting lab values from LABEVENTS...")
    labs = _read_csv("LABEVENTS.csv")
    labs["itemid"] = pd.to_numeric(labs["itemid"], errors="coerce")
    labs = labs[labs["itemid"].isin(ALL_LAB_ITEMIDS)].copy()
    labs = labs[labs["subject_id"].isin(target_subject_ids)].copy()
    labs["charttime"] = pd.to_datetime(labs["charttime"], errors="coerce")
    labs["valuenum"] = pd.to_numeric(labs["valuenum"], errors="coerce")
    labs = labs.dropna(subset=["charttime", "valuenum"])

    result: Dict[int, Dict[int, Dict[str, float]]] = {}
    matched = 0

    for _, row in labs.iterrows():
        hadm_id = row.get("hadm_id")
        if pd.isna(hadm_id):
            continue
        hadm_id = int(hadm_id)
        icu_id = icu_by_hadm.get(hadm_id)
        if icu_id is None or icu_id not in icu_intimes:
            continue

        intime = icu_intimes[icu_id]
        delta = row["charttime"] - intime
        hour = int(delta.total_seconds() // 3600)
        if not (0 <= hour < max_hours):
            continue

        lab_name = LAB_ITEMID_TO_NAME.get(int(row["itemid"]))
        if lab_name is None:
            continue

        result.setdefault(icu_id, {}).setdefault(hour, {})[lab_name] = round(
            float(row["valuenum"]), 2
        )
        matched += 1

    print(f"  -> Matched {matched} lab values across {len(result)} ICU stays")
    return result


# ═══════════════════════════════════════════════════════════════════
# STEP 6 -- Build SOFA score approximation per hour
# ═══════════════════════════════════════════════════════════════════

def compute_sofa_approx(
    hourly_vitals: Dict[int, List[Dict[str, Any]]],
    lab_values: Dict[int, Dict[int, Dict[str, float]]],
    sepsis_icustay_ids: Set[int],
) -> Tuple[Dict[int, List[Dict[str, Any]]], Dict[int, Optional[int]]]:
    """Compute approximate SOFA per hour and determine sepsis onset.

    Returns:
        updated_vitals: hourly vitals with SOFA_approx + lab columns added
        onset_hours:    { icustay_id: onset_hour | None }
    """
    print("STEP 6 -- Computing SOFA score approximation per hour...")
    onset_hours: Dict[int, Optional[int]] = {}

    for icu_id, hours in hourly_vitals.items():
        is_infection = icu_id in sepsis_icustay_ids
        onset = None

        for entry in hours:
            h = entry["hour"]
            sofa = 0.0

            # --- Respiratory: O2Sat ---
            o2 = entry.get("O2Sat")
            if o2 is not None:
                if o2 < 90:
                    sofa += 2
                elif o2 < 94:
                    sofa += 1

            # --- Cardiovascular: MAP ---
            mmap = entry.get("MAP")
            if mmap is not None:
                if mmap < 65:
                    sofa += 3
                elif mmap < 70:
                    sofa += 1

            # --- Renal: Creatinine (from labs) ---
            labs_this_hour = lab_values.get(icu_id, {}).get(h, {})
            creat = labs_this_hour.get("Creatinine")
            if creat is not None:
                if creat > 3.5:
                    sofa += 3
                elif creat > 1.9:
                    sofa += 2
                elif creat > 1.2:
                    sofa += 1

            entry["SOFA_approx"] = round(sofa, 1)

            # Merge lab values into hourly entry
            for lab_name in LAB_ITEMIDS.keys():
                val = labs_this_hour.get(lab_name)
                if val is not None:
                    entry[lab_name] = val
                elif lab_name not in entry:
                    entry[lab_name] = None

            # Detect sepsis onset
            if is_infection and sofa >= 2 and onset is None:
                onset = h

        onset_hours[icu_id] = onset

    n_onset = sum(1 for v in onset_hours.values() if v is not None)
    print(f"  -> Computed SOFA for {len(hourly_vitals)} stays, "
          f"{n_onset} with detected sepsis onset")
    return hourly_vitals, onset_hours


# ═══════════════════════════════════════════════════════════════════
# STEP 7 -- Select 10 best cases
# ═══════════════════════════════════════════════════════════════════

def _classify_case(
    icu_id: int,
    sepsis_icu_ids: Set[int],
    shock_codes: Set[int],
    onset_hours: Dict[int, Optional[int]],
    hourly_vitals: Dict[int, List[Dict[str, Any]]],
) -> str:
    """Classify an ICU stay into: sepsis | septic_shock | no_sepsis | borderline"""
    if icu_id not in sepsis_icu_ids:
        return "no_sepsis"

    # Check for septic shock
    if icu_id in shock_codes:
        # Also verify low MAP in vitals
        hrs = hourly_vitals.get(icu_id, [])
        has_low_map = any(
            h.get("MAP") is not None and h["MAP"] < 65 for h in hrs
        )
        if has_low_map:
            return "septic_shock"

    onset = onset_hours.get(icu_id)
    if onset is not None:
        # Check max SOFA
        hrs = hourly_vitals.get(icu_id, [])
        max_sofa = max((h.get("SOFA_approx", 0) for h in hrs), default=0)
        if max_sofa >= 2:
            return "sepsis"
        else:
            return "borderline"
    else:
        # Has infection code but SOFA < 2 -> borderline
        return "borderline"


def select_cases(
    sepsis_icu: pd.DataFrame,
    nonsepsis_icu: pd.DataFrame,
    sepsis_diag: pd.DataFrame,
    onset_hours: Dict[int, Optional[int]],
    hourly_vitals: Dict[int, List[Dict[str, Any]]],
) -> List[Tuple[int, str]]:
    """Select up to 10 best cases. Returns [(icustay_id, classification), ...]"""
    print("STEP 7 -- Selecting 10 best cases for the environment...")

    # Find shock ICU stays (those with ICD9 78552)
    shock_hadm_ids = set(
        sepsis_diag.loc[
            sepsis_diag["icd9_code"] == "78552", "hadm_id"
        ]
    )
    shock_icu_ids: Set[int] = set()
    for _, row in sepsis_icu.iterrows():
        if row["hadm_id"] in shock_hadm_ids:
            shock_icu_ids.add(int(row["icustay_id"]))

    sepsis_icu_ids = set(sepsis_icu["icustay_id"].astype(int))

    # Classify all stays that have vitals
    classifications: Dict[str, List[int]] = {
        "sepsis": [],
        "septic_shock": [],
        "no_sepsis": [],
        "borderline": [],
    }

    all_icu_ids = set(hourly_vitals.keys())
    for icu_id in all_icu_ids:
        cls = _classify_case(
            icu_id, sepsis_icu_ids, shock_icu_ids, onset_hours, hourly_vitals
        )
        classifications[cls].append(icu_id)

    for cls, ids in classifications.items():
        print(f"  -> {cls}: {len(ids)} stays")

    # Select -- prefer stays with most data completeness
    def _mean_completeness(icu_id: int) -> float:
        hrs = hourly_vitals.get(icu_id, [])
        if not hrs:
            return 0.0
        return sum(h.get("data_completeness", 0) for h in hrs) / len(hrs)

    selected: List[Tuple[int, str]] = []

    # 4 sepsis cases
    sepsis_sorted = sorted(
        classifications["sepsis"], key=_mean_completeness, reverse=True
    )
    for icu_id in sepsis_sorted[:4]:
        selected.append((icu_id, "sepsis"))

    # 2 septic shock cases
    shock_sorted = sorted(
        classifications["septic_shock"], key=_mean_completeness, reverse=True
    )
    for icu_id in shock_sorted[:2]:
        selected.append((icu_id, "septic_shock"))

    # 2 no-sepsis controls
    nonsepsis_ids = [
        int(row["icustay_id"])
        for _, row in nonsepsis_icu.iterrows()
        if int(row["icustay_id"]) in all_icu_ids
    ]
    nonsepsis_sorted = sorted(nonsepsis_ids, key=_mean_completeness, reverse=True)
    for icu_id in nonsepsis_sorted[:2]:
        selected.append((icu_id, "no_sepsis"))

    # 2 borderline cases
    borderline_sorted = sorted(
        classifications["borderline"], key=_mean_completeness, reverse=True
    )
    for icu_id in borderline_sorted[:2]:
        selected.append((icu_id, "borderline"))

    # If we have fewer than 10, fill from any remaining
    selected_ids = {s[0] for s in selected}
    remaining = [
        icu_id
        for icu_id in all_icu_ids
        if icu_id not in selected_ids
    ]
    remaining_sorted = sorted(remaining, key=_mean_completeness, reverse=True)
    for icu_id in remaining_sorted:
        if len(selected) >= 10:
            break
        # Re-classify
        cls = _classify_case(
            icu_id, sepsis_icu_ids, shock_icu_ids, onset_hours, hourly_vitals
        )
        selected.append((icu_id, cls))

    print(f"  -> Selected {len(selected)} cases total")
    return selected


# ═══════════════════════════════════════════════════════════════════
# STEP 8 -- Build case dicts and save output
# ═══════════════════════════════════════════════════════════════════

def _get_patient_demographics(
    icu_row: pd.Series,
    patients_df: pd.DataFrame,
    admissions_df: pd.DataFrame,
) -> Dict[str, Any]:
    """Extract age and gender for a patient."""
    subject_id = int(icu_row["subject_id"])
    hadm_id = int(icu_row["hadm_id"])

    # Gender from PATIENTS
    pt = patients_df[patients_df["subject_id"] == subject_id]
    gender = "M"
    dob = None
    if not pt.empty:
        gender = str(pt.iloc[0].get("gender", "M")).strip()
        dob = pd.to_datetime(pt.iloc[0].get("dob"), errors="coerce")

    # Age from ADMISSIONS (admittime - dob)
    adm = admissions_df[admissions_df["hadm_id"] == hadm_id]
    age = 65  # default
    if not adm.empty and dob is not None:
        admittime = pd.to_datetime(adm.iloc[0].get("admittime"), errors="coerce")
        if pd.notna(admittime) and pd.notna(dob):
            try:
                # Use Python datetime to avoid pandas Timedelta overflow
                # MIMIC-III shifts DOBs for de-identification; very old patients
                # may have DOBs 300+ years before admission
                admit_py = admittime.to_pydatetime()
                dob_py = dob.to_pydatetime()
                age = int((admit_py - dob_py).days / 365.25)
            except (OverflowError, ValueError):
                age = 89  # fallback for overflow (de-identified elderly)
            # MIMIC uses shifted dates; ages > 89 are de-identified
            if age > 89 or age > 300:
                age = 89
            if age < 0:
                age = 65  # fallback

    return {"age": min(age, 89), "gender": gender}


def _determine_treatment(classification: str) -> Dict[str, Any]:
    """Determine correct tests, treatment, and escalation by classification."""
    if classification == "septic_shock":
        return {
            "correct_tests": [
                "blood_culture", "lactate_test", "cbc",
                "procalcitonin", "arterial_blood_gas",
            ],
            "correct_treatment": "vasopressors",
            "correct_escalation": "icu_intensivist",
        }
    elif classification in ("sepsis", "borderline"):
        return {
            "correct_tests": [
                "blood_culture", "lactate_test", "cbc", "procalcitonin",
            ],
            "correct_treatment": "iv_antibiotics_and_fluids",
            "correct_escalation": "rapid_response"
            if classification == "sepsis"
            else None,
        }
    else:  # no_sepsis
        return {
            "correct_tests": ["cbc", "basic_metabolic_panel"],
            "correct_treatment": "monitoring",
            "correct_escalation": None,
        }


def build_case_dicts(
    selected: List[Tuple[int, str]],
    hourly_vitals: Dict[int, List[Dict[str, Any]]],
    onset_hours: Dict[int, Optional[int]],
    all_icu: pd.DataFrame,
    patients_df: pd.DataFrame,
    admissions_df: pd.DataFrame,
) -> List[Dict[str, Any]]:
    """Build the final case dictionaries matching the required schema."""
    print("STEP 8 -- Building case dictionaries...")
    cases: List[Dict[str, Any]] = []

    for idx, (icu_id, classification) in enumerate(selected, start=1):
        icu_row = all_icu[all_icu["icustay_id"] == icu_id]
        if icu_row.empty:
            continue
        icu_row = icu_row.iloc[0]

        demo = _get_patient_demographics(icu_row, patients_df, admissions_df)
        treatment = _determine_treatment(classification)

        # Map classification to correct_diagnosis label
        if classification == "septic_shock":
            correct_diag = "septic_shock"
        elif classification == "sepsis":
            correct_diag = "sepsis"
        elif classification == "borderline":
            correct_diag = "sepsis"  # borderline leans toward sepsis with ICD code
        else:
            correct_diag = "no_sepsis"

        # Get hourly vitals (first 12 hours)
        hrs = hourly_vitals.get(icu_id, [])
        hourly_out = []
        for h in hrs[:12]:
            entry = {
                "hour": h["hour"],
                "HR": h.get("HR"),
                "SBP": h.get("SBP"),
                "MAP": h.get("MAP"),
                "Resp": h.get("Resp"),
                "Temp_C": h.get("Temp_C"),
                "O2Sat": h.get("O2Sat"),
                "Lactate": h.get("Lactate"),
                "WBC": h.get("WBC"),
                "Creatinine": h.get("Creatinine"),
                "SOFA_approx": h.get("SOFA_approx", 0.0),
                "data_completeness": h.get("data_completeness", 0.0),
            }
            hourly_out.append(entry)

        case = {
            "id": f"MIMIC_PT_{idx:03d}",
            "source": "MIMIC-III",
            "icustay_id": int(icu_id),
            "age": demo["age"],
            "gender": demo["gender"],
            "sepsis_onset_hour": onset_hours.get(icu_id),
            "hourly_vitals": hourly_out,
            "correct_diagnosis": correct_diag,
            "correct_tests": treatment["correct_tests"],
            "correct_treatment": treatment["correct_treatment"],
            "correct_escalation": treatment["correct_escalation"],
        }
        cases.append(case)

    print(f"  -> Built {len(cases)} case dictionaries")
    return cases


def save_output(
    cases: List[Dict[str, Any]],
    stats: Dict[str, Any],
) -> None:
    """Save cases to JSON and stats to TXT."""
    print("STEP 8 (cont.) -- Saving output files...")
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    # Save JSON
    json_path = OUTPUT_DIR / "sepsis_cases.json"
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(cases, f, indent=2, default=str)
    print(f"  -> Saved {len(cases)} cases to {json_path}")

    # Save stats
    stats_path = OUTPUT_DIR / "sepsis_stats.txt"
    with open(stats_path, "w", encoding="utf-8") as f:
        f.write("MIMIC-III Sepsis Case Extraction -- Summary Statistics\n")
        f.write("=" * 55 + "\n\n")
        for key, value in stats.items():
            f.write(f"{key}: {value}\n")
        f.write("\n\nGenerated by server/data_sepsis.py\n")
    print(f"  -> Saved statistics to {stats_path}")


# ═══════════════════════════════════════════════════════════════════
# STEP 9 -- Loader function
# ═══════════════════════════════════════════════════════════════════

def load_sepsis_cases(
    path: str = "dataset/sepsis_cases.json",
) -> List[Dict[str, Any]]:
    """Load processed MIMIC-III sepsis cases for the OpenEnv environment."""
    resolved = Path(path)
    if not resolved.is_absolute():
        resolved = PROJECT_ROOT / path
    if not resolved.exists():
        raise FileNotFoundError(
            f"Sepsis cases not found at {resolved}. "
            "Run `python -m server.data_sepsis` first."
        )
    with open(resolved, "r", encoding="utf-8") as f:
        return json.load(f)


# ═══════════════════════════════════════════════════════════════════
# Main pipeline
# ═══════════════════════════════════════════════════════════════════

def _print_summary_table(cases: List[Dict[str, Any]]) -> None:
    """Pretty-print the final case summary table."""
    print()
    print("=" * 80)
    print("SELECTED CASES -- Summary")
    print("=" * 80)
    header = f"{'ID':<15} {'ICU Stay':<10} {'Age':>4} {'Sex':>4} {'Diagnosis':<15} {'Onset Hr':>9} {'Max SOFA':>9} {'Data %':>7}"
    print(header)
    print("-" * 80)
    for case in cases:
        max_sofa = max(
            (h.get("SOFA_approx", 0) for h in case["hourly_vitals"]),
            default=0,
        )
        mean_completeness = (
            sum(h.get("data_completeness", 0) for h in case["hourly_vitals"])
            / max(len(case["hourly_vitals"]), 1)
            * 100
        )
        onset_str = str(case["sepsis_onset_hour"]) if case["sepsis_onset_hour"] is not None else "--"
        print(
            f"{case['id']:<15} {case['icustay_id']:<10} "
            f"{case['age']:>4} {case['gender']:>4} "
            f"{case['correct_diagnosis']:<15} {onset_str:>9} "
            f"{max_sofa:>9.1f} {mean_completeness:>6.1f}%"
        )
    print("=" * 80)
    print()


def run_pipeline() -> List[Dict[str, Any]]:
    """Execute the full extraction pipeline with checkpoint/resume and retry.

    On startup checks for dataset/progress_checkpoint.json.  If present the
    pipeline resumes from the last successfully completed step instead of
    re-processing everything.
    """
    print("=" * 60)
    print("MIMIC-III Sepsis Case Extraction Pipeline")
    print("=" * 60)
    print(f"Data dir:   {MIMIC_DATA_DIR}")
    print(f"Output dir: {OUTPUT_DIR}")

    # ── Check for existing checkpoint ──
    ckpt = _load_checkpoint()
    if ckpt:
        last = ckpt.get("last_completed_step", "none")
        print(f"  [checkpoint] Found existing progress -- last completed: {last}")
    else:
        print("  [checkpoint] No prior checkpoint -- starting fresh")
    print()

    # ================================================================
    # STEP 1 -- Identify sepsis patients
    # ================================================================
    if _step_completed(ckpt, "step1"):
        print("STEP 1 -- Skipped (already completed)")
        sepsis_diag = pd.DataFrame(ckpt["steps"]["step1"]["rows"])
    else:
        sepsis_diag = _retry("STEP 1", identify_sepsis_patients)
        _save_checkpoint("step1", {
            "rows": sepsis_diag.to_dict(orient="records"),
        })
        ckpt = _load_checkpoint()

    # ================================================================
    # STEP 2 -- Extract ICU stays
    # ================================================================
    if _step_completed(ckpt, "step2"):
        print("STEP 2 -- Skipped (already completed)")
        sepsis_icu = pd.DataFrame(ckpt["steps"]["step2"]["sepsis_icu"])
        nonsepsis_icu = pd.DataFrame(ckpt["steps"]["step2"]["nonsepsis_icu"])
    else:
        sepsis_icu, nonsepsis_icu = _retry(
            "STEP 2", extract_icu_stays, sepsis_diag
        )
        _save_checkpoint("step2", {
            "sepsis_icu": sepsis_icu.to_dict(orient="records"),
            "nonsepsis_icu": nonsepsis_icu.to_dict(orient="records"),
        })
        ckpt = _load_checkpoint()

    all_icu = pd.concat([sepsis_icu, nonsepsis_icu], ignore_index=True)

    # Prepare lookup structures
    # (Always rebuilt from DataFrames -- lightweight)
    for col in ["intime", "outtime"]:
        if col in all_icu.columns:
            all_icu[col] = pd.to_datetime(all_icu[col])
    target_subject_ids: Set[int] = set(all_icu["subject_id"].astype(int))
    target_icustay_ids: Set[int] = set(all_icu["icustay_id"].astype(int))
    icu_intimes: Dict[int, datetime] = {
        int(row["icustay_id"]): row["intime"]
        for _, row in all_icu.iterrows()
    }
    icu_by_hadm: Dict[int, int] = {
        int(row["hadm_id"]): int(row["icustay_id"])
        for _, row in all_icu.iterrows()
    }

    # Load patients + admissions for demographics (small tables)
    patients_df = _read_csv("PATIENTS.csv")
    admissions_df = _read_csv("ADMISSIONS.csv")

    # ================================================================
    # STEP 3 -- Extract hourly vitals (chunked, with chunk-resume)
    # ================================================================
    if _step_completed(ckpt, "step3"):
        print("STEP 3 -- Skipped (already completed)")
        vitals_raw = pd.DataFrame(ckpt["steps"]["step3"]["records"])
    else:
        # Check for partial progress (some chunks already done)
        prior_records: List[Dict[str, Any]] = []
        start_chunk = 0
        if _step_completed(ckpt, "step3_partial"):
            partial = ckpt["steps"]["step3_partial"]
            prior_records = partial.get("records", [])
            start_chunk = partial.get("last_chunk", 0)
            print(f"  Resuming STEP 3 from chunk {start_chunk + 1} "
                  f"({len(prior_records)} records already collected)")

        vitals_raw, last_chunk = _retry(
            "STEP 3",
            extract_hourly_vitals,
            target_icustay_ids,
            target_subject_ids,
            icu_intimes,
            start_chunk,
            prior_records,
        )
        _save_checkpoint("step3", {
            "records": vitals_raw.to_dict(orient="records"),
            "total_chunks": last_chunk,
        })
        ckpt = _load_checkpoint()

    # ================================================================
    # STEP 4 -- Resample to hourly buckets
    # ================================================================
    if _step_completed(ckpt, "step4"):
        print("STEP 4 -- Skipped (already completed)")
        hourly_vitals: Dict[int, List[Dict[str, Any]]] = {
            int(k): v for k, v in ckpt["steps"]["step4"]["hourly_vitals"].items()
        }
    else:
        hourly_vitals = _retry("STEP 4", resample_hourly, vitals_raw, 12)
        _save_checkpoint("step4", {
            "hourly_vitals": {str(k): v for k, v in hourly_vitals.items()},
        })
        ckpt = _load_checkpoint()

    # ================================================================
    # STEP 5 -- Extract lab values
    # ================================================================
    if _step_completed(ckpt, "step5"):
        print("STEP 5 -- Skipped (already completed)")
        lab_values_raw = ckpt["steps"]["step5"]["lab_values"]
        lab_values: Dict[int, Dict[int, Dict[str, float]]] = {
            int(icu): {int(hr): vals for hr, vals in hours.items()}
            for icu, hours in lab_values_raw.items()
        }
    else:
        lab_values = _retry(
            "STEP 5",
            extract_lab_values,
            target_subject_ids, icu_intimes, icu_by_hadm, 12,
        )
        _save_checkpoint("step5", {
            "lab_values": {
                str(icu): {str(hr): vals for hr, vals in hours.items()}
                for icu, hours in lab_values.items()
            },
        })
        ckpt = _load_checkpoint()

    # ================================================================
    # STEP 6 -- Compute SOFA approximation
    # ================================================================
    if _step_completed(ckpt, "step6"):
        print("STEP 6 -- Skipped (already completed)")
        hourly_vitals = {
            int(k): v
            for k, v in ckpt["steps"]["step6"]["hourly_vitals"].items()
        }
        onset_hours: Dict[int, Optional[int]] = {
            int(k): v
            for k, v in ckpt["steps"]["step6"]["onset_hours"].items()
        }
    else:
        sepsis_icustay_ids = set(sepsis_icu["icustay_id"].astype(int))
        hourly_vitals, onset_hours = _retry(
            "STEP 6",
            compute_sofa_approx,
            hourly_vitals, lab_values, sepsis_icustay_ids,
        )
        _save_checkpoint("step6", {
            "hourly_vitals": {str(k): v for k, v in hourly_vitals.items()},
            "onset_hours": {str(k): v for k, v in onset_hours.items()},
        })
        ckpt = _load_checkpoint()

    # ================================================================
    # STEP 7 -- Select 10 best cases
    # ================================================================
    if _step_completed(ckpt, "step7"):
        print("STEP 7 -- Skipped (already completed)")
        selected: List[Tuple[int, str]] = [
            (s[0], s[1]) for s in ckpt["steps"]["step7"]["selected"]
        ]
    else:
        selected = _retry(
            "STEP 7",
            select_cases,
            sepsis_icu, nonsepsis_icu, sepsis_diag, onset_hours, hourly_vitals,
        )
        _save_checkpoint("step7", {
            "selected": [[icu_id, cls] for icu_id, cls in selected],
        })
        ckpt = _load_checkpoint()

    # ================================================================
    # STEP 8 -- Build case dicts + save output
    # ================================================================
    cases = _retry(
        "STEP 8",
        build_case_dicts,
        selected, hourly_vitals, onset_hours, all_icu, patients_df, admissions_df,
    )

    # Build stats
    sofa_values = []
    for icu_id, hrs in hourly_vitals.items():
        for h in hrs:
            s = h.get("SOFA_approx", 0)
            if s is not None:
                sofa_values.append(s)

    stats = {
        "Total patients in MIMIC-III demo": patients_df.shape[0],
        "Total ICU stays": all_icu.shape[0],
        "Sepsis diagnosis rows": len(sepsis_diag),
        "Unique sepsis patients": sepsis_diag["subject_id"].nunique(),
        "Sepsis ICU stays": len(sepsis_icu),
        "Non-sepsis ICU stays": len(nonsepsis_icu),
        "ICU stays with vitals data": len(hourly_vitals),
        "Selected cases": len(cases),
        "SOFA distribution (min/mean/max)": (
            f"{min(sofa_values):.1f} / "
            f"{sum(sofa_values)/max(len(sofa_values),1):.1f} / "
            f"{max(sofa_values):.1f}"
        )
        if sofa_values
        else "N/A",
        "Cases by type": {
            cls: sum(1 for c in cases if c["correct_diagnosis"] == cls)
            for cls in ("sepsis", "septic_shock", "no_sepsis")
        },
    }

    save_output(cases, stats)
    _print_summary_table(cases)

    # ── Pipeline done -- clear checkpoint ──
    _clear_checkpoint()

    return cases


# ===================================================================
if __name__ == "__main__":
    run_pipeline()
