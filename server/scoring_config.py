# ═══════════════════════════════════════════════════════════════════════════════
# SEPSIS AI AGENT — SCORING CONFIGURATION (Single Source of Truth)
# ═══════════════════════════════════════════════════════════════════════════════
# This is a SIMULATION tool, NOT a diagnostic instrument.
# Inspired by qSOFA/SOFA principles but uses custom weighted scoring.
# ═══════════════════════════════════════════════════════════════════════════════

DEMO_LOCK = True

# ─── COMPONENT MAX CAPS ───────────────────────────────────────────────────────
MAX_SYMPTOM_SCORE = 25
MAX_VITAL_SCORE = 30
MAX_LACTATE_SCORE = 15
MAX_SOFA_SCORE = 20
MAX_PENALTY = 10        # penalties are subtracted (capped at -10)
MIN_FINAL = 0
MAX_FINAL = 100

# ─── SYMPTOM WEIGHTS ─────────────────────────────────────────────────────────
# High-weight critical indicators
SYMPTOM_WEIGHTS = {
    "altered mental status": 8,
    "hypotension":           8,
    "tachycardia":           4,
    "fever":                 4,
    "mild fever":            1,
    "hypothermia":           4,
    "chills":                2,
    "fatigue":               1,
    "infection signs":       2,
    # Additional recognized indicators (lower weight)
    "tachypnea":             2,
    "decreased urine output":2,
    "diaphoresis":           1,
    "rigors":                2,
    "nausea":                1,
    "weak pulse":            2,
    "pallor":                1,
    "cough":                 3,
    "headache":              1,
    "dizziness":             1,
    "weakness":              1,
    "restlessness":          1,
    "cold extremities":      2,
    "sore throat":           1,
    "irritability":          0,
    "loss of appetite":      1,
    "back pain":             1,
    "muscle ache":           1,
    "body ache":             1,
    "palpitations":          1,
    "shortness of breath":   2,
    # Explicitly recognized no-op (avoids warnings; does not add points)
    "purple aura":           0,
}

# ─── SYNONYM MAP (deduplication) ─────────────────────────────────────────────
# All synonyms map to canonical names. Prevents double-counting.
SYNONYM_MAP = {
    "confusion":              "altered mental status",
    "confused":               "altered mental status",
    "ams":                    "altered mental status",
    "altered mentation":      "altered mental status",
    "altered":                "altered mental status",
    "disorientation":         "altered mental status",
    "delirium":               "altered mental status",
    "low bp":                 "hypotension",
    "low blood pressure":     "hypotension",
    "decreased blood pressure":"hypotension",
    "high lactate":           "elevated lactate",
    "raised lactate":         "elevated lactate",
    "elevated lactate":       "elevated lactate",
    "rapid breathing":        "tachypnea",
    "fast breathing":         "tachypnea",
    "resp distress":          "tachypnea",
    "respiratory distress":   "tachypnea",
    "fast heart rate":        "tachycardia",
    "rapid heart rate":       "tachycardia",
    "rapid pulse":            "tachycardia",
    "high hr":                "tachycardia",
    "high fever":             "fever",
    "mild fever":             "mild fever",
    "low grade fever":        "mild fever",
    "low temperature":        "hypothermia",
    "abnormal temperature":   "_abnormal_temperature",
    "shivering":              "chills",
    "sweating":               "diaphoresis",
    "weakness":               "weakness",
    "dyspnea":                "shortness of breath",
    "sob":                    "shortness of breath",
    "cold skin":              "cold extremities",
    "cold extremities":       "cold extremities",
    "cold":                   "cold extremities",
    "loss of appetite":       "loss of appetite",
    "anorexia":               "loss of appetite",
    "body aches":             "body ache",
    "myalgia":                "muscle ache",
    "purple aura":            "purple aura",
}

# ─── VITAL SIGN THRESHOLDS (tiered scoring) ──────────────────────────────────
# Format: list of (condition_fn, points) evaluated top-down (first match wins)
# Respiratory Rate
RR_TIERS = [
    # (threshold_check, points)
    (lambda rr: rr >= 30, 10),
    (lambda rr: 22 <= rr <= 29, 7),
    (lambda rr: 18 <= rr <= 21, 3),
]

# Heart Rate
HR_TIERS = [
    (lambda hr: hr >= 130, 8),
    (lambda hr: 110 <= hr <= 129, 6),
    (lambda hr: 90 <= hr <= 109, 3),
]

