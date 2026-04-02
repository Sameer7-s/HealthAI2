// ─── Case Library & Scoring Engine ──────────────────────────────
// Fully self-contained — no backend needed.

// ─── Types ──────────────────────────────────────────────────────
export interface CaseEntry {
  diagnosis: string;
  symptoms: string[];
}

export interface ScoringRules {
  symptom_match: number;
  correct_diagnosis: number;
  partial_match: number;
  missing_penalty: number;
}

export interface EvaluationResult {
  score: number;
  maxScore: number;
  status: 'accurate' | 'partial' | 'incorrect';
  matchedSymptoms: string[];
  missingSymptoms: string[];
  extraSymptoms: string[];
  diagnosisMatch: 'exact' | 'partial' | 'none';
  suggestedDiagnosis: string;
  confidence: number;
  breakdown: {
    label: string;
    value: number;
    description: string;
  }[];
  reasons: {
    text: string;
    value: string;
    type: 'positive' | 'negative' | 'neutral';
  }[];
}

// ─── Case Library (44 diagnoses) ────────────────────────────────
export const CASE_LIBRARY: CaseEntry[] = [
  {
    diagnosis: "migraine",
    symptoms: ["headache", "nausea", "vomiting", "light sensitivity", "sensitivity to light", "blurred vision", "dizziness"]
  },
  {
    diagnosis: "common cold",
    symptoms: ["cough", "sore throat", "runny nose", "stuffy nose", "sneezing", "low-grade fever", "fatigue"]
  },
  {
    diagnosis: "influenza",
    symptoms: ["high fever", "cough", "sore throat", "body ache", "fatigue", "headache", "chills"]
  },
  {
    diagnosis: "covid-19",
    symptoms: ["fever", "dry cough", "fatigue", "loss of taste", "loss of smell", "breathing difficulty", "shortness of breath", "sore throat"]
  },
  {
    diagnosis: "asthma",
    symptoms: ["shortness of breath", "wheezing", "chest tightness", "cough", "breathing difficulty"]
  },
  {
    diagnosis: "bronchitis",
    symptoms: ["cough", "fatigue", "mild fever", "chest discomfort", "shortness of breath", "mucus"]
  },
  {
    diagnosis: "pneumonia",
    symptoms: ["fever", "cough", "shortness of breath", "chest pain", "fatigue", "chills"]
  },
  {
    diagnosis: "tuberculosis",
    symptoms: ["cough", "coughing blood", "weight loss", "night sweats", "fever", "fatigue"]
  },
  {
    diagnosis: "food poisoning",
    symptoms: ["nausea", "vomiting", "diarrhea", "stomach pain", "stomach cramps", "fever", "dehydration"]
  },
  {
    diagnosis: "gastroenteritis",
    symptoms: ["diarrhea", "vomiting", "nausea", "stomach cramps", "fever", "dehydration"]
  },
  {
    diagnosis: "acid reflux",
    symptoms: ["chest pain", "stomach pain", "nausea", "bad breath", "sore throat"]
  },
  {
    diagnosis: "appendicitis",
    symptoms: ["abdominal pain", "stomach pain", "nausea", "vomiting", "fever", "loss of appetite"]
  },
  {
    diagnosis: "urinary tract infection",
    symptoms: ["burning urination", "frequent urination", "pelvic pain", "fever", "blood in urine"]
  },
  {
    diagnosis: "kidney stone",
    symptoms: ["back pain", "abdominal pain", "blood in urine", "nausea", "vomiting", "burning urination"]
  },
  {
    diagnosis: "diabetes",
    symptoms: ["frequent urination", "excessive thirst", "weight loss", "fatigue", "blurred vision"]
  },
  {
    diagnosis: "hypertension",
    symptoms: ["headache", "dizziness", "blurred vision", "chest pain", "shortness of breath"]
  },
  {
    diagnosis: "hypothyroidism",
    symptoms: ["fatigue", "weight gain", "cold intolerance", "dry skin", "hair loss", "depression"]
  },
  {
    diagnosis: "hyperthyroidism",
    symptoms: ["weight loss", "rapid heartbeat", "heat intolerance", "anxiety", "sweating", "tremor"]
  },
  {
    diagnosis: "anemia",
    symptoms: ["fatigue", "weakness", "dizziness", "shortness of breath", "pale skin", "rapid heartbeat"]
  },
  {
    diagnosis: "dengue",
    symptoms: ["high fever", "severe headache", "pain behind the eyes", "joint pain", "muscle pain", "skin rash", "nausea"]
  },
  {
    diagnosis: "malaria",
    symptoms: ["high fever", "chills", "sweating", "headache", "vomiting", "fatigue"]
  },
  {
    diagnosis: "typhoid",
    symptoms: ["prolonged fever", "weakness", "stomach pain", "headache", "loss of appetite", "diarrhea"]
  },
  {
    diagnosis: "hepatitis",
    symptoms: ["fatigue", "nausea", "vomiting", "yellow skin", "yellow eyes", "dark urine", "abdominal pain"]
  },
  {
    diagnosis: "allergic rhinitis",
    symptoms: ["sneezing", "runny nose", "stuffy nose", "itching", "red eyes"]
  },
  {
    diagnosis: "sinusitis",
    symptoms: ["headache", "facial pain", "stuffy nose", "runny nose", "fever", "sore throat"]
  },
  {
    diagnosis: "conjunctivitis",
    symptoms: ["red eyes", "itching", "eye pain", "watery eyes", "discharge"]
  },
  {
    diagnosis: "ear infection",
    symptoms: ["ear pain", "fever", "hearing loss", "headache"]
  },
  {
    diagnosis: "depression",
    symptoms: ["sadness", "loss of interest", "fatigue", "sleep issues", "difficulty concentrating", "loss of appetite"]
  },
  {
    diagnosis: "anxiety disorder",
    symptoms: ["anxiety", "restlessness", "rapid heartbeat", "sweating", "difficulty concentrating", "sleep issues"]
  },
  {
    diagnosis: "panic attack",
    symptoms: ["chest pain", "rapid heartbeat", "shortness of breath", "panic", "sweating", "dizziness"]
  },
  {
    diagnosis: "bipolar disorder",
    symptoms: ["mood swings", "mania", "hypomania", "depression", "irritability", "sleep issues"]
  },
  {
    diagnosis: "bipolar i disorder",
    symptoms: ["mania", "depression", "psychosis", "mood swings", "irritability"]
  },
  {
    diagnosis: "bipolar ii disorder",
    symptoms: ["hypomania", "depression", "mood swings", "fatigue", "difficulty concentrating"]
  },
  {
    diagnosis: "schizophrenia",
    symptoms: ["hallucinations", "delusions", "confusion", "psychosis", "withdrawal"]
  },
  {
    diagnosis: "heart attack",
    symptoms: ["chest pain", "shortness of breath", "sweating", "nausea", "left arm pain", "dizziness"]
  },
  {
    diagnosis: "angina",
    symptoms: ["chest pain", "shortness of breath", "fatigue", "left arm pain"]
  },
  {
    diagnosis: "heart failure",
    symptoms: ["shortness of breath", "fatigue", "leg swelling", "rapid heartbeat", "chest tightness"]
  },
  {
    diagnosis: "arthritis",
    symptoms: ["joint pain", "swelling", "stiffness", "fatigue"]
  },
  {
    diagnosis: "eczema",
    symptoms: ["itching", "skin rash", "dry skin", "redness"]
  },
  {
    diagnosis: "urticaria",
    symptoms: ["itching", "skin rash", "swelling", "redness"]
  },
  {
    diagnosis: "skin allergy",
    symptoms: ["skin rash", "itching", "redness", "swelling"]
  },
  {
    diagnosis: "dehydration",
    symptoms: ["excessive thirst", "weakness", "dizziness", "dry mouth", "fatigue"]
  },
  {
    diagnosis: "meningitis",
    symptoms: ["high fever", "severe headache", "vomiting", "light sensitivity", "confusion", "stiff neck"]
  },
  {
    diagnosis: "tonsillitis",
    symptoms: ["sore throat", "fever", "swollen glands", "difficulty swallowing", "headache"]
  },
];

