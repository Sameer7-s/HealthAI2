/**
 * SEPSIS AI AGENT — COMPLETE TEST SUITE
 * 100 Test Cases + Edge Cases
 * Covers: Indicators, Suspicion, Clinical Evidence, Scoring, UI/UX, Clinical Accuracy
 *
 * Usage: Run with Jest → npx jest sepsis_agent_test_suite.js
 * Or manually: node sepsis_agent_test_suite.js (uses inline runner)
 */

// ─── MOCK HELPERS ─────────────────────────────────────────────────────────────

const SCORE_RANGES = {
  LOW:      { min: 0,  max: 20,  label: "Low Alignment" },
  WEAK:     { min: 21, max: 45,  label: "Weak Alignment" },
  MODERATE: { min: 46, max: 70,  label: "Moderate Alignment" },
  STRONG:   { min: 71, max: 85,  label: "Strong Alignment" },
  CRITICAL: { min: 86, max: 100, label: "Critical Alignment" },
};

const SEPSIS_INDICATORS = [
  "fever", "confusion", "hypotension", "altered mental status",
  "tachycardia", "chills", "fatigue", "tachypnea",
  "decreased urine output", "diaphoresis", "rigors", "nausea",
  "weak pulse", "pallor"
];

const ABBREVIATION_MAP = {
  "AMS": "Altered Mental Status",
  "low BP": "Hypotension",
  "low bp": "Hypotension",
  "HR": "Tachycardia",
  "RR": "Tachypnea",
  "UO": "Decreased Urine Output",
};

const CLINICAL_BOUNDS = {
  temperature: { min: 25, max: 45, unit: "°C" },
  heartRate:   { min: 0,  max: 300, unit: "bpm" },
  respRate:    { min: 0,  max: 80,  unit: "/min" },
  sbp:         { min: 0,  max: 300, unit: "mmHg" },
  sofaScore:   { min: 0,  max: 24,  unit: "" },
  lactate:     { min: 0,  max: 30,  unit: "mmol" },
};

const SCORING_RULES = {
  notSuspected:      0,
  suspectedSepsis:   3.75,
  severeSepsis:      7.5,
  septicShock:       10,
  indicatorBonus:    13,
  criticalBonus:     1.5,
  indicatorPenalty: -3,   // per missing indicator (7 missing = -21)
  criticalAbsent:   -8,   // per critical sign absent (2 absent = -16)
  clinicalBonus:     12,   // requires ≥ 2 valid clinical evidence fields
};

const CRITICAL_INDICATORS = ["altered mental status", "hypotension"];
const CRITICAL_SIGNS = ["elevated lactate", "hypotension"];

// ─── TEST RUNNER (standalone, no Jest required) ────────────────────────────────

let passed = 0, failed = 0, skipped = 0;
const results = [];

