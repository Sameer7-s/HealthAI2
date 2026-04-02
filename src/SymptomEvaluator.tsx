import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  Info,
  Brain,
  Stethoscope,
  RefreshCw,
  ClipboardList,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  SYMPTOM_OPTIONS,
  DIAGNOSIS_OPTIONS,
  DIAGNOSIS_ALIASES,
  evaluate,
  getRandomCase,
  resolveSymptom,
  resolveDiagnosis,
  normalizeText,
  type ScoringRules,
  type EvaluationResult,
  type CaseEntry,
} from './caseLibrary';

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
  const [diagnosisInput, setDiagnosisInput] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showLogicPanel, setShowLogicPanel] = useState(false);
  const [showRulesEditor, setShowRulesEditor] = useState(false);
  const [inputError, setInputError] = useState('');
  const [shakeInput, setShakeInput] = useState(false);

  // ── Case state ──
  const [currentCase, setCurrentCase] = useState<CaseEntry | null>(null);

  const [rules, setRules] = useState<ScoringRules>({
    symptom_match: 10,
    correct_diagnosis: 40,
    partial_match: 5,
    missing_penalty: -10,
  });
  const [editRules, setEditRules] = useState({ ...rules });

  // ── Symptom Autocomplete ──
  const [showSymptomSuggestions, setShowSymptomSuggestions] = useState(false);
  const [symptomHighlight, setSymptomHighlight] = useState(-1);
  const symptomInputRef = useRef<HTMLInputElement>(null);

  const filteredSymptomSuggestions = useMemo(() => {
    if (!symptomInput.trim()) return [];
    const query = normalizeText(symptomInput);
    const resolvedSymptoms = symptoms.map(resolveSymptom);
    return SYMPTOM_OPTIONS.filter(
      s => s.includes(query) && !resolvedSymptoms.includes(resolveSymptom(s))
    ).slice(0, 8);
  }, [symptomInput, symptoms]);

  // ── Diagnosis Autocomplete ──
  const [showDiagnosisSuggestions, setShowDiagnosisSuggestions] = useState(false);
  const [diagnosisHighlight, setDiagnosisHighlight] = useState(-1);
  const diagnosisInputRef = useRef<HTMLInputElement>(null);

  // Build full diagnosis options including aliases
  const allDiagnosisOptions = useMemo(() => {
    const opts = new Set<string>();
    DIAGNOSIS_OPTIONS.forEach(d => opts.add(d));
    Object.keys(DIAGNOSIS_ALIASES).forEach(a => opts.add(a));
    return Array.from(opts).sort();
  }, []);

  const filteredDiagnosisSuggestions = useMemo(() => {
    if (!diagnosisInput.trim()) return [];
    const query = normalizeText(diagnosisInput);
    return allDiagnosisOptions.filter(
      d => d.includes(query)
    ).slice(0, 8);
  }, [diagnosisInput, allDiagnosisOptions]);

  // ── Score count-up ──
  const displayScore = useScoreCountUp(result?.score ?? 0, showResult);

  // ── Load New Case ──
  const loadNewCase = () => {
    const c = getRandomCase();
    setCurrentCase(c);
    // Show a subset of symptoms (simulate patient presenting some but not all)
    const shuffled = [...c.symptoms].sort(() => Math.random() - 0.5);
    const count = Math.max(3, Math.floor(shuffled.length * 0.7));
    setSymptoms(shuffled.slice(0, count).map(s => s.toLowerCase().trim()));
    setDiagnosis('');
    setDiagnosisInput('');
    setResult(null);
    setShowResult(false);
    setInputError('');
  };

  // ── Add symptom ──
  const addSymptom = (symptom: string) => {
    const resolved = resolveSymptom(symptom);
    const existing = symptoms.map(resolveSymptom);
    if (resolved && !existing.includes(resolved)) {
      setSymptoms(prev => [...prev, resolved]);
    }
    setSymptomInput('');
    setShowSymptomSuggestions(false);
    setSymptomHighlight(-1);
    symptomInputRef.current?.focus();
  };

  const removeSymptom = (symptom: string) => {
    setSymptoms(prev => prev.filter(s => s !== symptom));
  };

  // ── Select diagnosis ──
  const selectDiagnosis = (value: string) => {
    const resolved = resolveDiagnosis(value);
    setDiagnosis(resolved);
    setDiagnosisInput(resolved);
    setShowDiagnosisSuggestions(false);
    setDiagnosisHighlight(-1);
    setInputError('');
  };

  // ── Handle symptom key events ──
  const handleSymptomKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSymptomHighlight(prev => Math.min(prev + 1, filteredSymptomSuggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSymptomHighlight(prev => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter' && symptomInput.trim()) {
      e.preventDefault();
      if (symptomHighlight >= 0 && symptomHighlight < filteredSymptomSuggestions.length) {
        addSymptom(filteredSymptomSuggestions[symptomHighlight]);
      } else if (filteredSymptomSuggestions.length > 0) {
        addSymptom(filteredSymptomSuggestions[0]);
      } else {
        addSymptom(symptomInput);
      }
    } else if (e.key === 'Backspace' && !symptomInput && symptoms.length > 0) {
      removeSymptom(symptoms[symptoms.length - 1]);
    }
  };

  // ── Handle diagnosis key events ──
  const handleDiagnosisKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setDiagnosisHighlight(prev => Math.min(prev + 1, filteredDiagnosisSuggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setDiagnosisHighlight(prev => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter' && diagnosisInput.trim()) {
      e.preventDefault();
      if (diagnosisHighlight >= 0 && diagnosisHighlight < filteredDiagnosisSuggestions.length) {
        selectDiagnosis(filteredDiagnosisSuggestions[diagnosisHighlight]);
      } else if (filteredDiagnosisSuggestions.length > 0) {
        selectDiagnosis(filteredDiagnosisSuggestions[0]);
      } else {
        selectDiagnosis(diagnosisInput);
      }
    }
  };

  // ── Evaluate locally ──
  const handleEvaluate = () => {
    if (symptoms.length === 0) {
      setInputError('Please enter at least one symptom');
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 500);
      return;
    }
    const diagToUse = diagnosis || diagnosisInput;
    if (!diagToUse.trim()) {
      setInputError('Please enter a diagnosis');
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 500);
      return;
    }

    setInputError('');
    setIsEvaluating(true);
    setShowResult(false);

    // Simulate brief processing time for UX
    setTimeout(() => {
      const evaluation = evaluate(symptoms, diagToUse, rules);
      setResult(evaluation);
      setShowResult(true);
      setIsEvaluating(false);
    }, 600);
  };

  // ── Re-evaluate on rules change ──
  const saveRules = () => {
    setRules({ ...editRules });
    setShowRulesEditor(false);
    const diagToUse = diagnosis || diagnosisInput;
    if (symptoms.length > 0 && diagToUse.trim()) {
      const evaluation = evaluate(symptoms, diagToUse, editRules);
      setResult(evaluation);
      setShowResult(true);
    }
  };

  // ── Status badge config ──
  const statusConfig = {
    accurate: { label: 'Accurate', icon: <CheckCircle2 size={14} />, className: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
    partial: { label: 'Partial Match', icon: <AlertTriangle size={14} />, className: 'bg-amber-50 text-amber-700 border border-amber-200' },
    incorrect: { label: 'Incorrect', icon: <XCircle size={14} />, className: 'bg-red-50 text-red-600 border border-red-200' },
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[18px] font-[700] text-primary tracking-tight">Symptom-Based Evaluation</h3>
          <p className="text-[12px] text-secondary mt-0.5">Enter symptoms and diagnosis — receive a transparent score from the AI engine</p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={loadNewCase}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white text-[12px] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-all duration-200"
          >
            <RefreshCw size={13} />
            New Case
          </motion.button>
          <button
            onClick={() => { setEditRules({ ...rules }); setShowRulesEditor(true); }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border text-[12px] font-semibold text-secondary hover:text-primary hover:bg-surface transition-all duration-200"
          >
            <Sliders size={13} />
            Edit Scoring Rules
          </button>
        </div>
      </div>

      {/* ── Active Case Banner ── */}
      <AnimatePresence>
        {currentCase && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-primary/20 bg-primary/[0.03] p-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <ClipboardList size={15} className="text-primary" />
              <span className="text-[12px] font-bold tracking-[0.1em] uppercase text-primary">Active Case — Patient Symptoms</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentCase.symptoms.map((s, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-lg bg-white border border-border-light text-[12px] font-medium text-primary capitalize shadow-sm"
                >
                  {s}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-secondary mt-3">
              Review the symptoms above and enter your diagnosis below.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border-light text-[12px] font-medium text-primary capitalize"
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
              <div className="flex items-center gap-2">
                <Search size={14} className="text-secondary/40 shrink-0" />
                <input
                  ref={symptomInputRef}
                  type="text"
                  value={symptomInput}
                  onChange={(e) => {
                    setSymptomInput(e.target.value);
                    setShowSymptomSuggestions(e.target.value.length > 0);
                    setSymptomHighlight(-1);
                    setInputError('');
                  }}
                  onKeyDown={handleSymptomKeyDown}
                  onFocus={() => symptomInput && setShowSymptomSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSymptomSuggestions(false), 200)}
                  placeholder="Type symptoms like fever, cough, nausea"
                  className="w-full px-3 py-3 rounded-xl bg-surface border border-border-light text-[13px] font-medium text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary/30 focus:ring-1 focus:ring-primary/10 transition-all"
                  disabled={isEvaluating}
                />
              </div>

              {/* Suggestions dropdown */}
              <AnimatePresence>
                {showSymptomSuggestions && filteredSymptomSuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 right-0 mt-1 bg-white border border-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.08)] overflow-hidden z-20"
                  >
                    {filteredSymptomSuggestions.map((s, i) => (
                      <button
                        key={s}
                        onMouseDown={() => addSymptom(s)}
                        className={`w-full text-left px-4 py-2.5 text-[13px] text-primary transition-colors capitalize flex items-center gap-2 ${
                          i === symptomHighlight ? 'bg-primary/5 font-medium' : 'hover:bg-surface'
                        }`}
                      >
                        <Plus size={12} className="text-secondary/40" />
                        {s}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <p className="text-[11px] text-secondary/60 mt-2">
              {symptoms.length} symptom{symptoms.length !== 1 ? 's' : ''} selected · Press Enter to add · Backspace to remove last
            </p>
          </div>

          {/* Diagnosis Input */}
          <div className="rounded-2xl border border-border bg-white p-6">
            <label className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-secondary mb-3">
              Diagnosis
            </label>
            <div className="relative">
              <div className="flex items-center gap-2">
                <Stethoscope size={14} className="text-secondary/40 shrink-0" />
                <input
                  ref={diagnosisInputRef}
                  type="text"
                  value={diagnosisInput}
                  onChange={(e) => {
                    setDiagnosisInput(e.target.value);
                    setDiagnosis('');
                    setShowDiagnosisSuggestions(e.target.value.length > 0);
                    setDiagnosisHighlight(-1);
                    setInputError('');
                  }}
                  onKeyDown={handleDiagnosisKeyDown}
                  onFocus={() => diagnosisInput && setShowDiagnosisSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowDiagnosisSuggestions(false), 200)}
                  placeholder="Type diagnosis like migraine, flu, covid"
                  className="w-full px-3 py-3 rounded-xl bg-surface border border-border-light text-[13px] font-medium text-primary placeholder:text-secondary/50 focus:outline-none focus:border-primary/30 focus:ring-1 focus:ring-primary/10 transition-all"
                  disabled={isEvaluating}
                />
              </div>

              {/* Diagnosis suggestions dropdown */}
              <AnimatePresence>
                {showDiagnosisSuggestions && filteredDiagnosisSuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 right-0 mt-1 bg-white border border-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.08)] overflow-hidden z-20"
                  >
                    {filteredDiagnosisSuggestions.map((d, i) => {
                      const resolved = resolveDiagnosis(d);
                      const isAlias = resolved !== d;
                      return (
                        <button
                          key={d}
                          onMouseDown={() => selectDiagnosis(d)}
                          className={`w-full text-left px-4 py-2.5 text-[13px] transition-colors capitalize flex items-center justify-between ${
                            i === diagnosisHighlight ? 'bg-primary/5 font-medium text-primary' : 'text-primary hover:bg-surface'
                          }`}
                        >
                          <span>{d}</span>
                          {isAlias && (
                            <span className="text-[10px] text-secondary/60 font-normal">
                              → {resolved}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {diagnosis && diagnosis !== diagnosisInput && (
              <p className="text-[11px] text-primary/60 mt-2 flex items-center gap-1">
                <CheckCircle2 size={10} />
                Resolved to: <span className="font-semibold capitalize">{diagnosis}</span>
              </p>
            )}
          </div>

          {/* Error message */}
          <AnimatePresence>
            {inputError && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-[12px] text-red-500 px-1"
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
                  {currentCase
                    ? 'Review the patient symptoms and enter your diagnosis, then click evaluate.'
                    : 'Click "New Case" to load a patient, or enter symptoms manually and evaluate.'}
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
                            reason.type === 'positive' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                            reason.type === 'negative' ? 'bg-red-50 text-red-500 border border-red-200' :
                            'bg-surface text-secondary border border-border-light'
                          }`}>
                            {reason.type === 'positive' ? <CheckCircle2 size={11} /> :
                             reason.type === 'negative' ? <Minus size={11} /> :
                             <Info size={11} />}
                          </div>
                          <span className="text-[13px] text-primary leading-snug">{reason.text}</span>
                        </div>
                        <span className={`text-[13px] font-[600] shrink-0 ${
                          reason.type === 'positive' ? 'text-emerald-600' :
                          reason.type === 'negative' ? 'text-red-500' :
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
                          <span className={`w-4 text-center ${item.value >= 0 ? 'text-emerald-500' : 'text-red-400'}`}>
                            {item.value >= 0 ? '+' : '−'}
                          </span>
                          <span className="text-primary">{item.label}</span>
                          <span className="text-[11px] text-secondary hidden sm:inline">({item.description})</span>
                        </div>
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 1.0 + i * 0.15 }}
                          className={`font-semibold ${item.value >= 0 ? 'text-emerald-600' : 'text-red-500'}`}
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
                        <span className="text-primary font-bold">Final Score (capped 0–100)</span>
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
                              className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-medium text-emerald-700 capitalize"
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
                              className="px-2.5 py-1 rounded-md bg-red-50 border border-red-200 text-[11px] font-medium text-red-500 capitalize"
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
                              className={`h-full rounded-full ${
                                result.confidence >= 70 ? 'bg-emerald-500' :
                                result.confidence >= 40 ? 'bg-amber-500' :
                                'bg-red-400'
                              }`}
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
                          <div className="text-[14px] font-[600] text-primary capitalize">{result.suggestedDiagnosis}</div>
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