// ─── Diagnosis Aliases ──────────────────────────────────────────
export const DIAGNOSIS_ALIASES: Record<string, string> = {
  "covid": "covid-19",
  "covid 19": "covid-19",
  "coronavirus": "covid-19",
  "flu": "influenza",
  "uti": "urinary tract infection",
  "bp": "hypertension",
  "high blood pressure": "hypertension",
  "low thyroid": "hypothyroidism",
  "overactive thyroid": "hyperthyroidism",
  "mi": "heart attack",
  "bipolar": "bipolar disorder",
  "bipolar 1": "bipolar i disorder",
  "bipolar i": "bipolar i disorder",
  "bipolar 2": "bipolar ii disorder",
  "bipolar ii": "bipolar ii disorder",
  "depression disorder": "depression",
  "panic disorder": "panic attack",
  "stomach infection": "gastroenteritis",
  "food infection": "food poisoning",
};

// ─── Symptom Aliases ────────────────────────────────────────────
export const SYMPTOM_ALIASES: Record<string, string> = {
  "light sensitivity": "sensitivity to light",
  "photosensitivity": "sensitivity to light",
  "breathlessness": "shortness of breath",
  "difficulty breathing": "breathing difficulty",
  "throwing up": "vomiting",
  "loose motions": "diarrhea",
  "body pain": "body ache",
  "pee frequently": "frequent urination",
  "thirst": "excessive thirst",
  "tiredness": "fatigue",
  "feeling weak": "weakness",
  "rash": "skin rash",
  "smell loss": "loss of smell",
  "taste loss": "loss of taste",
  "eye redness": "red eyes",
  "mood change": "mood swings",
  "sad mood": "sadness",
  "cannot focus": "difficulty concentrating",
  "fast heartbeat": "rapid heartbeat",
};