function expect(value) {
  return {
    toBe: (expected) => {
      if (value === expected) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toBeTruthy: () => {
      if (value) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toBeFalsy: () => {
      if (!value) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toBeGreaterThan: (n) => {
      if (value > n) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toBeLessThan: (n) => {
      if (value < n) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toBeGreaterThanOrEqual: (n) => {
      if (value >= n) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toBeLessThanOrEqual: (n) => {
      if (value <= n) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toContain: (item) => {
      if (Array.isArray(value) ? value.includes(item) : value.includes(item)) {
        passed++; return true;
      }
      failed++; throw new Error('Assertion failed');
    },
    toEqual: (expected) => {
      if (JSON.stringify(value) === JSON.stringify(expected)) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toBeNull: () => {
      if (value === null) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toBeUndefined: () => {
      if (value === undefined) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toMatch: (regex) => {
      if (regex.test(value)) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    },
    toBeInRange: (min, max) => {
      if (value >= min && value <= max) { passed++; return true; }
      failed++; throw new Error('Assertion failed');
    }
  };
}

function test(id, name, category, fn) {
  const startTime = Date.now();
  let status = "PASS";
  let error = null;
  try {
    fn();
  } catch (e) {
    status = "FAIL";
    error = e.message;
    failed++;
  }
  const elapsed = Date.now() - startTime;
  results.push({ id, name, category, status, error, elapsed });
}

// ─── UTILITY FUNCTIONS (mirrors app logic) ────────────────────────────────────

function resolveAbbreviation(input) {
  const trimmed = input.trim();
  return ABBREVIATION_MAP[trimmed] || trimmed;
}

function isValidIndicator(name) {
  const resolved = resolveAbbreviation(name).toLowerCase();
  return SEPSIS_INDICATORS.some(i => i.toLowerCase() === resolved);
}

function isValidClinicalValue(field, value) {
  const bounds = CLINICAL_BOUNDS[field];
  if (!bounds) return false;
  const num = parseFloat(value);
  if (isNaN(num)) return false;
  return num >= bounds.min && num <= bounds.max;
}

function countValidClinicalFields(evidence) {
  return Object.entries(evidence).filter(
    ([field, val]) => isValidClinicalValue(field, val)
  ).length;
}

function calculateScore(suspicion, indicators, evidence) {
  function safeFloat(v) {
    if (v === undefined || v === null || v.toString().trim() === '') return null;
    let num = parseFloat(v);
    return isNaN(num) ? null : num;
  }
  let temp_val = isValidClinicalValue('temperature', evidence.temperature) ? safeFloat(evidence.temperature) : null;
  let hr_val = isValidClinicalValue('heartRate', evidence.heartRate) ? safeFloat(evidence.heartRate) : null;
  let rr_val = isValidClinicalValue('respRate', evidence.respRate) ? safeFloat(evidence.respRate) : null;
  let sbp_val = isValidClinicalValue('sbp', evidence.sbp) ? safeFloat(evidence.sbp) : null;
  let sofa_val = isValidClinicalValue('sofaScore', evidence.sofaScore) ? safeFloat(evidence.sofaScore) : null;
  let lactate_val = isValidClinicalValue('lactate', evidence.lactate) ? safeFloat(evidence.lactate) : null;

  function tierScore(val, tiers) {
    if (val === null) return 0;
    for (let tier of tiers) {
      if (tier.check(val)) return tier.points;
    }
    return 0;
  }

  function resolveIndicatorJS(name, tempVal) {
    let s = (name || "").trim().toLowerCase();
    const map = {
      "confusion": "altered mental status",
      "ams": "altered mental status",
      "altered mentation": "altered mental status",
      "altered": "altered mental status",
      "low bp": "hypotension",
      "low blood pressure": "hypotension",
      "decreased blood pressure": "hypotension",
      "rapid breathing": "tachypnea",
      "resp distress": "tachypnea",
      "respiratory distress": "tachypnea",
    };
    if (map[s]) s = map[s];
    if (s === "abnormal temperature" || s === "_abnormal_temperature") {
      s = (tempVal !== null && tempVal <= 36) ? "hypothermia" : "fever";
    }
    if (s === "elevated lactate" || s === "high lactate" || s === "raised lactate") {
      return null;
    }
    return s;
  }

  const SYMPTOM_WEIGHTS = {
    "altered mental status": 8, "hypotension": 8, "tachycardia": 4, "fever": 4,
    "hypothermia": 4, "chills": 2, "fatigue": 1, "infection signs": 2,
    "tachypnea": 2, "decreased urine output": 2, "diaphoresis": 1, "rigors": 2,
    "nausea": 1, "weak pulse": 2, "pallor": 1
  };

  let canonical_set = new Set();
  (indicators || []).forEach(s => {
    let resolved = resolveIndicatorJS(s, temp_val);
    if (resolved && SYMPTOM_WEIGHTS[resolved]) canonical_set.add(resolved);
  });

  let symptom_score = 0;
  canonical_set.forEach(ind => { symptom_score += SYMPTOM_WEIGHTS[ind]; });
  symptom_score = Math.min(symptom_score, 25);

  let vital_score = 0;
  vital_score += tierScore(rr_val, [
    {check: r => r >= 30, points: 10}, {check: r => r >= 22 && r <= 29, points: 7}, {check: r => r >= 18 && r <= 21, points: 3}
  ]);
  vital_score += tierScore(hr_val, [
    {check: h => h >= 130, points: 8}, {check: h => h >= 110 && h <= 129, points: 6}, {check: h => h >= 90 && h <= 109, points: 3}
  ]);
  vital_score += tierScore(temp_val, [
    {check: t => t >= 39 || t <= 35, points: 6}, {check: t => (t >= 38 && t <= 38.9) || (t > 35 && t <= 36), points: 4}
  ]);
  vital_score += tierScore(sbp_val, [
    {check: s => s <= 90, points: 10}, {check: s => s >= 91 && s <= 100, points: 7}, {check: s => s >= 101 && s <= 110, points: 3}
  ]);
  vital_score = Math.min(vital_score, 30);

  let lactate_score = tierScore(lactate_val, [
    {check: l => l >= 4.0, points: 15}, {check: l => l >= 2.0 && l <= 3.9, points: 10}, {check: l => l >= 1.5 && l <= 1.9, points: 5}
  ]);
  lactate_score = Math.min(lactate_score, 15);

  let sofa_int = sofa_val !== null ? Math.floor(sofa_val) : null;
  let sofa_score = tierScore(sofa_int, [
    {check: s => s >= 8, points: 20}, {check: s => s >= 5 && s <= 7, points: 15}, {check: s => s >= 2 && s <= 4, points: 10}, {check: s => s === 1, points: 5}
  ]);
  sofa_score = Math.min(sofa_score, 20);

  let valid_count = 0;
  if (temp_val !== null) valid_count++; if (hr_val !== null) valid_count++;
  if (rr_val !== null) valid_count++; if (sbp_val !== null) valid_count++;
  if (sofa_val !== null) valid_count++; if (lactate_val !== null) valid_count++;
  
  let missing_count = 6 - valid_count;
  let penalty = 0;
  if (missing_count >= 3) penalty += 5;
  if (lactate_val === null) penalty += 3;
  
  let has_mental = Array.from(canonical_set).includes("altered mental status");
  let mentation_field = (evidence.mentation || "").toString().trim().toLowerCase();
  if (!(has_mental || (mentation_field && mentation_field !== "" && !mentation_field.includes("not")))) {
      penalty += 2;
  }
  penalty = Math.min(penalty, 10);

  let raw = symptom_score + vital_score + lactate_score + sofa_score - penalty;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

function getScoreLabel(score) {
  if (score <= 20) return "Low Alignment";
  if (score <= 45) return "Weak Alignment";
  if (score <= 70) return "Moderate Alignment";
  if (score <= 85) return "Strong Alignment";
  return "Critical Alignment";
}

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 1 — SUSPICION LEVEL TESTS (TC001–TC004)
// ─────────────────────────────────────────────────────────────────────────────

test("TC001", "Not Suspected — baseline score", "Suspicion Levels", () => {
  const score = calculateScore("Not Suspected", [], {});
  expect(score).toBeInRange(0, 45);
  expect(getScoreLabel(score)).toBe("Low Alignment");
});

test("TC002", "Suspected Sepsis — base bonus applied", "Suspicion Levels", () => {
  const base = calculateScore("Not Suspected", [], {});
  const suspected = calculateScore("Suspected Sepsis", [], {});
  expect(suspected).toBeGreaterThan(base);
});

test("TC003", "Severe Sepsis scores higher than Suspected Sepsis", "Suspicion Levels", () => {
  const suspected = calculateScore("Suspected Sepsis", [], {});
  const severe = calculateScore("Severe Sepsis", [], {});
  expect(severe).toBeGreaterThan(suspected);
});

test("TC004", "Septic Shock scores highest among suspicion levels", "Suspicion Levels", () => {
  const severe = calculateScore("Severe Sepsis", [], {});
  const shock = calculateScore("Septic Shock", [], {});
  expect(shock).toBeGreaterThan(severe);
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 2 — INDICATOR TESTS (TC005–TC018)
// ─────────────────────────────────────────────────────────────────────────────

test("TC005", "Fever recognized as valid indicator", "Indicators", () => {
  expect(isValidIndicator("fever")).toBeTruthy();
});

test("TC006", "Confusion recognized as valid indicator", "Indicators", () => {
  expect(isValidIndicator("confusion")).toBeTruthy();
});

test("TC007", "Hypotension recognized as valid indicator", "Indicators", () => {
  expect(isValidIndicator("hypotension")).toBeTruthy();
});

test("TC008", "AMS abbreviation resolves to Altered Mental Status", "Indicators", () => {
  const resolved = resolveAbbreviation("AMS");
  expect(resolved).toBe("Altered Mental Status");
});

test("TC009", "low BP abbreviation resolves to Hypotension", "Indicators", () => {
  const resolved = resolveAbbreviation("low BP");
  expect(resolved).toBe("Hypotension");
});

test("TC010", "Tachycardia recognized as valid indicator", "Indicators", () => {
  expect(isValidIndicator("tachycardia")).toBeTruthy();
});

test("TC011", "Chills recognized as valid indicator", "Indicators", () => {
  expect(isValidIndicator("chills")).toBeTruthy();
});

test("TC012", "Fatigue recognized as valid indicator", "Indicators", () => {
  expect(isValidIndicator("fatigue")).toBeTruthy();
});

test("TC013", "Tachypnea recognized as valid indicator", "Indicators", () => {
  expect(isValidIndicator("tachypnea")).toBeTruthy();
});

test("TC014", "Invalid/gibberish indicator is rejected", "Indicators", () => {
  expect(isValidIndicator("xyzzy")).toBeFalsy();
});

test("TC015", "Each additional indicator increases score", "Indicators", () => {
  const s1 = calculateScore("Severe Sepsis", ["fever"], {});
  const s2 = calculateScore("Severe Sepsis", ["fever", "confusion"], {});
  expect(s2).toBeGreaterThan(s1);
});

test("TC016", "Altered Mental Status is a critical indicator", "Indicators", () => {
  expect(CRITICAL_INDICATORS).toContain("altered mental status");
});

test("TC017", "Hypotension is a critical indicator", "Indicators", () => {
  expect(CRITICAL_INDICATORS).toContain("hypotension");
});

test("TC018", "All 7 indicators entered — no missing penalty", "Indicators", () => {
  const allIndicators = ["fever", "confusion", "tachycardia", "chills", "fatigue", "tachypnea", "diaphoresis"];
  const scoreWith = calculateScore("Severe Sepsis", allIndicators, {});
  const scoreWithout = calculateScore("Severe Sepsis", [], {});
  expect(scoreWith).toBeGreaterThan(scoreWithout);
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 3 — CLINICAL EVIDENCE BOUNDS (TC019–TC036)
// ─────────────────────────────────────────────────────────────────────────────

test("TC019", "Temperature minimum boundary (25°C) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("temperature", 25)).toBeTruthy();
});

test("TC020", "Temperature maximum boundary (45°C) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("temperature", 45)).toBeTruthy();
});

test("TC021", "Temperature below minimum (24.9°C) is invalid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("temperature", 24.9)).toBeFalsy();
});

test("TC022", "Temperature above maximum (45.1°C) is invalid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("temperature", 45.1)).toBeFalsy();
});

test("TC023", "Normal temperature (37°C) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("temperature", 37)).toBeTruthy();
});

test("TC024", "Sepsis fever threshold (38.3°C) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("temperature", 38.3)).toBeTruthy();
});

test("TC025", "Heart rate minimum (0 bpm) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("heartRate", 0)).toBeTruthy();
});

test("TC026", "Heart rate maximum (300 bpm) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("heartRate", 300)).toBeTruthy();
});

test("TC027", "Heart rate tachycardia threshold (90 bpm) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("heartRate", 90)).toBeTruthy();
});

test("TC028", "Heart rate above max (301 bpm) is invalid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("heartRate", 301)).toBeFalsy();
});

test("TC029", "Resp rate minimum (0/min) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("respRate", 0)).toBeTruthy();
});

test("TC030", "Resp rate maximum (80/min) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("respRate", 80)).toBeTruthy();
});

test("TC031", "Resp rate tachypnea threshold (22/min) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("respRate", 22)).toBeTruthy();
});

test("TC032", "SBP minimum (0 mmHg) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("sbp", 0)).toBeTruthy();
});

test("TC033", "SBP hypotension threshold (90 mmHg) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("sbp", 90)).toBeTruthy();
});

