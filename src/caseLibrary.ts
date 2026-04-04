// ─── Case Library & Scoring Engine ──────────────────────────────
// Frontend is a thin client — all scoring happens on the backend.
// This file defines types, autocomplete data, validation, and the
// API call wrapper.

// ─── Types ──────────────────────────────────────────────────────
export interface CaseEntry {
  diagnosis: string;
  symptoms: string[];
}

// ─── Sepsis Indicators (for autocomplete) ────────────────────────
export const SEPSIS_INDICATORS: string[] = [
  'fever',
  'high temperature',
  'abnormal temperature',
  'low temperature',
  'rapid breathing',
  'fast breathing',
  'shortness of breath',
  'fast heart rate',
  'tachycardia',
  'high heart rate',
  'confusion',
  'altered mental status',
  'disorientation',
  'low blood pressure',
  'hypotension',
  'chills',
  'rigors',
  'skin mottling',
  'pale skin',
  'cold extremities',
  'warm skin',
  'flushed skin',
  'elevated lactate',
  'high lactate',
  'decreased urine output',
  'oliguria',
  'elevated white blood cells',
  'high wbc',
  'leukocytosis',
  'elevated creatinine',
  'kidney dysfunction',
  'elevated bilirubin',
  'jaundice',
  'low platelets',
  'thrombocytopenia',
  'elevated procalcitonin',
  'elevated crp',
  'low oxygen saturation',
  'hypoxia',
  'sweating',
  'diaphoresis',
  'fatigue',
  'weakness',
  'nausea',
  'vomiting',
  'hypothermia',
  'infection signs',
  'weak pulse',
  'pallor',
  'tachypnea',
];

// ─── Suspicion Options (display-only labels) ─────────────────────
// These are shown as visual indicators in the UI after evaluation.
// They do NOT affect scoring in any way.
export type SepsisSuspicionLabel = 'Not Suspected' | 'Suspected Sepsis' | 'Moderate/Early Sepsis' | 'Severe Sepsis' | 'Septic Shock Pattern';

export const SUSPICION_DISPLAY_OPTIONS: { label: string; band: string }[] = [
  { label: 'Not Suspected',          band: 'Low' },
  { label: 'Suspected Sepsis',       band: 'Weak' },
  { label: 'Moderate/Early Sepsis',  band: 'Moderate' },
  { label: 'Severe Sepsis',          band: 'Strong' },
  { label: 'Septic Shock Pattern',   band: 'Critical' },
];

// ─── Clinical Evidence ───────────────────────────────────────────
export interface ClinicalEvidence {
  temperature: string;   // °C
  heartRate: string;     // bpm
  respRate: string;      // breaths/min
  sbp: string;           // mmHg
  sofaScore: string;     // 0–24
  lactate: string;       // mmol/L
}

export const EMPTY_CLINICAL: ClinicalEvidence = {
  temperature: '',
  heartRate: '',
  respRate: '',
  sbp: '',
  sofaScore: '',
  lactate: '',
};

// ─── 5-Tier Alignment Label ──────────────────────────────────────
export type AlignmentLabel =
  | 'Low Alignment'
  | 'Weak Alignment'
  | 'Moderate Alignment'
  | 'Strong Alignment'
  | 'Critical Alignment';

export function getAlignmentLabel(score: number): AlignmentLabel {
  if (score <= 20) return 'Low Alignment';
  if (score <= 45) return 'Weak Alignment';
  if (score <= 70) return 'Moderate Alignment';
  if (score <= 85) return 'Strong Alignment';
  return 'Critical Alignment';
}

// Map backend band to alignment label for UI
export function bandToAlignmentLabel(band: string): AlignmentLabel {
  switch (band) {
    case 'Low':      return 'Low Alignment';
    case 'Weak':     return 'Weak Alignment';
    case 'Moderate': return 'Moderate Alignment';
    case 'Strong':   return 'Strong Alignment';
    case 'Critical': return 'Critical Alignment';
    default:         return 'Low Alignment';
  }
}

// ─── Clinical Field Validation ───────────────────────────────────
export interface ClinicalValidationErrors {
  temperature?: string;
  heartRate?: string;
  respRate?: string;
  sbp?: string;
  sofaScore?: string;
  lactate?: string;
}

export function validateClinicalField(
  key: keyof ClinicalEvidence,
  value: string
): string | undefined {
  if (!value.trim()) return undefined;
  const n = parseFloat(value);
  if (isNaN(n) || value.trim() === '') return 'Must be a number';
  if (n < 0) return 'Cannot be negative';
  const RANGES: Record<keyof ClinicalEvidence, [number, number]> = {
    temperature: [25, 45],
    heartRate:   [0,  300],
    respRate:    [0,  80],
    sbp:         [0,  300],
    sofaScore:   [0,  24],
    lactate:     [0,  30],
  };
  const [min, max] = RANGES[key];
  if (n < min || n > max) return `Expected ${min}–${max}`;
  return undefined;
}

// ─── Sepsis Evaluation Result (matches backend response) ─────────
export interface SepsisEvaluationResult {
  score: number;
  label: string;                       // e.g. "Severe Sepsis"
  band: string;                        // e.g. "Strong"
  alignmentLabel: AlignmentLabel;      // derived from band
  canonicalSymptoms: string[];         // backend-resolved canonical symptoms
  breakdown: string[];                 // list of explanation strings
  componentScores: {
    symptoms: number;
    vitals: number;
    lactate: number;
    sofa: number;
  };
  penalties: Record<string, number>;
  warnings: string[];
  demoLock: boolean;
}

