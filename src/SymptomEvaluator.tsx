import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Plus,
  Minus,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronDown,
  Sliders,
  X,
  Search,
  Loader2,
  ArrowRight,
  Info,
  Target,
  Brain,
  Stethoscope,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// ─── Medical Knowledge Base ─────────────────────────────────────
const SYMPTOM_DATABASE = [
  'fever', 'cough', 'fatigue', 'headache', 'sore throat',
  'body aches', 'chills', 'shortness of breath', 'nausea',
  'vomiting', 'diarrhea', 'runny nose', 'sneezing', 'chest pain',
  'dizziness', 'loss of appetite', 'sweating', 'rash', 'joint pain',
  'muscle weakness', 'blurred vision', 'abdominal pain', 'weight loss',
  'insomnia', 'anxiety', 'rapid heartbeat', 'swollen lymph nodes',
  'dry cough', 'productive cough', 'wheezing', 'congestion',
];

interface ConditionMap {
  symptoms: string[];
  criticalSymptoms: string[];
  suggestedDiagnosis: string;
}

const CONDITIONS: Record<string, ConditionMap> = {
  'influenza': {
    symptoms: ['fever', 'cough', 'fatigue', 'headache', 'body aches', 'chills', 'sore throat'],
    criticalSymptoms: ['fever', 'body aches', 'fatigue'],
    suggestedDiagnosis: 'Influenza (Flu)',
  },
  'common cold': {
    symptoms: ['runny nose', 'sneezing', 'sore throat', 'cough', 'congestion', 'headache', 'fatigue'],
    criticalSymptoms: ['runny nose', 'sneezing', 'sore throat'],
    suggestedDiagnosis: 'Common Cold',
  },
  'covid-19': {
    symptoms: ['fever', 'dry cough', 'fatigue', 'loss of appetite', 'shortness of breath', 'body aches', 'headache', 'sore throat'],
    criticalSymptoms: ['fever', 'dry cough', 'shortness of breath'],
    suggestedDiagnosis: 'COVID-19',
  },
  'pneumonia': {
    symptoms: ['fever', 'productive cough', 'shortness of breath', 'chest pain', 'fatigue', 'chills', 'sweating', 'nausea'],
    criticalSymptoms: ['fever', 'productive cough', 'shortness of breath', 'chest pain'],
    suggestedDiagnosis: 'Pneumonia',
  },
  'gastroenteritis': {
    symptoms: ['nausea', 'vomiting', 'diarrhea', 'abdominal pain', 'fever', 'fatigue', 'loss of appetite', 'headache'],
    criticalSymptoms: ['nausea', 'vomiting', 'diarrhea'],
    suggestedDiagnosis: 'Gastroenteritis',
  },
  'migraine': {
    symptoms: ['headache', 'nausea', 'blurred vision', 'dizziness', 'fatigue', 'insomnia', 'anxiety'],
    criticalSymptoms: ['headache', 'nausea', 'blurred vision'],
    suggestedDiagnosis: 'Migraine',
  },
};

// ─── Types ──────────────────────────────────────────────────────
interface ScoringRules {
  symptom_match: number;
  correct_diagnosis: number;
  partial_match: number;
  missing_penalty: number;
}

interface EvaluationResult {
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

// ─── Scoring Engine ─────────────────────────────────────────────
function evaluateCase(
  symptoms: string[],
  diagnosis: string,
  rules: ScoringRules
): EvaluationResult {
  const diagLower = diagnosis.toLowerCase().trim();
  const symptomsLower = symptoms.map(s => s.toLowerCase());

  // Find best matching condition
  let bestMatch = '';
  let bestScore = 0;
  for (const [name, condition] of Object.entries(CONDITIONS)) {
    const matchCount = symptomsLower.filter(s => condition.symptoms.includes(s)).length;
    const score = matchCount / condition.symptoms.length;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = name;
    }
  }

  if (!bestMatch) bestMatch = Object.keys(CONDITIONS)[0];
  const condition = CONDITIONS[bestMatch];

  const matchedSymptoms = symptomsLower.filter(s => condition.symptoms.includes(s));
  const missingSymptoms = condition.criticalSymptoms.filter(s => !symptomsLower.includes(s));
  const extraSymptoms = symptomsLower.filter(s => !condition.symptoms.includes(s));