// ─── Autocomplete Options ───────────────────────────────────────
// Build unique symptom list from all cases + aliases
const _allSymptoms = new Set<string>();
CASE_LIBRARY.forEach(c => c.symptoms.forEach(s => _allSymptoms.add(s)));
Object.values(SYMPTOM_ALIASES).forEach(s => _allSymptoms.add(s));
Object.keys(SYMPTOM_ALIASES).forEach(s => _allSymptoms.add(s));

export const SYMPTOM_OPTIONS: string[] = Array.from(_allSymptoms).sort();

export const DIAGNOSIS_OPTIONS: string[] = CASE_LIBRARY.map(c => c.diagnosis).sort();

// ─── Normalization ──────────────────────────────────────────────
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/-/g, '-');
}

export function resolveSymptom(raw: string): string {
  const n = normalizeText(raw);
  return SYMPTOM_ALIASES[n] ?? n;
}

export function resolveDiagnosis(raw: string): string {
  const n = normalizeText(raw);
  return DIAGNOSIS_ALIASES[n] ?? n;
}

// ─── Find Best Matching Case ────────────────────────────────────
function findBestCase(symptoms: string[]): CaseEntry | null {
  const resolved = symptoms.map(resolveSymptom);
  let bestCase: CaseEntry | null = null;
  let bestOverlap = 0;

  for (const c of CASE_LIBRARY) {
    const caseSymptoms = c.symptoms.map(resolveSymptom);
    const overlap = resolved.filter(s => caseSymptoms.includes(s)).length;
    if (overlap > bestOverlap) {
      bestOverlap = overlap;
      bestCase = c;
    }
  }

  return bestCase;
}

