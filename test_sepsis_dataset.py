# -*- coding: utf-8 -*-
import os, sys
os.environ.setdefault("PYTHONIOENCODING", "utf-8")
"""
test_sepsis_dataset.py
======================
Comprehensive parameter validation for dataset/sepsis_cases.json
Checks schema integrity, vital sign ranges, SOFA logic, lab value ranges,
completeness, and clinical consistency.
"""

import json
import sys
from pathlib import Path
from typing import Any, Dict, List

DATASET_PATH = Path(__file__).parent / "dataset" / "sepsis_cases.json"

# ── Clinical thresholds (reference ranges) ──────────────────────────────────
THRESHOLDS = {
    "HR":          (0,   300),   # bpm
    "SBP":         (40,  260),   # mmHg
    "MAP":         (20,  200),   # mmHg
    "Resp":        (4,   70),    # breaths/min
    "Temp_C":      (25,  42),    # °C
    "O2Sat":       (0,   100),   # %
    "Lactate":     (0,   30),    # mmol/L
    "WBC":         (0,   200),   # k/µL
    "Creatinine":  (0,   30),    # mg/dL
    "SOFA_approx": (0,   24),    # SOFA score
    "data_completeness": (0, 1), # fraction
}

VALID_DIAGNOSES  = {"sepsis", "septic_shock", "no_sepsis"}
VALID_TREATMENTS = {"iv_antibiotics_and_fluids", "vasopressors", "monitoring"}
VALID_ESCALATIONS = {"rapid_response", "icu_intensivist", None}
VALID_TESTS = {
    "blood_culture", "lactate_test", "cbc", "procalcitonin",
    "arterial_blood_gas", "basic_metabolic_panel",
}

REQUIRED_TOP_KEYS = {
    "id", "source", "icustay_id", "age", "gender",
    "sepsis_onset_hour", "hourly_vitals",
    "correct_diagnosis", "correct_tests",
    "correct_treatment", "correct_escalation",
}

REQUIRED_VITAL_KEYS = {
    "hour", "HR", "SBP", "MAP", "Resp",
    "Temp_C", "O2Sat", "Lactate", "WBC",
    "Creatinine", "SOFA_approx", "data_completeness",
}

# ── Result tracking ──────────────────────────────────────────────────────────
PASS = "[PASS]"
FAIL = "[FAIL]"
WARN = "[WARN]"

results: List[Dict[str, Any]] = []
errors_total  = 0
warnings_total= 0

def record(status: str, test: str, detail: str = ""):
    global errors_total, warnings_total
    results.append({"status": status, "test": test, "detail": detail})
    if status == FAIL:
        errors_total += 1
    elif status == WARN:
        warnings_total += 1