  // Diagnosis matching
  let diagnosisMatch: 'exact' | 'partial' | 'none' = 'none';
  const conditionNames = [bestMatch, condition.suggestedDiagnosis.toLowerCase()];
  if (conditionNames.some(n => diagLower.includes(n) || n.includes(diagLower))) {
    diagnosisMatch = 'exact';
  } else {
    // Check partial via keywords
    const diagWords = diagLower.split(/\s+/);
    const condWords = conditionNames.flatMap(n => n.split(/[\s-]+/));
    if (diagWords.some(w => condWords.includes(w) && w.length > 3)) {
      diagnosisMatch = 'partial';
    }
  }

  // Calculate score
  const symptomPoints = matchedSymptoms.length * rules.symptom_match;
  const diagnosisPoints = diagnosisMatch === 'exact'
    ? rules.correct_diagnosis
    : diagnosisMatch === 'partial'
    ? rules.partial_match
    : 0;
  const missingPenalty = missingSymptoms.length * Math.abs(rules.missing_penalty);

  const rawScore = symptomPoints + diagnosisPoints - missingPenalty;
  const maxPossible = (condition.symptoms.length * rules.symptom_match) + rules.correct_diagnosis;
  const score = Math.max(0, Math.min(100, Math.round((rawScore / maxPossible) * 100)));

  const confidence = Math.round(
    (matchedSymptoms.length / Math.max(condition.symptoms.length, 1)) * 100
  );

  const status: 'accurate' | 'partial' | 'incorrect' = 
    score >= 70 ? 'accurate' : score >= 40 ? 'partial' : 'incorrect';

  // Build reasons
  const reasons: EvaluationResult['reasons'] = [];
  if (matchedSymptoms.length > 0) {
    reasons.push({
      text: `Correct symptoms identified: ${matchedSymptoms.length}/${condition.symptoms.length}`,
      value: `+${symptomPoints}`,
      type: 'positive',
    });
  }
  if (diagnosisMatch === 'exact') {
    reasons.push({
      text: `Diagnosis matches perfectly`,
      value: `+${rules.correct_diagnosis}`,
      type: 'positive',
    });
  } else if (diagnosisMatch === 'partial') {
    reasons.push({
      text: `Diagnosis partially matches`,
      value: `+${rules.partial_match}`,
      type: 'neutral',
    });
  } else {
    reasons.push({
      text: `Diagnosis does not match expected condition`,
      value: `+0`,
      type: 'negative',
    });
  }
  if (missingSymptoms.length > 0) {
    reasons.push({
      text: `Missing ${missingSymptoms.length} critical symptom${missingSymptoms.length > 1 ? 's' : ''}`,
      value: `-${missingPenalty}`,
      type: 'negative',
    });
  }
  if (extraSymptoms.length > 0) {
    reasons.push({
      text: `${extraSymptoms.length} unrelated symptom${extraSymptoms.length > 1 ? 's' : ''} entered`,
      value: '0',
      type: 'neutral',
    });
  }

  // Build breakdown
  const breakdown = [
    { label: 'Symptom Match', value: symptomPoints, description: `${matchedSymptoms.length} symptoms × ${rules.symptom_match} pts` },
    { label: 'Diagnosis Accuracy', value: diagnosisPoints, description: diagnosisMatch === 'exact' ? 'Exact match' : diagnosisMatch === 'partial' ? 'Partial match' : 'No match' },
    { label: 'Missing Data Penalty', value: -missingPenalty, description: `${missingSymptoms.length} critical symptoms missed` },
  ];

  return {
    score,
    maxScore: 100,
    status,
    matchedSymptoms,
    missingSymptoms,
    extraSymptoms,
    diagnosisMatch,
    suggestedDiagnosis: condition.suggestedDiagnosis,
    confidence,
    breakdown,
    reasons,
  };
}

// ─── Count-Up Hook ──────────────────────────────────────────────
const useScoreCountUp = (target: number, active: boolean) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) { setCount(0); return; }
    const duration = 1000;
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [target, active]);
  return count;
};