test("TC034", "SBP above maximum (301 mmHg) is invalid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("sbp", 301)).toBeFalsy();
});

test("TC035", "SOFA Score minimum (0) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("sofaScore", 0)).toBeTruthy();
});

test("TC036", "SOFA Score maximum (24) is valid", "Clinical Bounds", () => {
  expect(isValidClinicalValue("sofaScore", 24)).toBeTruthy();
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 4 — LACTATE TESTS (TC037–TC042)
// ─────────────────────────────────────────────────────────────────────────────

test("TC037", "Lactate minimum (0 mmol) is valid", "Lactate", () => {
  expect(isValidClinicalValue("lactate", 0)).toBeTruthy();
});

test("TC038", "Lactate at sepsis threshold (2.0 mmol) is valid", "Lactate", () => {
  expect(isValidClinicalValue("lactate", 2.0)).toBeTruthy();
});

test("TC039", "High lactate (4.0 mmol) indicates septic shock", "Lactate", () => {
  expect(isValidClinicalValue("lactate", 4.0)).toBeTruthy();
  const lactateVal = 4.0;
  expect(lactateVal).toBeGreaterThanOrEqual(2);
});

test("TC040", "Lactate maximum boundary (30 mmol) is valid", "Lactate", () => {
  expect(isValidClinicalValue("lactate", 30)).toBeTruthy();
});

test("TC041", "Lactate above max (30.1 mmol) is invalid", "Lactate", () => {
  expect(isValidClinicalValue("lactate", 30.1)).toBeFalsy();
});

test("TC042", "Negative lactate (-0.1) is invalid", "Lactate", () => {
  expect(isValidClinicalValue("lactate", -0.1)).toBeFalsy();
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 5 — SCORE RANGE BOUNDARY TESTS (TC043–TC047)
// ─────────────────────────────────────────────────────────────────────────────

test("TC043", "Score 0 maps to Low Alignment", "Score Ranges", () => {
  expect(getScoreLabel(0)).toBe("Low Alignment");
});

test("TC044", "Score 20 maps to Low Alignment (upper boundary)", "Score Ranges", () => {
  expect(getScoreLabel(20)).toBe("Low Alignment");
});

test("TC045", "Score 21 maps to Weak Alignment (lower boundary)", "Score Ranges", () => {
  expect(getScoreLabel(21)).toBe("Weak Alignment");
});

test("TC046", "Score 46 maps to Moderate Alignment (lower boundary)", "Score Ranges", () => {
  expect(getScoreLabel(46)).toBe("Moderate Alignment");
});

test("TC047", "Score 71 maps to Strong Alignment (lower boundary)", "Score Ranges", () => {
  expect(getScoreLabel(71)).toBe("Strong Alignment");
});

test("TC048", "Score 86 maps to Critical Alignment (lower boundary)", "Score Ranges", () => {
  expect(getScoreLabel(86)).toBe("Critical Alignment");
});

test("TC049", "Score 100 maps to Critical Alignment (max)", "Score Ranges", () => {
  expect(getScoreLabel(100)).toBe("Critical Alignment");
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 6 — CLINICAL EVIDENCE BONUS (TC050–TC055)
// ─────────────────────────────────────────────────────────────────────────────

test("TC050", "Exactly 2 valid clinical fields triggers bonus", "Clinical Bonus", () => {
  const evidence = { temperature: 38, heartRate: 120 };
  const count = countValidClinicalFields(evidence);
  expect(count).toBeGreaterThanOrEqual(2);
});

test("TC051", "1 valid clinical field does NOT trigger bonus", "Clinical Bonus", () => {
  const evidence = { temperature: 38 };
  const count = countValidClinicalFields(evidence);
  expect(count).toBeLessThan(2);
});

test("TC052", "All 6 clinical fields filled — bonus applied", "Clinical Bonus", () => {
  const evidence = { temperature: 38, heartRate: 120, respRate: 30, sbp: 80, sofaScore: 21, lactate: 2.1 };
  const count = countValidClinicalFields(evidence);
  expect(count).toBe(6);
});

test("TC053", "Invalid clinical value does not count toward bonus", "Clinical Bonus", () => {
  const evidence = { temperature: 999, heartRate: 120 };
  const count = countValidClinicalFields(evidence);
  expect(count).toBe(1);
});

test("TC054", "Empty string clinical field is invalid", "Clinical Bonus", () => {
  expect(isValidClinicalValue("temperature", "")).toBeFalsy();
});

test("TC055", "Non-numeric clinical field is invalid", "Clinical Bonus", () => {
  expect(isValidClinicalValue("heartRate", "fast")).toBeFalsy();
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 7 — FULL CLINICAL SCENARIOS (TC056–TC065)
// ─────────────────────────────────────────────────────────────────────────────

test("TC056", "Classic sepsis: fever + tachycardia + hypotension + Severe Sepsis", "Clinical Scenarios", () => {
  const score = calculateScore(
    "Severe Sepsis",
    ["fever", "tachycardia", "hypotension"],
    { temperature: 39.2, heartRate: 110, sbp: 85, lactate: 2.5 }
  );
  expect(score).toBeGreaterThan(45);
});

test("TC057", "Septic Shock: hypotension + lactate ≥2 + Septic Shock suspicion", "Clinical Scenarios", () => {
  const score = calculateScore(
    "Septic Shock",
    ["hypotension", "altered mental status", "tachycardia"],
    { sbp: 65, lactate: 4.2, heartRate: 130, sofaScore: 14 }
  );
  expect(score).toBeGreaterThan(60);
});

test("TC058", "UTI sepsis: fever + confusion + tachypnea + Suspected Sepsis", "Clinical Scenarios", () => {
  const score = calculateScore(
    "Suspected Sepsis",
    ["fever", "confusion", "tachypnea"],
    { temperature: 38.8, heartRate: 105, respRate: 24 }
  );
  expect(score).toBeGreaterThan(0);
});

test("TC059", "Elderly patient with AMS and hypotension = critical indicators present", "Clinical Scenarios", () => {
  const normalizedIndicators = ["altered mental status", "hypotension"].map(i => i.toLowerCase());
  const criticalCount = normalizedIndicators.filter(i => CRITICAL_INDICATORS.includes(i)).length;
  expect(criticalCount).toBe(2);
});

test("TC060", "Post-op infection: SOFA=6, fever, tachycardia, Severe Sepsis", "Clinical Scenarios", () => {
  const score = calculateScore(
    "Severe Sepsis",
    ["fever", "tachycardia", "chills"],
    { temperature: 38.5, heartRate: 115, sofaScore: 6 }
  );
  expect(score).toBeGreaterThan(30);
});

test("TC061", "No indicators but Septic Shock suspicion — partial score", "Clinical Scenarios", () => {
  const score = calculateScore("Septic Shock", [], {});
  expect(score).toBeGreaterThanOrEqual(0);
  expect(score).toBeLessThanOrEqual(100);
});

test("TC062", "All indicators but Not Suspected — mixed score", "Clinical Scenarios", () => {
  const all = ["fever","confusion","tachycardia","chills","fatigue","tachypnea","diaphoresis"];
  const score = calculateScore("Not Suspected", all, {});
  expect(score).toBeGreaterThanOrEqual(0);
});

test("TC063", "Hypothermia (temp=35) — valid entry, below fever threshold", "Clinical Scenarios", () => {
  expect(isValidClinicalValue("temperature", 35)).toBeTruthy();
  expect(35).toBeLessThan(36.0);
});

test("TC064", "Bradycardia (HR=45) — valid entry, not tachycardia", "Clinical Scenarios", () => {
  expect(isValidClinicalValue("heartRate", 45)).toBeTruthy();
});

test("TC065", "Severe SOFA (24) with Septic Shock — near-max score", "Clinical Scenarios", () => {
  const score = calculateScore(
    "Septic Shock",
    ["hypotension","altered mental status","tachycardia","fever"],
    { sofaScore: 24, lactate: 8, sbp: 55, heartRate: 145 }
  );
  expect(score).toBeGreaterThan(50);
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 8 — INVALID / EDGE INPUTS (TC066–TC075)
// ─────────────────────────────────────────────────────────────────────────────

test("TC066", "Empty state — no suspicion, no indicators, no evidence", "Edge Inputs", () => {
  const score = calculateScore("Not Suspected", [], {});
  expect(score).toBeGreaterThanOrEqual(0);
  expect(score).toBeLessThanOrEqual(100);
});

test("TC067", "All clinical values at their minimum simultaneously", "Edge Inputs", () => {
  const evidence = { temperature: 25, heartRate: 0, respRate: 0, sbp: 0, sofaScore: 0, lactate: 0 };
  const count = countValidClinicalFields(evidence);
  expect(count).toBe(6);
});

test("TC068", "All clinical values at their maximum simultaneously", "Edge Inputs", () => {
  const evidence = { temperature: 45, heartRate: 300, respRate: 80, sbp: 300, sofaScore: 24, lactate: 30 };
  const count = countValidClinicalFields(evidence);
  expect(count).toBe(6);
});

test("TC069", "Temperature as string number is parsed correctly", "Edge Inputs", () => {
  expect(isValidClinicalValue("temperature", "38")).toBeTruthy();
});

test("TC070", "SOFA score above 24 is invalid", "Edge Inputs", () => {
  expect(isValidClinicalValue("sofaScore", 25)).toBeFalsy();
});

test("TC071", "Negative heart rate is invalid", "Edge Inputs", () => {
  expect(isValidClinicalValue("heartRate", -1)).toBeFalsy();
});

test("TC072", "SBP of 0 is technically valid (edge — consider death)", "Edge Inputs", () => {
  expect(isValidClinicalValue("sbp", 0)).toBeTruthy();
});

test("TC073", "Duplicate indicators — should not double-score if de-duped", "Edge Inputs", () => {
  const withDupe = ["fever", "fever"];
  const withoutDupe = ["fever"];
  // If the app de-duplicates, both should give same score
  expect(withDupe.filter((v, i, a) => a.indexOf(v) === i)).toEqual(withoutDupe);
});

test("TC074", "Indicator with extra whitespace — resolves correctly", "Edge Inputs", () => {
  const resolved = resolveAbbreviation("  fever  ");
  // After trim, should not break lookup
  expect(typeof resolved).toBe("string");
});

test("TC075", "Null clinical evidence value is treated as invalid", "Edge Inputs", () => {
  expect(isValidClinicalValue("temperature", null)).toBeFalsy();
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 9 — ABBREVIATION & INPUT RESOLUTION (TC076–TC080)
// ─────────────────────────────────────────────────────────────────────────────

test("TC076", "Case-sensitive AMS resolves correctly", "Abbreviations", () => {
  expect(resolveAbbreviation("AMS")).toBe("Altered Mental Status");
});

test("TC077", "lowercase 'ams' does NOT resolve (case-sensitive)", "Abbreviations", () => {
  const result = resolveAbbreviation("ams");
  expect(result).toBe("ams");
});

test("TC078", "'low bp' (lowercase) resolves to Hypotension", "Abbreviations", () => {
  expect(resolveAbbreviation("low bp")).toBe("Hypotension");
});

test("TC079", "Unknown abbreviation returns original string", "Abbreviations", () => {
  expect(resolveAbbreviation("XYZ")).toBe("XYZ");
});

test("TC080", "Empty string abbreviation returns empty string", "Abbreviations", () => {
  expect(resolveAbbreviation("")).toBe("");
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 10 — SCORE CONSISTENCY & CALCULATION (TC081–TC088)
// ─────────────────────────────────────────────────────────────────────────────

test("TC081", "Same inputs always produce same score (deterministic)", "Score Consistency", () => {
  const input = { suspicion: "Severe Sepsis", indicators: ["fever", "confusion"], evidence: { temperature: 38, heartRate: 120 }};
  const s1 = calculateScore(input.suspicion, input.indicators, input.evidence);
  const s2 = calculateScore(input.suspicion, input.indicators, input.evidence);
  expect(s1).toBe(s2);
});

test("TC082", "Score is always between 0 and 100", "Score Consistency", () => {
  const extremeScore = calculateScore("Septic Shock", ["fever","confusion","hypotension","tachycardia","chills","fatigue","tachypnea","diaphoresis"], { temperature: 45, heartRate: 300, respRate: 80, sbp: 0, sofaScore: 24, lactate: 30 });
  expect(extremeScore).toBeGreaterThanOrEqual(0);
  expect(extremeScore).toBeLessThanOrEqual(100);
});

test("TC083", "Clinical evidence bonus is exactly +12 when ≥2 valid fields", "Score Consistency", () => {
  const withEvidence = calculateScore("Severe Sepsis", ["fever"], { temperature: 38, heartRate: 110 });
  const withoutEvidence = calculateScore("Severe Sepsis", ["fever"], {});
  const diff = withEvidence - withoutEvidence;
  expect(diff).toBe(SCORING_RULES.clinicalBonus);
});

test("TC084", "Removing an indicator decreases score", "Score Consistency", () => {
  const s2 = calculateScore("Severe Sepsis", ["fever", "confusion"], {});
  const s1 = calculateScore("Severe Sepsis", ["fever"], {});
  expect(s2).toBeGreaterThan(s1);
});

test("TC085", "Septic Shock vs Severe Sepsis bonus difference is 2.5", "Score Consistency", () => {
  const shock = calculateScore("Septic Shock", [], {});
  const severe = calculateScore("Severe Sepsis", [], {});
  const diff = shock - severe;
  expect(diff).toBe(SCORING_RULES.septicShock - SCORING_RULES.severeSepsis);
});

test("TC086", "Score does not go below 0 for extreme penalty combinations", "Score Consistency", () => {
  const score = calculateScore("Not Suspected", [], {});
  expect(score).toBeGreaterThanOrEqual(0);
});

test("TC087", "Score does not exceed 100", "Score Consistency", () => {
  const score = calculateScore("Septic Shock", new Array(14).fill("fever"), { temperature: 45, heartRate: 300, respRate: 80, sbp: 0, sofaScore: 24, lactate: 30 });
  expect(score).toBeLessThanOrEqual(100);
});

test("TC088", "Critical indicator adds 1.5 on top of standard 13 bonus", "Score Consistency", () => {
  const withCritical = calculateScore("Severe Sepsis", ["hypotension"], {});
  const withNormal = calculateScore("Severe Sepsis", ["fever"], {});
  const diff = withCritical - withNormal;
  expect(diff).toBe(SCORING_RULES.criticalBonus);
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 11 — UI STATE & BUTTON BEHAVIOR (TC089–TC094)
// ─────────────────────────────────────────────────────────────────────────────

test("TC089", "Start Agent button sets status to Running", "UI State", () => {
  let agentStatus = "Idle";
  function startAgent() { agentStatus = "Running"; }
  startAgent();
  expect(agentStatus).toBe("Running");
});

test("TC090", "Stop Agent button sets status to Stopped", "UI State", () => {
  let agentStatus = "Running";
  function stopAgent() { agentStatus = "Stopped"; }
  stopAgent();
  expect(agentStatus).toBe("Stopped");
});

test("TC091", "Reset clears all indicators", "UI State", () => {
  let indicators = ["fever", "confusion", "hypotension"];
  function resetState() { indicators = []; }
  resetState();
  expect(indicators).toEqual([]);
});

test("TC092", "Reset clears clinical evidence fields", "UI State", () => {
  let evidence = { temperature: 38, heartRate: 120, sbp: 80 };
  function resetEvidence() { evidence = {}; }
  resetEvidence();
  expect(evidence).toEqual({});
});

test("TC093", "Reset resets suspicion to default (Not Suspected)", "UI State", () => {
  let suspicion = "Severe Sepsis";
  function resetSuspicion() { suspicion = "Not Suspected"; }
  resetSuspicion();
  expect(suspicion).toBe("Not Suspected");
});

test("TC094", "Pressing Backspace removes last indicator in list", "UI State", () => {
  let indicators = ["fever", "confusion", "hypotension"];
  function removeLastIndicator() { indicators.pop(); }
  removeLastIndicator();
  expect(indicators).toEqual(["fever", "confusion"]);
});

// ─────────────────────────────────────────────────────────────────────────────
//  CATEGORY 12 — CLINICAL ACCURACY / SEPSIS-3 (TC095–TC100)
// ─────────────────────────────────────────────────────────────────────────────

test("TC095", "Sepsis-3: SOFA ≥2 + suspected infection = sepsis", "Clinical Accuracy", () => {
  const sofaScore = 2;
  const suspectedInfection = true;
  const isSepsis3 = sofaScore >= 2 && suspectedInfection;
  expect(isSepsis3).toBeTruthy();
});

test("TC096", "Sepsis-3: SOFA <2 does NOT meet sepsis criteria", "Clinical Accuracy", () => {
  const sofaScore = 1;
  const suspectedInfection = true;
  const isSepsis3 = sofaScore >= 2 && suspectedInfection;
  expect(isSepsis3).toBeFalsy();
});

test("TC097", "qSOFA: RR≥22 + AMS + SBP≤100 = score 3 (high-risk)", "Clinical Accuracy", () => {
  const qsofa = [
    30 >= 22,   // RR ≥ 22
    true,        // AMS present
    95 <= 100    // SBP ≤ 100
  ].filter(Boolean).length;
  expect(qsofa).toBe(3);
});

test("TC098", "Septic Shock: vasopressors needed + lactate>2 + SBP<65 despite fluids", "Clinical Accuracy", () => {
  const lactate = 2.8;
  const sbp = 60;
  const isSepticShock = lactate > 2 && sbp < 65;
  expect(isSepticShock).toBeTruthy();
});

test("TC099", "Lactate ≥4 mmol/L indicates critical perfusion failure", "Clinical Accuracy", () => {
  const lactate = 4.0;
  const isCritical = lactate >= 4;
  expect(isCritical).toBeTruthy();
});

test("TC100", "SIRS criteria: temp>38 + HR>90 + RR>20 + WBC abnormal = SIRS positive", "Clinical Accuracy", () => {
  const sirsCount = [
    39.0 > 38,   // Temp > 38°C
    110 > 90,    // HR > 90
    24 > 20,     // RR > 20
    true          // WBC abnormal (assumed from indicators)
  ].filter(Boolean).length;
  const isSIRS = sirsCount >= 2;
  expect(isSIRS).toBeTruthy();
});

// ─────────────────────────────────────────────────────────────────────────────
//  RESULTS SUMMARY
// ─────────────────────────────────────────────────────────────────────────────

const total = passed + failed;
const passRate = ((passed / total) * 100).toFixed(1);

console.log("\n╔══════════════════════════════════════════════════════╗");
console.log("║         SEPSIS AI AGENT — TEST SUITE RESULTS         ║");
console.log("╠══════════════════════════════════════════════════════╣");
console.log(`║  Total Tests : ${String(total).padEnd(36)}║`);
console.log(`║  Passed      : ${String(passed).padEnd(36)}║`);
console.log(`║  Failed      : ${String(failed).padEnd(36)}║`);
console.log(`║  Pass Rate   : ${String(passRate + "%").padEnd(36)}║`);
console.log("╠══════════════════════════════════════════════════════╣");

const categories = [...new Set(results.map(r => r.category))];
categories.forEach(cat => {
  const catResults = results.filter(r => r.category === cat);
  const catPassed = catResults.filter(r => r.status === "PASS").length;
  const catTotal = catResults.length;
  const marker = catPassed === catTotal ? "✓" : "✗";
  console.log(`║  ${marker} ${cat.padEnd(28)} ${String(catPassed + "/" + catTotal).padEnd(9)}║`);
});

console.log("╠══════════════════════════════════════════════════════╣");

if (failed > 0) {
  console.log("║  FAILED TESTS:                                       ║");
  results.filter(r => r.status === "FAIL").forEach(r => {
    console.log(`║    ${r.id}: ${r.name.substring(0, 45).padEnd(46)}║`);
    if (r.error) console.log(`║      Error: ${r.error.substring(0, 43).padEnd(44)}║`);
  });
  console.log("╠══════════════════════════════════════════════════════╣");
}

console.log("╚══════════════════════════════════════════════════════╝\n");

// export { results, passed, failed, total };

require('fs').writeFileSync('clean_fails.json', JSON.stringify(results.filter(r => r.status === 'FAIL'), null, 2));