// ─── Scoring Config (from /api/config) ───────────────────────────
export interface ScoringConfig {
  demo_lock: boolean;
  symptom_weights: Record<string, number>;
  classification_ranges: { min: number; max: number; label: string; band: string }[];
  caps: {
    symptoms: number;
    vitals: number;
    lactate: number;
    sofa: number;
    penalty: number;
  };
}

// ─── Core API Call ───────────────────────────────────────────────
export async function evaluateSepsis(
  symptoms: string[],
  clinical: ClinicalEvidence
): Promise<SepsisEvaluationResult> {
  const resp = await fetch('/api/evaluate-sepsis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      symptoms,
      temperature: clinical.temperature || null,
      heartRate: clinical.heartRate || null,
      respRate: clinical.respRate || null,
      sbp: clinical.sbp || null,
      sofaScore: clinical.sofaScore || null,
      lactate: clinical.lactate || null,
    }),
  });

  if (!resp.ok) throw new Error('API request failed');
  const d = await resp.json();

  return {
    score: d.score,
    label: d.label,
    band: d.band,
    alignmentLabel: bandToAlignmentLabel(d.band),
    canonicalSymptoms: d.canonicalSymptoms || [],
    breakdown: d.breakdown || [],
    componentScores: d.componentScores || { symptoms: 0, vitals: 0, lactate: 0, sofa: 0 },
    penalties: d.penalties || {},
    warnings: d.warnings || [],
    demoLock: d.demoLock ?? false,
  };
}

// ─── Fetch Scoring Config ────────────────────────────────────────
export async function fetchScoringConfig(): Promise<ScoringConfig> {
  const resp = await fetch('/api/config');
  if (!resp.ok) throw new Error('Failed to fetch config');
  return resp.json();
}

// ─── 100-case spec validation (same payloads as pytest) ─────────
export interface Validate100SpecResponse {
  ok: boolean;
  total: number;
  passed: number;
  failed: number;
  failures: {
    caseId: number;
    expectedLabel: string;
    gotLabel: string;
    expectedScore: number | null;
    gotScore: number;
  }[];
}

export async function validate100SpecCases(): Promise<Validate100SpecResponse> {
  const resp = await fetch('/api/validate-100-spec');
  if (!resp.ok) throw new Error('Validate 100 spec request failed (is the API running on :8000?)');
  return resp.json();
}

// ─── Dataset Validation Results (from sepsis_cases.json) ─────────
export interface DatasetValidationCase {
  id: string;
  status: 'pass' | 'warning' | 'fail';
  issue: string | null;
  detail: string;
}

export const SEPSIS_DATASET_VALIDATION: DatasetValidationCase[] = [
  { id: 'MIMIC_PT_001', status: 'pass', issue: null, detail: 'All 12 hours, completeness=1.0, SOFA peaks at 6, Lactate present' },
  { id: 'MIMIC_PT_002', status: 'pass', issue: null, detail: 'All 12 hours, completeness=1.0, onset at h10, SOFA=4' },
  { id: 'MIMIC_PT_003', status: 'pass', issue: null, detail: 'All 12 hours, completeness=1.0, onset at h1, SOFA=3' },
  { id: 'MIMIC_PT_004', status: 'pass', issue: null, detail: 'All 12 hours, completeness=1.0, respiratory rate elevated (Resp>30)' },
  { id: 'MIMIC_PT_005', status: 'pass', issue: null, detail: 'Sepsis + high Creatinine (3.8), Lactate 2.5, SOFA=6 at h0' },
  { id: 'MIMIC_PT_006', status: 'pass', issue: null, detail: 'Sepsis onset h3; Creatinine at h3 triggers SOFA=2' },
  { id: 'MIMIC_PT_007', status: 'pass', issue: null, detail: 'Septic shock — vasopressors + icu_intensivist, ABG ordered' },
  { id: 'MIMIC_PT_008', status: 'pass', issue: null, detail: 'Septic shock — sustained MAP < 65 across multiple hours' },
  { id: 'MIMIC_PT_009', status: 'warning', issue: 'Borderline SOFA + Missing Temp_C at h0', detail: 'Max SOFA=1.0 — below ≥2 threshold. Temp_C absent at hour 0 (completeness=0.83). Labeled sepsis via ICD code.' },
  { id: 'MIMIC_PT_010', status: 'warning', issue: 'Borderline SOFA + Missing Temp_C at h0', detail: 'Max SOFA=1.0 — below ≥2 threshold. Temp_C absent at hour 0 (completeness=0.83). Escalation is null (borderline case).' },
];

export function getSepsisDatasetSummary() {
  const total = SEPSIS_DATASET_VALIDATION.length;
  const passed = SEPSIS_DATASET_VALIDATION.filter(c => c.status === 'pass').length;
  const warnings = SEPSIS_DATASET_VALIDATION.filter(c => c.status === 'warning').length;
  const failures = SEPSIS_DATASET_VALIDATION.filter(c => c.status === 'fail').length;
  return { total, passed, warnings, failures, meanCompleteness: 0.997 };
}