# Temperature (fever OR hypothermia — both are abnormal)
TEMP_TIERS = [
    (lambda t: t >= 39 or t <= 35, 6),
    (lambda t: (38 <= t <= 38.9) or (35 < t <= 36), 4),
    (lambda t: 37.5 <= t <= 37.9, 1),
]

# Systolic Blood Pressure (lower is worse)
SBP_TIERS = [
    (lambda sbp: sbp <= 90, 10),
    (lambda sbp: 91 <= sbp <= 100, 7),
    (lambda sbp: 101 <= sbp <= 110, 3),
]

# ─── LACTATE TIERS ────────────────────────────────────────────────────────────
LACTATE_TIERS = [
    (lambda l: l >= 4.0, 15),
    (lambda l: 3.0 <= l <= 3.9, 12),
    (lambda l: 2.0 <= l <= 2.9, 10),
    (lambda l: 1.5 <= l <= 1.9, 5),
]

# ─── SOFA TIERS ───────────────────────────────────────────────────────────────
SOFA_TIERS = [
    (lambda s: s >= 8, 20),
    (lambda s: 6 <= s <= 7, 20),
    (lambda s: s == 5, 18),
    (lambda s: 3 <= s <= 4, 10),
    (lambda s: s == 2, 7),
    (lambda s: s == 1, 5),
]

# ─── PENALTY RULES ────────────────────────────────────────────────────────────
PENALTY_MISSING_CRITICAL_THRESHOLD = 4   # if >= 4 critical inputs missing → -5
PENALTY_MISSING_CRITICAL_POINTS = 5
PENALTY_MISSING_LACTATE = 3
PENALTY_MISSING_MENTAL_STATUS = 2

# Critical inputs for penalty counting: temperature, heart_rate, resp_rate, sbp, sofa, lactate
CRITICAL_INPUT_FIELDS = ["temperature", "heartRate", "respRate", "sbp", "sofaScore", "lactate"]

# ─── CLASSIFICATION RANGES (output labels derived from score) ────────────────
CLASSIFICATION_RANGES = [
    (0,  22,  "Not Suspected",          "Low"),
    (23, 45,  "Suspected Sepsis",       "Weak"),
    (46, 69,  "Moderate/Early Sepsis",  "Moderate"),
    (70, 85,  "Severe Sepsis",          "Strong"),
    (86, 100, "Septic Shock Pattern",   "Critical"),
]

# ─── CLINICAL VALUE BOUNDS (validation) ──────────────────────────────────────
CLINICAL_BOUNDS = {
    "temperature": {"min": 25, "max": 45},
    "heartRate":   {"min": 0,  "max": 300},
    "respRate":    {"min": 0,  "max": 80},
    "sbp":         {"min": 0,  "max": 300},
    "sofaScore":   {"min": 0,  "max": 24},
    "lactate":     {"min": 0,  "max": 30},
}

# ─── RECOGNIZED INDICATOR LIST ───────────────────────────────────────────────
SEPSIS_INDICATORS = [
    "fever", "mild fever", "confusion", "hypotension", "altered mental status",
    "tachycardia", "chills", "fatigue", "tachypnea",
    "decreased urine output", "diaphoresis", "rigors", "nausea",
    "weak pulse", "pallor", "hypothermia", "infection signs",
    "cough", "headache", "dizziness", "weakness", "restlessness",
    "cold extremities", "sore throat", "shortness of breath",
    "body ache", "muscle ache", "palpitations", "loss of appetite",
    "back pain", "irritability", "purple aura",
]

# ─── ABBREVIATION MAP ────────────────────────────────────────────────────────
ABBREVIATION_MAP = {
    "AMS":             "Altered Mental Status",
    "low BP":          "Hypotension",
    "low bp":          "Hypotension",
    "HR":              "Tachycardia",
    "RR":              "Tachypnea",
    "UO":              "Decreased Urine Output",
    "fast heart rate": "Tachycardia",
    "high hr":         "Tachycardia",
    "resp distress":   "Tachypnea",
}

NON_CRITICAL_INDICATORS = {
    "fever", "hypothermia", "tachycardia", "rapid breathing",
    "chills", "fatigue", "weakness",
}

CRITICAL_INDICATORS = {
    "hypotension", "altered mental status", "elevated lactate",
}

# When every reported symptom is in this set, skip the "missing mental status" penalty
# (low-acuity URI / constitutional presentations).
SOFT_ACUITY_SYMPTOMS = frozenset({
    "mild fever",
    "fatigue",
    "headache",
    "cough",
    "sore throat",
    "nausea",
    "dizziness",
    "body ache",
    "muscle ache",
    "back pain",
    "loss of appetite",
    "irritability",
    "purple aura",
})