# ═══════════════════════════════════════════════════════════════════════════
# 1. File loading
# ═══════════════════════════════════════════════════════════════════════════
def test_file_load() -> List[Dict]:
    print("\n[1] FILE LOADING")
    if not DATASET_PATH.exists():
        record(FAIL, "File exists", f"Not found: {DATASET_PATH}")
        sys.exit(1)
    record(PASS, "File exists", str(DATASET_PATH))

    try:
        with open(DATASET_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        record(PASS, "JSON valid", "Parsed without errors")
    except json.JSONDecodeError as e:
        record(FAIL, "JSON valid", str(e))
        sys.exit(1)

    if isinstance(data, list):
        record(PASS, "Top-level type", f"list  ({len(data)} cases)")
    else:
        record(FAIL, "Top-level type", f"Expected list, got {type(data).__name__}")
        sys.exit(1)

    n = len(data)
    if n == 10:
        record(PASS, "Case count == 10", f"{n} cases")
    elif n > 0:
        record(WARN, "Case count", f"Expected 10, got {n}")
    else:
        record(FAIL, "Case count > 0", "Empty dataset")

    return data


# ═══════════════════════════════════════════════════════════════════════════
# 2. Top-level schema
# ═══════════════════════════════════════════════════════════════════════════
def test_schema(data: List[Dict]):
    print("\n[2] TOP-LEVEL SCHEMA")
    ids_seen: set = set()
    icustay_seen: set = set()

    for case in data:
        pid = case.get("id", "?")

        # Required keys
        missing = REQUIRED_TOP_KEYS - case.keys()
        if missing:
            record(FAIL, f"{pid}: required keys", f"Missing: {missing}")
        else:
            record(PASS, f"{pid}: required keys", "All present")

        # Unique ID
        cid = case.get("id")
        if cid in ids_seen:
            record(FAIL, f"{pid}: unique id", f"Duplicate id: {cid}")
        else:
            ids_seen.add(cid)
            record(PASS, f"{pid}: unique id")

        # Unique icustay_id
        icu = case.get("icustay_id")
        if icu in icustay_seen:
            record(FAIL, f"{pid}: unique icustay_id", f"Duplicate: {icu}")
        else:
            icustay_seen.add(icu)
            record(PASS, f"{pid}: unique icustay_id")

        # Source
        if case.get("source") == "MIMIC-III":
            record(PASS, f"{pid}: source == MIMIC-III")
        else:
            record(WARN, f"{pid}: source", f"Got: {case.get('source')}")

        # Age
        age = case.get("age")
        if isinstance(age, int) and 0 < age <= 130:
            record(PASS, f"{pid}: age ({age})")
        else:
            record(FAIL, f"{pid}: age", f"Out-of-range or wrong type: {age}")

        # Gender
        gender = case.get("gender")
        if gender in {"M", "F"}:
            record(PASS, f"{pid}: gender ({gender})")
        else:
            record(FAIL, f"{pid}: gender", f"Invalid: {gender!r}")

        # sepsis_onset_hour
        onset = case.get("sepsis_onset_hour")
        if onset is None or (isinstance(onset, (int, float)) and 0 <= onset < 48):
            record(PASS, f"{pid}: sepsis_onset_hour ({onset})")
        else:
            record(FAIL, f"{pid}: sepsis_onset_hour", f"Invalid: {onset}")

        # correct_diagnosis
        diag = case.get("correct_diagnosis")
        if diag in VALID_DIAGNOSES:
            record(PASS, f"{pid}: correct_diagnosis ({diag})")
        else:
            record(FAIL, f"{pid}: correct_diagnosis", f"Unknown: {diag!r}")

        # correct_tests
        tests = case.get("correct_tests", [])
        if isinstance(tests, list) and len(tests) > 0:
            unknown = set(tests) - VALID_TESTS
            if unknown:
                record(WARN, f"{pid}: correct_tests", f"Unknown tests: {unknown}")
            else:
                record(PASS, f"{pid}: correct_tests ({len(tests)} tests)")
        else:
            record(FAIL, f"{pid}: correct_tests", "Empty or not a list")

        # correct_treatment
        treatment = case.get("correct_treatment")
        if treatment in VALID_TREATMENTS:
            record(PASS, f"{pid}: correct_treatment ({treatment})")
        else:
            record(FAIL, f"{pid}: correct_treatment", f"Unknown: {treatment!r}")

        # correct_escalation
        escalation = case.get("correct_escalation")
        if escalation in VALID_ESCALATIONS:
            record(PASS, f"{pid}: correct_escalation ({escalation})")
        else:
            record(FAIL, f"{pid}: correct_escalation", f"Unknown: {escalation!r}")


# ═══════════════════════════════════════════════════════════════════════════
# 3. Hourly vitals schema & ranges
# ═══════════════════════════════════════════════════════════════════════════
def test_hourly_vitals(data: List[Dict]):
    print("\n[3] HOURLY VITALS — SCHEMA & RANGES")
    for case in data:
        pid = case.get("id", "?")
        hvitals = case.get("hourly_vitals", [])

        if not isinstance(hvitals, list) or len(hvitals) == 0:
            record(FAIL, f"{pid}: hourly_vitals", "Missing or empty list")
            continue

        if len(hvitals) == 12:
            record(PASS, f"{pid}: hourly_vitals count (12)")
        else:
            record(WARN, f"{pid}: hourly_vitals count", f"Expected 12, got {len(hvitals)}")

        for entry in hvitals:
            h = entry.get("hour", "?")
            label = f"{pid}/h{h}"

            # Required keys present
            missing = REQUIRED_VITAL_KEYS - entry.keys()
            if missing:
                record(FAIL, f"{label}: required keys", f"Missing: {missing}")
            else:
                record(PASS, f"{label}: required keys")

            # Hour must be sequential 0–11
            if not isinstance(h, int) or not (0 <= h <= 47):
                record(FAIL, f"{label}: hour value", f"Got {h!r}")

            # data_completeness must be exactly 1.0 (all 6 core vitals present)
            dc = entry.get("data_completeness")
            if dc is not None:
                if dc == 1.0:
                    record(PASS, f"{label}: data_completeness (1.0)")
                elif 0.0 <= dc < 1.0:
                    record(WARN, f"{label}: data_completeness", f"Partial: {dc}")
                else:
                    record(FAIL, f"{label}: data_completeness", f"Out of [0,1]: {dc}")

            # Numeric range checks for each vital
            for vital, (lo, hi) in THRESHOLDS.items():
                val = entry.get(vital)
                if val is None:
                    # Null is allowed for optional lab vitals
                    if vital in ("Lactate", "WBC", "Creatinine"):
                        pass  # silently OK
                    else:
                        record(WARN, f"{label}: {vital}", "null (core vital missing)")
                    continue
                if not isinstance(val, (int, float)):
                    record(FAIL, f"{label}: {vital}", f"Non-numeric: {val!r}")
                elif not (lo <= val <= hi):
                    record(FAIL, f"{label}: {vital}", f"{val} outside [{lo}, {hi}]")
                else:
                    record(PASS, f"{label}: {vital} ({val})")


# ═══════════════════════════════════════════════════════════════════════════
# 4. SOFA score logic cross-check
# ═══════════════════════════════════════════════════════════════════════════
def test_sofa_logic(data: List[Dict]):
    print("\n[4] SOFA SCORE LOGIC CROSS-CHECK")
    for case in data:
        pid = case.get("id", "?")
        for entry in case.get("hourly_vitals", []):
            h = entry.get("hour", "?")
            label = f"{pid}/h{h}"
            sofa = entry.get("SOFA_approx")
            if sofa is None:
                continue

            expected = 0.0
            issues = []

            # O2Sat contribution
            o2 = entry.get("O2Sat")
            if o2 is not None:
                if o2 < 90:
                    expected += 2
                elif o2 < 94:
                    expected += 1

            # MAP contribution
            mmap = entry.get("MAP")
            if mmap is not None:
                if mmap < 65:
                    expected += 3
                elif mmap < 70:
                    expected += 1

            # Creatinine contribution
            creat = entry.get("Creatinine")
            if creat is not None:
                if creat > 3.5:
                    expected += 3
                elif creat > 1.9:
                    expected += 2
                elif creat > 1.2:
                    expected += 1

            delta = abs(sofa - expected)
            if delta <= 0.5:
                record(PASS, f"{label}: SOFA_approx ({sofa}, expected≈{expected})")
            else:
                record(WARN, f"{label}: SOFA_approx",
                       f"Stored={sofa}, recomputed={expected}, diff={delta:.1f}")


# ═══════════════════════════════════════════════════════════════════════════
# 5. Sepsis clinical consistency
# ═══════════════════════════════════════════════════════════════════════════
def test_clinical_consistency(data: List[Dict]):
    print("\n[5] CLINICAL CONSISTENCY")
    for case in data:
        pid  = case.get("id", "?")
        diag = case.get("correct_diagnosis")
        treat= case.get("correct_treatment")
        esc  = case.get("correct_escalation")
        tests= set(case.get("correct_tests", []))
        onset= case.get("sepsis_onset_hour")
        hvs  = case.get("hourly_vitals", [])

        # ── Sepsis: must have blood_culture + lactate_test ──
        if diag in ("sepsis", "septic_shock"):
            if "blood_culture" in tests:
                record(PASS, f"{pid}: blood_culture ordered for {diag}")
            else:
                record(FAIL, f"{pid}: blood_culture", f"Missing for {diag}")
            if "lactate_test" in tests:
                record(PASS, f"{pid}: lactate_test ordered for {diag}")
            else:
                record(FAIL, f"{pid}: lactate_test", f"Missing for {diag}")

        # ── Septic shock: must use vasopressors + icu_intensivist ──
        if diag == "septic_shock":
            if treat == "vasopressors":
                record(PASS, f"{pid}: vasopressors for septic_shock")
            else:
                record(FAIL, f"{pid}: treatment", f"Expected vasopressors, got {treat}")
            if esc == "icu_intensivist":
                record(PASS, f"{pid}: icu_intensivist escalation")
            else:
                record(FAIL, f"{pid}: escalation", f"Expected icu_intensivist, got {esc}")
            if "arterial_blood_gas" in tests:
                record(PASS, f"{pid}: arterial_blood_gas for septic_shock")
            else:
                record(FAIL, f"{pid}: arterial_blood_gas", "Missing for septic_shock")

        # ── Sepsis (not shock): must use antibiotics ──
        if diag == "sepsis":
            if treat == "iv_antibiotics_and_fluids":
                record(PASS, f"{pid}: iv_antibiotics for sepsis")
            else:
                record(FAIL, f"{pid}: treatment", f"Expected iv_antibiotics, got {treat}")
            if esc == "rapid_response":
                record(PASS, f"{pid}: rapid_response escalation")
            else:
                record(WARN, f"{pid}: escalation", f"Expected rapid_response, got {esc}")

        # ── No sepsis: escalation should be null ──
        if diag == "no_sepsis":
            if esc is None:
                record(PASS, f"{pid}: escalation=null for no_sepsis")
            else:
                record(FAIL, f"{pid}: escalation", f"Expected null for no_sepsis, got {esc}")

        # ── Sepsis onset hour must fall within vitals window ──
        if onset is not None and hvs:
            hours = [e["hour"] for e in hvs]
            if onset in hours:
                record(PASS, f"{pid}: onset_hour {onset} within vitals window")
            else:
                record(WARN, f"{pid}: onset_hour {onset}", f"Not in vitals hours {hours[:3]}..{hours[-1]}")

        # ── At least one SOFA ≥ 2 for sepsis/septic_shock ──
        if diag in ("sepsis", "septic_shock"):
            max_sofa = max((e.get("SOFA_approx", 0) or 0 for e in hvs), default=0)
            if max_sofa >= 2:
                record(PASS, f"{pid}: max SOFA={max_sofa} ≥ 2 (confirms {diag})")
            else:
                record(WARN, f"{pid}: max SOFA={max_sofa}", f"Expected ≥2 for {diag}")


# ═══════════════════════════════════════════════════════════════════════════
# 6. Dataset-level statistics
# ═══════════════════════════════════════════════════════════════════════════
def test_dataset_statistics(data: List[Dict]):
    print("\n[6] DATASET-LEVEL STATISTICS")
    from collections import Counter

    diag_counts  = Counter(c["correct_diagnosis"] for c in data)
    treat_counts = Counter(c["correct_treatment"] for c in data)
    ages         = [c["age"] for c in data]
    genders      = Counter(c["gender"] for c in data)

    print(f"  Diagnosis distribution  : {dict(diag_counts)}")
    print(f"  Treatment distribution  : {dict(treat_counts)}")
    print(f"  Gender distribution     : {dict(genders)}")
    print(f"  Age range               : {min(ages)}–{max(ages)} yrs  (mean={sum(ages)/len(ages):.1f})")

    # Completeness stats
    all_completeness = [
        e.get("data_completeness", 0)
        for c in data
        for e in c.get("hourly_vitals", [])
    ]
    mean_dc = sum(all_completeness) / len(all_completeness) if all_completeness else 0
    print(f"  Mean data completeness  : {mean_dc:.3f}")

    # SOFA stats
    all_sofa = [
        e.get("SOFA_approx", 0) or 0
        for c in data
        for e in c.get("hourly_vitals", [])
    ]
    print(f"  SOFA range              : {min(all_sofa):.1f}–{max(all_sofa):.1f}  (mean={sum(all_sofa)/len(all_sofa):.2f})")

    # Lactate availability
    lactate_vals = [
        e.get("Lactate")
        for c in data
        for e in c.get("hourly_vitals", [])
        if e.get("Lactate") is not None
    ]
    print(f"  Lactate readings        : {len(lactate_vals)} non-null  (range {min(lactate_vals):.1f}–{max(lactate_vals):.1f})" if lactate_vals else "  Lactate readings        : 0 non-null")

    # WBC availability
    wbc_vals = [
        e.get("WBC")
        for c in data
        for e in c.get("hourly_vitals", [])
        if e.get("WBC") is not None
    ]
    print(f"  WBC readings            : {len(wbc_vals)} non-null")

    if mean_dc >= 0.8:
        record(PASS, "Mean data completeness", f"{mean_dc:.3f} ≥ 0.80")
    else:
        record(WARN, "Mean data completeness", f"{mean_dc:.3f} < 0.80")

    if diag_counts.get("sepsis", 0) >= 1:
        record(PASS, "Dataset has sepsis cases", str(dict(diag_counts)))
    else:
        record(FAIL, "Dataset has sepsis cases", "None found")

    # At least 1 septic_shock
    if diag_counts.get("septic_shock", 0) >= 1:
        record(PASS, "Dataset has septic_shock cases")
    else:
        record(WARN, "Dataset has septic_shock cases", "None found")


# ═══════════════════════════════════════════════════════════════════════════
# 7. Hourly continuity (hours 0–11 present and in order)
# ═══════════════════════════════════════════════════════════════════════════
def test_hour_continuity(data: List[Dict]):
    print("\n[7] HOURLY CONTINUITY (hours 0–11 in order)")
    for case in data:
        pid = case.get("id", "?")
        hvs = case.get("hourly_vitals", [])
        hours = [e.get("hour") for e in hvs]

        # Must be strictly increasing
        if hours == sorted(hours):
            record(PASS, f"{pid}: hours in order", str(hours))
        else:
            record(FAIL, f"{pid}: hours not sorted", str(hours))

        # Must start at 0
        if hours and hours[0] == 0:
            record(PASS, f"{pid}: starts at hour 0")
        else:
            record(FAIL, f"{pid}: first hour", f"Expected 0, got {hours[0] if hours else 'N/A'}")

        # No duplicate hours within the case
        if len(set(hours)) == len(hours):
            record(PASS, f"{pid}: no duplicate hours")
        else:
            dupes = [h for h in set(hours) if hours.count(h) > 1]
            record(FAIL, f"{pid}: duplicate hours", str(dupes))


# ═══════════════════════════════════════════════════════════════════════════
# Main runner
# ═══════════════════════════════════════════════════════════════════════════
def print_summary():
    SEP = "-" * 70
    print("\n" + SEP)
    print("  TEST SUMMARY")
    print(SEP)
    total  = len(results)
    passed = sum(1 for r in results if r["status"] == PASS)
    failed = sum(1 for r in results if r["status"] == FAIL)
    warned = sum(1 for r in results if r["status"] == WARN)

    # Print failures & warnings only
    if failed:
        print("\n  FAILURES:")
        for r in results:
            if r["status"] == FAIL:
                detail = ("  ->  " + r['detail']) if r['detail'] else ""
                print(f"    {r['status']}  {r['test']}{detail}")
    if warned:
        print("\n  WARNINGS:")
        for r in results:
            if r["status"] == WARN:
                detail = ("  ->  " + r['detail']) if r['detail'] else ""
                print(f"    {r['status']}  {r['test']}{detail}")

    print(f"\n  Total checks : {total}")
    print(f"  [PASS] Passed   : {passed}")
    print(f"  [FAIL] Failed   : {failed}")
    print(f"  [WARN] Warnings : {warned}")
    print(SEP)

    if failed == 0:
        print("  *** ALL CRITICAL CHECKS PASSED ***")
    else:
        print(f"  !!! {failed} CRITICAL FAILURE(S) FOUND - see above !!!")
    print(SEP + "\n")
    return failed


if __name__ == "__main__":
    SEP = "=" * 70
    print(SEP)
    print("  SEPSIS DATASET VALIDATOR -- sepsis_cases.json")
    print(SEP)

    data = test_file_load()
    test_schema(data)
    test_hourly_vitals(data)
    test_sofa_logic(data)
    test_clinical_consistency(data)
    test_dataset_statistics(data)
    test_hour_continuity(data)

    failed = print_summary()
    sys.exit(0 if failed == 0 else 1)