// ─── Scoring Engine ─────────────────────────────────────────────
export function evaluate(
  inputSymptoms: string[],
  inputDiagnosis: string,
  rules: ScoringRules
): EvaluationResult {
  // Normalize & deduplicate symptoms
  const resolvedSymptoms = [...new Set(inputSymptoms.map(resolveSymptom))];
  const resolvedDiagnosis = resolveDiagnosis(inputDiagnosis);

  // Find the case for the resolved diagnosis
  const targetCase = CASE_LIBRARY.find(c => c.diagnosis === resolvedDiagnosis);
  const bestCase = findBestCase(resolvedSymptoms);

  // Determine diagnosis match
  let diagnosisMatch: 'exact' | 'partial' | 'none' = 'none';
  let diagnosisScore = 0;

  if (targetCase) {
    diagnosisMatch = 'exact';
    diagnosisScore = rules.correct_diagnosis;
  } else if (bestCase) {
    // Check if the input diagnosis partially matches any case
    const bestResolved = resolveDiagnosis(inputDiagnosis);
    const bestCaseEntry = CASE_LIBRARY.find(c => c.diagnosis.includes(bestResolved) || bestResolved.includes(c.diagnosis));
    if (bestCaseEntry) {
      diagnosisMatch = 'partial';
      diagnosisScore = rules.partial_match;
    } else {
      diagnosisScore = -30; // Wrong diagnosis penalty
    }
  } else {
    diagnosisScore = -30;
  }

  // Use the target case symptoms if diagnosis matches, else use best-case symptoms
  const referenceCase = targetCase || bestCase;
  const refSymptoms = referenceCase ? referenceCase.symptoms.map(resolveSymptom) : [];
  const refSymptomsUnique = [...new Set(refSymptoms)];

  // Matched symptoms
  const matchedSymptoms = resolvedSymptoms.filter(s => refSymptomsUnique.includes(s));
  const missingSymptoms = refSymptomsUnique.filter(s => !resolvedSymptoms.includes(s));
  const extraSymptoms = resolvedSymptoms.filter(s => !refSymptomsUnique.includes(s));

  // Symptom scores
  const matchScore = matchedSymptoms.length * rules.symptom_match;
  const missingScore = missingSymptoms.length * rules.missing_penalty; // negative value

  // Build breakdown
  const breakdown: EvaluationResult['breakdown'] = [];
  const reasons: EvaluationResult['reasons'] = [];

  // Diagnosis line
  if (diagnosisMatch === 'exact') {
    breakdown.push({
      label: 'Correct Diagnosis',
      value: rules.correct_diagnosis,
      description: `"${resolvedDiagnosis}" matches reference`
    });
    reasons.push({
      text: `Diagnosis "${resolvedDiagnosis}" is correct`,
      value: `+${rules.correct_diagnosis}`,
      type: 'positive'
    });
  } else if (diagnosisMatch === 'partial') {
    breakdown.push({
      label: 'Partial Diagnosis Match',
      value: rules.partial_match,
      description: `"${resolvedDiagnosis}" partially matches`
    });
    reasons.push({
      text: `Diagnosis "${resolvedDiagnosis}" partially matches`,
      value: `+${rules.partial_match}`,
      type: 'neutral'
    });
  } else {
    breakdown.push({
      label: 'Wrong Diagnosis',
      value: -30,
      description: `"${resolvedDiagnosis}" does not match any case`
    });
    reasons.push({
      text: `Diagnosis "${resolvedDiagnosis}" is incorrect`,
      value: '-30',
      type: 'negative'
    });
  }

  // Matched symptoms line
  if (matchedSymptoms.length > 0) {
    breakdown.push({
      label: `Matched Symptoms (${matchedSymptoms.length})`,
      value: matchScore,
      description: `${matchedSymptoms.length} × ${rules.symptom_match} pts each`
    });
    reasons.push({
      text: `${matchedSymptoms.length} symptom${matchedSymptoms.length > 1 ? 's' : ''} matched: ${matchedSymptoms.slice(0, 4).join(', ')}${matchedSymptoms.length > 4 ? '...' : ''}`,
      value: `+${matchScore}`,
      type: 'positive'
    });
  }

  // Missing symptoms line
  if (missingSymptoms.length > 0 && rules.missing_penalty !== 0) {
    breakdown.push({
      label: `Missing Symptoms (${missingSymptoms.length})`,
      value: missingSymptoms.length * rules.missing_penalty,
      description: `${missingSymptoms.length} × ${rules.missing_penalty} pts each`
    });
    reasons.push({
      text: `${missingSymptoms.length} critical symptom${missingSymptoms.length > 1 ? 's' : ''} missing: ${missingSymptoms.slice(0, 3).join(', ')}${missingSymptoms.length > 3 ? '...' : ''}`,
      value: `${missingSymptoms.length * rules.missing_penalty}`,
      type: 'negative'
    });
  }

  // Extra symptoms (informational, no score impact)
  if (extraSymptoms.length > 0) {
    reasons.push({
      text: `${extraSymptoms.length} extra symptom${extraSymptoms.length > 1 ? 's' : ''} provided (no penalty)`,
      value: '0',
      type: 'neutral'
    });
  }

  // Calculate raw score
  const rawScore = diagnosisScore + matchScore + missingScore;

  // Cap to 0-100
  const score = Math.max(0, Math.min(100, rawScore));

  // Final score line in breakdown
  breakdown.push({
    label: 'Raw Total',
    value: rawScore,
    description: rawScore !== score ? `Capped to ${score}` : 'Within range'
  });

  // Confidence: what % of reference symptoms were matched
  const confidence = refSymptomsUnique.length > 0
    ? Math.round((matchedSymptoms.length / refSymptomsUnique.length) * 100)
    : 0;

  // Status
  let status: EvaluationResult['status'] = 'incorrect';
  if (score >= 70 && diagnosisMatch === 'exact') status = 'accurate';
  else if (score >= 30 || diagnosisMatch !== 'none') status = 'partial';

  // Suggested diagnosis
  const suggestedDiagnosis = bestCase?.diagnosis ?? 'Unknown';

  return {
    score,
    maxScore: 100,
    status,
    matchedSymptoms,
    missingSymptoms,
    extraSymptoms,
    diagnosisMatch,
    suggestedDiagnosis,
    confidence,
    breakdown,
    reasons,
  };
}

// ─── Random Case for "New Case" ─────────────────────────────────
export function getRandomCase(): CaseEntry {
  const idx = Math.floor(Math.random() * CASE_LIBRARY.length);
  return CASE_LIBRARY[idx];
}