// ─── Main Component ─────────────────────────────────────────────
export default function SymptomEvaluator() {
  // ── State ──
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [symptomInput, setSymptomInput] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showLogicPanel, setShowLogicPanel] = useState(false);
  const [showRulesEditor, setShowRulesEditor] = useState(false);
  const [inputError, setInputError] = useState('');
  const [shakeInput, setShakeInput] = useState(false);

  const [rules, setRules] = useState<ScoringRules>({
    symptom_match: 10,
    correct_diagnosis: 40,
    partial_match: 20,
    missing_penalty: -10,
  });
  const [editRules, setEditRules] = useState({ ...rules });

  // ── Autocomplete ──
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const filteredSuggestions = SYMPTOM_DATABASE.filter(
    s => s.includes(symptomInput.toLowerCase()) && !symptoms.includes(s)
  ).slice(0, 6);

  // ── Score count-up ──
  const displayScore = useScoreCountUp(result?.score ?? 0, showResult);

  // ── Add symptom ──
  const addSymptom = (symptom: string) => {
    const s = symptom.toLowerCase().trim();
    if (s && !symptoms.includes(s)) {
      setSymptoms(prev => [...prev, s]);
    }
    setSymptomInput('');
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const removeSymptom = (symptom: string) => {
    setSymptoms(prev => prev.filter(s => s !== symptom));
  };

  // ── Handle key events ──
  const handleSymptomKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && symptomInput.trim()) {
      e.preventDefault();
      if (filteredSuggestions.length > 0) {
        addSymptom(filteredSuggestions[0]);
      } else {
        addSymptom(symptomInput);
      }
    }
    if (e.key === 'Backspace' && !symptomInput && symptoms.length > 0) {
      removeSymptom(symptoms[symptoms.length - 1]);
    }
  };

  // ── Evaluate ──
  const handleEvaluate = async () => {
    if (symptoms.length === 0) {
      setInputError('Please enter at least one symptom');
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 500);
      return;
    }
    if (!diagnosis.trim()) {
      setInputError('Please enter a diagnosis');
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 500);
      return;
    }

    setInputError('');
    setIsEvaluating(true);
    setShowResult(false);

    // Simulate processing delay
    await new Promise(r => setTimeout(r, 1200));

    const evaluation = evaluateCase(symptoms, diagnosis, rules);
    setResult(evaluation);
    setIsEvaluating(false);
    setShowResult(true);
  };

  // ── Re-evaluate on rules change ──
  const saveRules = () => {
    setRules({ ...editRules });
    setShowRulesEditor(false);
    if (symptoms.length > 0 && diagnosis.trim()) {
      const evaluation = evaluateCase(symptoms, diagnosis, editRules);
      setResult(evaluation);
      setShowResult(true);
    }
  };

  // ── Status badge config ──
  const statusConfig = {
    accurate: { label: 'Accurate', icon: <CheckCircle2 size={14} />, className: 'bg-white text-primary border border-primary' },
    partial: { label: 'Partial Match', icon: <AlertTriangle size={14} />, className: 'bg-white text-secondary border border-border' },
    incorrect: { label: 'Incorrect', icon: <XCircle size={14} />, className: 'bg-surface text-secondary border border-border-light' },
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[18px] font-[700] text-primary tracking-tight">Symptom-Based Evaluation</h3>
          <p className="text-[12px] text-secondary mt-0.5">Enter symptoms and diagnosis — receive a transparent score</p>
        </div>
        <button
          onClick={() => { setEditRules({ ...rules }); setShowRulesEditor(true); }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border text-[12px] font-semibold text-secondary hover:text-primary hover:bg-surface transition-all duration-200"
        >
          <Sliders size={13} />
          Edit Scoring Rules
        </button>
      </div>

      {/* ── Main Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ════ LEFT: INPUT PANEL ════ */}
        <motion.div
          animate={shakeInput ? { x: [0, -6, 6, -4, 4, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="space-y-5"
        >
          {/* Symptoms Input */}
          <div className="rounded-2xl border border-border bg-white p-6">
            <label className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-secondary mb-3">
              Symptoms
            </label>

            {/* Symptom Tags */}
            {symptoms.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                <AnimatePresence>
                  {symptoms.map(s => (
                    <motion.span
                      key={s}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.2 }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border-light text-[12px] font-medium text-primary"
                    >
                      {s}
                      <button
                        onClick={() => removeSymptom(s)}
                        className="text-secondary hover:text-primary transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* Input */}
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={symptomInput}
                onChange={(e) => {
                  setSymptomInput(e.target.value);
                  setShowSuggestions(e.target.value.length > 0);
                  setInputError('');
                }}
                onKeyDown={handleSymptomKeyDown}
                onFocus={() => symptomInput && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder="Type a symptom (e.g., fever, cough, fatigue)"
                className="w-full px-4 py-3 rounded-xl bg-surface border border-border-light text-[13px] font-medium text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary/30 focus:ring-1 focus:ring-primary/10 transition-all"
                disabled={isEvaluating}
              />

              {/* Suggestions dropdown */}
              <AnimatePresence>
                {showSuggestions && filteredSuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 right-0 mt-1 bg-white border border-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden z-20"
                  >
                    {filteredSuggestions.map((s) => (
                      <button
                        key={s}
                        onMouseDown={() => addSymptom(s)}
                        className="w-full text-left px-4 py-2.5 text-[13px] text-primary hover:bg-surface transition-colors capitalize"
                      >
                        {s}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Diagnosis Input */}
          <div className="rounded-2xl border border-border bg-white p-6">
            <label className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-secondary mb-3">
              Diagnosis
            </label>
            <input
              type="text"
              value={diagnosis}
              onChange={(e) => {
                setDiagnosis(e.target.value);
                setInputError('');
              }}
              placeholder="Enter your diagnosis (e.g., Influenza)"
              className="w-full px-4 py-3 rounded-xl bg-surface border border-border-light text-[13px] font-medium text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary/30 focus:ring-1 focus:ring-primary/10 transition-all"
              disabled={isEvaluating}
            />
          </div>

          {/* Error message */}
          <AnimatePresence>
            {inputError && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-[12px] text-secondary px-1"
              >
                {inputError}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Evaluate Button */}
          <motion.button
            whileHover={{ y: -1, boxShadow: '0 6px 20px rgba(0,0,0,0.08)' }}
            whileTap={{ scale: 0.97 }}
            onClick={handleEvaluate}
            disabled={isEvaluating}
            className="w-full py-4 bg-primary text-white font-semibold rounded-xl text-[14px] transition-all duration-300 flex items-center justify-center gap-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.08)] disabled:opacity-60"
          >
            {isEvaluating ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Evaluating...
              </>
            ) : (
              <>
                <Brain size={16} />
                Evaluate Diagnosis
              </>
            )}
          </motion.button>

          {/* Scoring Rules Preview */}
          <div className="rounded-2xl border border-border bg-white overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border-light flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-[12px] font-semibold text-primary">Scoring Rules (Live)</span>
              </div>
            </div>
            <div className="p-4 font-mono text-[12px] space-y-0.5">
              <div className="text-secondary">{'{'}</div>
              {Object.entries(rules).map(([key, value]) => (
                <div key={key} className="ml-3">
                  <span className="text-secondary">"{key}"</span>
                  <span className="text-secondary">: </span>
                  <span className="text-primary font-semibold">{value}</span>
                </div>
              ))}
              <div className="text-secondary">{'}'}</div>
            </div>
          </div>
        </motion.div>

        {/* ════ RIGHT: RESULT PANEL ════ */}
        <div className="space-y-5">
          <AnimatePresence mode="wait">
            {!showResult && !isEvaluating ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border border-border bg-white p-12 flex flex-col items-center justify-center text-center min-h-[300px]"
              >
                <div className="w-14 h-14 rounded-xl border border-border flex items-center justify-center text-secondary mb-5">
                  <Stethoscope size={24} />
                </div>
                <h4 className="text-[15px] font-semibold text-primary mb-1.5">Awaiting Evaluation</h4>
                <p className="text-[13px] text-secondary max-w-[260px]">
                  Enter symptoms and a diagnosis, then click evaluate to receive a transparent score.
                </p>
              </motion.div>
            ) : isEvaluating ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border border-border bg-white p-12 flex flex-col items-center justify-center text-center min-h-[300px]"
              >
                <Loader2 size={32} className="animate-spin text-primary mb-4" />
                <h4 className="text-[15px] font-semibold text-primary mb-1">Analyzing case...</h4>
                <p className="text-[13px] text-secondary">Evaluating symptoms and diagnosis accuracy</p>
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                {/* Score Card */}
                <div className="rounded-2xl border border-border bg-white p-7 text-center">
                  <div className="text-[11px] uppercase tracking-[0.15em] font-semibold text-secondary mb-3">
                    Evaluation Score
                  </div>
                  <div className="text-[64px] font-[800] text-primary leading-none tracking-[-0.04em]">
                    {displayScore}
                    <span className="text-[24px] text-secondary font-[400] ml-1">/ 100</span>
                  </div>

                  {/* Status Badge */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-4"
                  >
                    <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-semibold ${statusConfig[result.status].className}`}>
                      {statusConfig[result.status].icon}
                      {statusConfig[result.status].label}
                    </span>
                  </motion.div>
                </div>

                {/* WHY Panel */}
                <div className="rounded-2xl border border-border bg-white p-6">
                  <div className="text-[11px] uppercase tracking-[0.15em] font-semibold text-secondary mb-4">
                    Why this score
                  </div>
                  <div className="space-y-2.5">
                    {result.reasons.map((reason, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + i * 0.12 }}
                        className="flex items-start justify-between gap-4 py-2"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                            reason.type === 'positive' ? 'bg-surface text-primary border border-border-light' :
                            reason.type === 'negative' ? 'bg-surface text-secondary border border-border-light' :
                            'bg-surface text-secondary border border-border-light'
                          }`}>
                            {reason.type === 'positive' ? <CheckCircle2 size={11} /> :
                             reason.type === 'negative' ? <Minus size={11} /> :
                             <Info size={11} />}
                          </div>
                          <span className="text-[13px] text-primary leading-snug">{reason.text}</span>
                        </div>
                        <span className={`text-[13px] font-[600] shrink-0 ${
                          reason.type === 'positive' ? 'text-primary' :
                          reason.type === 'negative' ? 'text-secondary' :
                          'text-secondary'
                        }`}>
                          {reason.value}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* HOW Panel — Formula Breakdown */}
                <div className="rounded-2xl border border-border bg-white p-6">
                  <div className="text-[11px] uppercase tracking-[0.15em] font-semibold text-secondary mb-4">
                    How it was calculated
                  </div>
                  <div className="space-y-2 font-mono text-[13px]">
                    {result.breakdown.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 + i * 0.15 }}
                        className="flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-secondary w-4 text-center">
                            {item.value >= 0 ? '+' : '−'}
                          </span>
                          <span className="text-primary">{item.label}</span>
                          <span className="text-[11px] text-secondary hidden sm:inline">({item.description})</span>
                        </div>
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 1.0 + i * 0.15 }}
                          className="font-semibold text-primary"
                        >
                          {item.value >= 0 ? '+' : ''}{item.value}
                        </motion.span>
                      </motion.div>
                    ))}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.4 }}
                    >
                      <div className="h-px bg-border my-2" />
                      <div className="flex items-center justify-between">
                        <span className="text-primary font-bold">Final Score</span>
                        <span className="px-3 py-1 bg-primary text-white rounded-lg font-[700]">
                          {result.score}
                        </span>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* ════ BOTTOM: LOGIC BREAKDOWN ════ */}
      <AnimatePresence>
        {showResult && result && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <div className="rounded-2xl border border-border bg-white overflow-hidden">
              <button
                onClick={() => setShowLogicPanel(!showLogicPanel)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-surface/50 transition-colors"
              >
                <span className="text-[13px] font-semibold text-primary">View Detailed Evaluation</span>
                <motion.div
                  animate={{ rotate: showLogicPanel ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown size={16} className="text-secondary" />
                </motion.div>
              </button>

              <AnimatePresence>
                {showLogicPanel && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 border-t border-border-light pt-5">
                      {/* Matched Symptoms */}
                      <div>
                        <div className="text-[11px] uppercase tracking-wider font-semibold text-secondary mb-3">
                          Matched Symptoms
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {result.matchedSymptoms.map(s => (
                            <span
                              key={s}
                              className="px-2.5 py-1 rounded-md bg-surface border border-border-light text-[11px] font-medium text-primary capitalize"
                            >
                              {s}
                            </span>
                          ))}
                          {result.matchedSymptoms.length === 0 && (
                            <span className="text-[12px] text-secondary italic">None matched</span>
                          )}
                        </div>
                      </div>

                      {/* Missing Critical Symptoms */}
                      <div>
                        <div className="text-[11px] uppercase tracking-wider font-semibold text-secondary mb-3">
                          Missing (Critical)
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {result.missingSymptoms.map(s => (
                            <span
                              key={s}
                              className="px-2.5 py-1 rounded-md bg-surface border border-border-light text-[11px] font-medium text-secondary/60 capitalize"
                            >
                              {s}
                            </span>
                          ))}
                          {result.missingSymptoms.length === 0 && (
                            <span className="text-[12px] text-secondary italic">None missing</span>
                          )}
                        </div>
                      </div>

                      {/* Confidence */}
                      <div>
                        <div className="text-[11px] uppercase tracking-wider font-semibold text-secondary mb-3">
                          Symptom Confidence
                        </div>
                        <div className="space-y-2">
                          <div className="text-[24px] font-[700] text-primary">{result.confidence}%</div>
                          <div className="w-full h-2 bg-surface rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${result.confidence}%` }}
                              transition={{ delay: 0.5, duration: 0.8 }}
                              className="h-full bg-primary rounded-full"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Suggested Diagnosis */}
                      <div>
                        <div className="text-[11px] uppercase tracking-wider font-semibold text-secondary mb-3">
                          Suggested Diagnosis
                        </div>
                        <div className="px-4 py-3 bg-surface rounded-xl border border-border-light">
                          <div className="text-[14px] font-[600] text-primary">{result.suggestedDiagnosis}</div>
                          <div className="text-[11px] text-secondary mt-0.5">
                            Based on symptom analysis
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════ RULES EDITOR MODAL ════ */}
      <AnimatePresence>
        {showRulesEditor && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRulesEditor(false)}
              className="absolute inset-0 bg-primary/20 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative bg-white w-full max-w-md rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.12)] border border-border overflow-hidden"
            >
              <div className="p-6 border-b border-border-light">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[18px] font-[700] text-primary">Edit Scoring Rules</h3>
                    <p className="text-[12px] text-secondary mt-0.5">Changes recalculate the score instantly</p>
                  </div>
                  <button
                    onClick={() => setShowRulesEditor(false)}
                    className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-secondary hover:text-primary hover:bg-surface transition-all"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {Object.entries(editRules).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <label className="text-[13px] font-medium text-primary capitalize block">
                        {key.replace(/_/g, ' ')}
                      </label>
                      <span className="text-[11px] text-secondary">
                        {key === 'symptom_match' ? 'Points per matched symptom' :
                         key === 'correct_diagnosis' ? 'Bonus for exact diagnosis' :
                         key === 'partial_match' ? 'Bonus for partial match' :
                         'Penalty per missed critical symptom'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditRules(prev => ({ ...prev, [key]: prev[key as keyof typeof prev] - 5 }))}
                        className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-secondary hover:text-primary hover:bg-surface transition-all"
                      >
                        <Minus size={12} />
                      </button>
                      <input
                        type="number"
                        value={value}
                        onChange={(e) => setEditRules(prev => ({ ...prev, [key]: parseInt(e.target.value) || 0 }))}
                        className="w-16 text-center text-[15px] font-[700] text-primary bg-surface border border-border-light rounded-lg py-2 focus:outline-none focus:border-primary transition-colors"
                      />
                      <button
                        onClick={() => setEditRules(prev => ({ ...prev, [key]: prev[key as keyof typeof prev] + 5 }))}
                        className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-secondary hover:text-primary hover:bg-surface transition-all"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* JSON Preview */}
              <div className="px-6 pb-4">
                <div className="p-3 bg-surface rounded-xl font-mono text-[11px] text-secondary border border-border-light">
                  {JSON.stringify(editRules, null, 2)}
                </div>
              </div>

              <div className="p-6 border-t border-border-light flex items-center justify-between gap-3">
                <button
                  onClick={() => setShowRulesEditor(false)}
                  className="px-5 py-2.5 rounded-xl border border-border text-[13px] font-semibold text-secondary hover:text-primary hover:bg-surface transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={saveRules}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white text-[13px] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-all"
                >
                  Save & Recalculate
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
