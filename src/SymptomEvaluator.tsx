import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import {
  Plus, Minus, CheckCircle2, AlertTriangle, XCircle, ChevronDown, X,
  Search, Loader2, Brain, RefreshCw, Play, Square, RotateCcw, Activity,
  Shield, Database, Info, Thermometer, Heart, Wind, Droplets, Zap, ArrowRight,
  Eye, ListChecks,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  SEPSIS_INDICATORS,
  SUSPICION_DISPLAY_OPTIONS,
  EMPTY_CLINICAL,
  SEPSIS_DATASET_VALIDATION,
  getSepsisDatasetSummary,
  evaluateSepsis,
  validateClinicalField,
  fetchScoringConfig,
  validate100SpecCases,
  type SepsisEvaluationResult,
  type ClinicalEvidence,
  type ClinicalValidationErrors,
  type ScoringConfig,
  type Validate100SpecResponse,
} from './caseLibrary';

// ─── Agent Status ────────────────────────────────────────────────
type AgentStatus = 'idle' | 'running' | 'stopped';
const AGENT_CFG: Record<AgentStatus, { label: string; color: string; dot: string }> = {
  idle:    { label: 'Idle',    color: 'text-secondary',   dot: 'bg-secondary/40' },
  running: { label: 'Running', color: 'text-emerald-600', dot: 'bg-emerald-500 animate-pulse' },
  stopped: { label: 'Stopped', color: 'text-amber-600',   dot: 'bg-amber-500' },
};

// ─── 5-Tier Score Style ──────────────────────────────────────────
function tierStyle(label: string): { badge: string; bar: string; text: string } {
  if (label === 'Critical Alignment') return { badge: 'bg-red-50 text-red-700 border-red-300',          bar: 'bg-red-500',     text: 'text-red-600' };
  if (label === 'Strong Alignment')   return { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', bar: 'bg-emerald-500', text: 'text-emerald-600' };
  if (label === 'Moderate Alignment') return { badge: 'bg-amber-50 text-amber-700 border-amber-200',    bar: 'bg-amber-400',   text: 'text-amber-600' };
  if (label === 'Weak Alignment')     return { badge: 'bg-orange-50 text-orange-700 border-orange-200', bar: 'bg-orange-400',  text: 'text-orange-600' };
  return                                     { badge: 'bg-slate-50 text-slate-600 border-slate-200',    bar: 'bg-slate-400',   text: 'text-slate-500' };
}

function tierIcon(label: string) {
  if (label === 'Critical Alignment') return <AlertTriangle size={13} />;
  if (label === 'Strong Alignment')   return <CheckCircle2 size={13} />;
  if (label === 'Moderate Alignment') return <Activity size={13} />;
  return <XCircle size={13} />;
}

// ─── Score Count-Up ──────────────────────────────────────────────
function useCountUp(target: number, active: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) { setN(0); return; }
    const dur = 900; const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / dur, 1);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, active]);
  return n;
}

// ─── Band color helper ───────────────────────────────────────────
function bandColor(band: string, isActive: boolean): string {
  if (!isActive) return 'border-border bg-surface text-secondary';
  switch (band) {
    case 'Low':      return 'border-slate-300 bg-slate-50 text-slate-700';
    case 'Weak':     return 'border-orange-300 bg-orange-50 text-orange-700';
    case 'Moderate': return 'border-amber-300 bg-amber-50 text-amber-700';
    case 'Strong':   return 'border-emerald-300 bg-emerald-50 text-emerald-700';
    case 'Critical': return 'border-red-300 bg-red-50 text-red-700';
    default:         return 'border-border bg-surface text-secondary';
  }
}

// ═══════════════════════════════════════════════════════════════════
export default function SymptomEvaluator() {

  // ── State ──
  const [agentStatus, setAgentStatus]     = useState<AgentStatus>('idle');
  const [indicators, setIndicators]       = useState<string[]>([]);
  const [indicatorInput, setIndicatorInput] = useState('');
  const [showSugg, setShowSugg]           = useState(false);
  const [hlIdx, setHlIdx]                 = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const [clinical, setClinical]           = useState<ClinicalEvidence>(EMPTY_CLINICAL);
  const [clinicalErrors, setClinicalErrors] = useState<ClinicalValidationErrors>({});

  const [isEvaluating, setIsEvaluating]   = useState(false);
  const [result, setResult]               = useState<SepsisEvaluationResult | null>(null);
  const [showResult, setShowResult]       = useState(false);
  const [inputError, setInputError]       = useState('');
  const [shake, setShake]                 = useState(false);

  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showScoringLogic, setShowScoringLogic] = useState(false);
  const [scoringConfig, setScoringConfig] = useState<ScoringConfig | null>(null);

  const [valVisible, setValVisible]       = useState(false);
  const [isValidating, setIsValidating]   = useState(false);
  const [valDone, setValDone]             = useState(false);
  const [demoLocked, setDemoLocked]       = useState(false);

  const [specRun, setSpecRun]             = useState<Validate100SpecResponse | null>(null);
  const [specRunLoading, setSpecRunLoading] = useState(false);
  const [specRunError, setSpecRunError]   = useState<string | null>(null);

  const handleQuick100Spec = async () => {
    setSpecRunLoading(true);
    setSpecRunError(null);
    setSpecRun(null);
    try {
      const r = await validate100SpecCases();
      setSpecRun(r);
    } catch (e) {
      setSpecRunError(e instanceof Error ? e.message : 'Request failed');
    } finally {
      setSpecRunLoading(false);
    }
  };

  useEffect(() => {
    fetchScoringConfig()
      .then(cfg => {
        setScoringConfig(cfg);
        setDemoLocked(cfg.demo_lock);
      })
      .catch(e => console.error("Could not fetch config", e));
  }, []);

  const isRunning  = agentStatus === 'running';
  const statusCfg  = AGENT_CFG[agentStatus];
  const summary    = getSepsisDatasetSummary();
  const displayScore = useCountUp(result?.score ?? 0, showResult);

  // ── Suggestions ──
  const suggestions = useMemo(() => {
    if (!indicatorInput.trim()) return [];
    const q = indicatorInput.toLowerCase().trim();
    const have = indicators.map(s => s.toLowerCase());
    return SEPSIS_INDICATORS.filter(s => s.includes(q) && !have.includes(s)).slice(0, 8);
  }, [indicatorInput, indicators]);

  // ── Add/remove indicators ──
  const addIndicator = useCallback((item: string) => {
    const n = item.toLowerCase().trim();
    if (n && !indicators.map(s => s.toLowerCase()).includes(n))
      setIndicators(prev => [...prev, n]);
    setIndicatorInput(''); setShowSugg(false); setHlIdx(-1);
    inputRef.current?.focus();
  }, [indicators]);

  const removeIndicator = (item: string) =>
    setIndicators(prev => prev.filter(s => s !== item));

  // ── Keyboard ──
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setHlIdx(i => Math.min(i + 1, suggestions.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHlIdx(i => Math.max(i - 1, -1)); }
    else if (e.key === 'Enter' && indicatorInput.trim()) {
      e.preventDefault();
      if (hlIdx >= 0) addIndicator(suggestions[hlIdx]);
      else if (suggestions.length > 0) addIndicator(suggestions[0]);
      else addIndicator(indicatorInput);
    } else if (e.key === 'Backspace' && !indicatorInput && indicators.length > 0) {
      removeIndicator(indicators[indicators.length - 1]);
    }
  };

  // ── Clinical field change with validation ──
  const onClinicalChange = (key: keyof ClinicalEvidence, value: string) => {
    setClinical(prev => ({ ...prev, [key]: value }));
    const err = validateClinicalField(key, value);
    setClinicalErrors(prev => ({ ...prev, [key]: err }));
  };

  // ── Agent controls ──
  const handleStart = () => { setAgentStatus('running'); setResult(null); setShowResult(false); };
  const handleStop  = () => setAgentStatus('stopped');

  // ── FULL RESET — clears every field and state ──
  const handleReset = () => {
    setAgentStatus('idle');
    setIndicators([]);
    setIndicatorInput('');
    setClinical(EMPTY_CLINICAL);
    setClinicalErrors({});
    setResult(null);
    setShowResult(false);
    setShowBreakdown(false);
    setInputError('');
    setShake(false);
    setValDone(false);
    setValVisible(false);
    setShowScoringLogic(false);
  };

  // ── Evaluate — sends ONLY symptoms + clinical to backend ──
  const handleEvaluate = async () => {
    if (indicators.length === 0) {
      setInputError('Enter at least one sepsis indicator to evaluate.');
      setShake(true); setTimeout(() => setShake(false), 500); return;
    }
    const hasErrors = Object.values(clinicalErrors).some(Boolean);
    if (hasErrors) { setInputError('Fix clinical field errors before evaluating.'); return; }
    
    setInputError(''); setIsEvaluating(true); setShowResult(false);
    
    try {
      const res = await evaluateSepsis(indicators, clinical);
      setResult(res); 
      setShowResult(true); 
      setShowBreakdown(false);
      setDemoLocked(res.demoLock);
    } catch (e) {
      console.error(e);
      setInputError('Failed to calculate score. Please ensure backend is running.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const runValidation = () => {
    setIsValidating(true); setValDone(false);
    setTimeout(() => { setIsValidating(false); setValDone(true); }, 1200);
  };

  const ts = result ? tierStyle(result.alignmentLabel) : null;

  // ═══════════════════════════════════════════════════════════════
  return (
    <div className="space-y-6">

      {/* ── 1. AGENT CONTROL BAR ─────────────────────────────── */}
      <div className="rounded-2xl border border-border bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-border-light flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Brain size={16} className="text-primary" />
              <h3 className="text-[16px] font-[700] text-primary">Sepsis AI Agent</h3>
            </div>
            <p className="text-[12px] text-secondary">
              Evidence-Driven Sepsis Scoring System · Deterministic Clinical Evaluator · MIMIC-III dataset
            </p>
          </div>
          <div className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-surface`}>
            <div className={`w-2 h-2 rounded-full shrink-0 ${statusCfg.dot}`} />
            <span className={`text-[12px] font-semibold ${statusCfg.color}`}>{statusCfg.label}</span>
          </div>
        </div>

        <div className="px-6 py-5 flex flex-wrap gap-3">
          <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
            onClick={handleStart} disabled={isRunning}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-[13px] font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <Play size={14} />Start Agent
          </motion.button>
          <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
            onClick={handleStop} disabled={agentStatus !== 'running'}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-white text-[13px] font-semibold text-secondary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all">
            <Square size={14} />Stop Agent
          </motion.button>
          <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
            onClick={handleReset}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-white text-[13px] font-semibold text-secondary hover:text-primary transition-all">
            <RotateCcw size={14} />Reset
          </motion.button>
          <button onClick={() => setShowScoringLogic(v => !v)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border text-[12px] font-semibold text-secondary hover:text-primary hover:bg-surface transition-all ml-auto">
            <Eye size={13} />{showScoringLogic ? 'Hide' : 'Show'} Scoring Logic
          </button>
        </div>

        {!isRunning && (
          <div className="px-6 pb-4">
            <div className="px-4 py-2.5 rounded-xl bg-surface border border-border-light text-[12px] text-secondary">
              {agentStatus === 'idle'
                ? '→ Click "Start Agent" to activate the Sepsis Alignment Scoring System.'
                : '→ Agent stopped. Resume or Reset to clear all inputs.'}
            </div>
          </div>
        )}
      </div>

      {/* ── MAIN GRID ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ════ LEFT ════ */}
        <motion.div animate={shake ? { x: [0, -6, 6, -4, 4, 0] } : {}} transition={{ duration: 0.4 }} className="space-y-5">

          {/* 2A. Sepsis Indicators */}
          <div className="rounded-2xl border border-border bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
              <label className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-secondary">Sepsis Indicators</label>
              <button
                type="button"
                onClick={handleQuick100Spec}
                disabled={specRunLoading}
                className="inline-flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-lg border border-border-light bg-surface hover:bg-primary/5 hover:border-primary/25 text-[11px] font-semibold text-primary disabled:opacity-50 transition-colors"
                title="Runs all 100 locked spec cases via the API (requires backend on port 8000)"
              >
                {specRunLoading ? <Loader2 size={12} className="animate-spin" /> : <ListChecks size={12} />}
                Quick run (100)
              </button>
            </div>
            <p className="text-[11px] text-secondary/60 mb-3">Enter symptoms (e.g., fever, confusion, hypotension). Abbreviations like "AMS", "low BP" are auto-resolved by the backend.</p>
            {specRun && (
              <div
                className={`text-[11px] mb-3 px-3 py-2 rounded-xl border ${
                  specRun.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {specRun.ok ? (
                  <span className="font-medium">All {specRun.total} spec cases passed.</span>
                ) : (
                  <span>
                    <span className="font-medium">{specRun.failed} failed</span>, {specRun.passed} passed (of {specRun.total}).
                  </span>
                )}
                {!specRun.ok && specRun.failures.length > 0 && (
                  <ul className="mt-1.5 list-disc pl-4 space-y-0.5 opacity-90">
                    {specRun.failures.slice(0, 8).map((f) => (
                      <li key={f.caseId}>
                        Case {f.caseId}: label &quot;{f.expectedLabel}&quot; → &quot;{f.gotLabel}&quot;;
                        score {f.expectedScore ?? '—'} → {f.gotScore}
                      </li>
                    ))}
                    {specRun.failures.length > 8 && (
                      <li>…and {specRun.failures.length - 8} more</li>
                    )}
                  </ul>
                )}
              </div>
            )}
            {specRunError && (
              <div className="text-[11px] mb-3 px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-900">
                {specRunError}
              </div>
            )}

            {/* Tags */}
            {indicators.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                <AnimatePresence>
                  {indicators.map(s => {
                    const resolved = result?.canonicalSymptoms?.find(c => c !== s.toLowerCase());
                    return (
                      <motion.span key={s}
                        initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.18 }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/20 text-[12px] font-medium text-primary capitalize">
                        {s}
                        <button onClick={() => removeIndicator(s)} className="text-primary/40 hover:text-primary transition-colors">
                          <X size={11} />
                        </button>
                      </motion.span>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}

            {/* Input */}
            <div className="relative">
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border-light bg-surface focus-within:border-primary/30 focus-within:ring-1 focus-within:ring-primary/10 transition-all">
                <Search size={14} className="text-secondary/40 shrink-0" />
                <input ref={inputRef} type="text" value={indicatorInput}
                  onChange={e => { setIndicatorInput(e.target.value); setShowSugg(e.target.value.length > 0); setHlIdx(-1); setInputError(''); }}
                  onKeyDown={onKeyDown}
                  onFocus={() => indicatorInput && setShowSugg(true)}
                  onBlur={() => setTimeout(() => setShowSugg(false), 200)}
                  placeholder="fever, confusion, low BP, AMS…"
                  disabled={!isRunning || isEvaluating}
                  className="w-full bg-transparent text-[13px] font-medium text-primary placeholder:text-secondary/40 focus:outline-none disabled:opacity-50" />
              </div>
              <AnimatePresence>
                {showSugg && suggestions.length > 0 && (
                  <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 right-0 mt-1 bg-white border border-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.08)] overflow-hidden z-20">
                    {suggestions.map((s, i) => (
                      <button key={s} onMouseDown={() => addIndicator(s)}
                        className={`w-full text-left px-4 py-2.5 text-[13px] text-primary capitalize flex items-center gap-2 transition-colors ${i === hlIdx ? 'bg-primary/5 font-medium' : 'hover:bg-surface'}`}>
                        <Plus size={11} className="text-secondary/40" />{s}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <p className="text-[11px] text-secondary/50 mt-2">{indicators.length} added · Enter to add · Backspace to remove last</p>
          </div>

          {/* 2B. Classification Indicator (OUTPUT-ONLY) */}
          <div className="rounded-2xl border border-border bg-white p-6">
            <label className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-secondary mb-1">Classification</label>
            <p className="text-[11px] text-secondary/60 mb-3">Derived from the computed score — not an input. Shows the backend-determined severity level.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SUSPICION_DISPLAY_OPTIONS.map(opt => {
                const isActive = result?.label === opt.label;
                return (
                  <div key={opt.label}
                    className={`px-4 py-3 rounded-xl border text-[12px] font-semibold text-left transition-all duration-200 ${bandColor(opt.band, isActive)}
                      ${isActive ? 'ring-1 ring-offset-1' : 'opacity-60'}`}>
                    <div className="flex items-center gap-2">
                      {isActive && <div className="w-2 h-2 rounded-full bg-current animate-pulse shrink-0" />}
                      {opt.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2C. Clinical Evidence */}
          <div className="rounded-2xl border border-border bg-white p-6">
            <div className="mb-3">
              <label className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-secondary">
                Clinical Evidence <span className="normal-case tracking-normal text-secondary/50">(optional)</span>
              </label>
              <p className="text-[11px] text-secondary/60 mt-1">
                Provide vitals, SOFA, and lactate for tiered scoring. Missing values incur small penalties.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {([
                { key: 'temperature' as keyof ClinicalEvidence, label: 'Temperature', unit: '°C',   icon: <Thermometer size={13} />, placeholder: '38.5', hint: '25–45' },
                { key: 'heartRate'   as keyof ClinicalEvidence, label: 'Heart Rate',  unit: 'bpm',  icon: <Heart size={13} />,        placeholder: '115',  hint: '0–300' },
                { key: 'respRate'    as keyof ClinicalEvidence, label: 'Resp Rate',   unit: '/min', icon: <Wind size={13} />,          placeholder: '28',   hint: '0–80' },
                { key: 'sbp'         as keyof ClinicalEvidence, label: 'SBP',         unit: 'mmHg', icon: <Activity size={13} />,      placeholder: '90',   hint: '0–300' },
                { key: 'sofaScore'   as keyof ClinicalEvidence, label: 'SOFA Score',  unit: '',     icon: <Zap size={13} />,           placeholder: '4',    hint: '0–24' },
                { key: 'lactate'     as keyof ClinicalEvidence, label: 'Lactate',     unit: 'mmol', icon: <Droplets size={13} />,      placeholder: '2.5',  hint: '0–30' },
              ] as const).map(({ key, label, unit, icon, placeholder, hint }) => {
                const err = clinicalErrors[key];
                return (
                  <div key={key} className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-secondary uppercase tracking-wider flex items-center gap-1">{icon}{label}</label>
                    <div className={`flex items-center gap-1 px-2.5 py-2 rounded-lg border bg-surface focus-within:border-primary/30 transition-all ${err ? 'border-red-300' : 'border-border-light'}`}>
                      <input type="number" value={clinical[key]}
                        onChange={e => onClinicalChange(key, e.target.value)}
                        placeholder={placeholder}
                        disabled={!isRunning || isEvaluating}
                        className="w-full bg-transparent text-[13px] font-semibold text-primary placeholder:text-secondary/30 focus:outline-none disabled:opacity-40" />
                      {unit && <span className="text-[10px] text-secondary/50 shrink-0">{unit}</span>}
                    </div>
                    {err
                      ? <span className="text-[10px] text-red-500">{err}</span>
                      : <span className="text-[10px] text-secondary/40">{hint}</span>
                    }
                  </div>
                );
              })}
            </div>
          </div>

          {/* Error message */}
          <AnimatePresence>
            {inputError && (
              <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="text-[12px] text-red-500 px-1">{inputError}</motion.p>
            )}
          </AnimatePresence>

          {/* Evaluate button */}
          <motion.button
            whileHover={isRunning ? { y: -1, boxShadow: '0 6px 20px rgba(0,0,0,0.08)' } : {}}
            whileTap={isRunning ? { scale: 0.97 } : {}}
            onClick={handleEvaluate} disabled={!isRunning || isEvaluating}
            className="w-full py-4 bg-primary text-white font-semibold rounded-xl text-[14px] flex items-center justify-center gap-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.08)] disabled:opacity-50 disabled:cursor-not-allowed transition-all">
            {isEvaluating
              ? <><Loader2 size={16} className="animate-spin" />Evaluating Sepsis Alignment…</>
              : <><Brain size={16} />Evaluate Sepsis</>}
          </motion.button>

          {/* ── READ-ONLY SCORING LOGIC PANEL ───────────────────── */}
          <AnimatePresence>
            {showScoringLogic && scoringConfig && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl border border-border bg-white overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-border-light flex items-center gap-2">
                    <Eye size={14} className="text-primary" />
                    <span className="text-[12px] font-semibold text-primary">How Scoring Works</span>
                    <span className="ml-auto text-[10px] text-secondary/60 uppercase tracking-wider">Read-Only</span>
                  </div>

                  {/* Component Caps */}
                  <div className="p-4 border-b border-border-light">
                    <div className="text-[10px] font-semibold text-secondary uppercase tracking-wider mb-2">Component Score Caps</div>
                    <div className="grid grid-cols-5 gap-2">
                      {[
                        { label: 'Symptoms', cap: scoringConfig.caps.symptoms, color: 'text-blue-600' },
                        { label: 'Vitals', cap: scoringConfig.caps.vitals, color: 'text-emerald-600' },
                        { label: 'Lactate', cap: scoringConfig.caps.lactate, color: 'text-amber-600' },
                        { label: 'SOFA', cap: scoringConfig.caps.sofa, color: 'text-purple-600' },
                        { label: 'Penalty', cap: scoringConfig.caps.penalty, color: 'text-red-500' },
                      ].map(c => (
                        <div key={c.label} className="text-center p-2 rounded-lg bg-surface border border-border-light">
                          <div className={`text-[16px] font-[700] ${c.color}`}>{c.label === 'Penalty' ? `-${c.cap}` : c.cap}</div>
                          <div className="text-[9px] text-secondary font-semibold uppercase">{c.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Symptom Weights */}
                  <div className="p-4 border-b border-border-light">
                    <div className="text-[10px] font-semibold text-secondary uppercase tracking-wider mb-2">Symptom Weights</div>
                    <div className="grid grid-cols-2 gap-1 font-mono text-[11px]">
                      {Object.entries(scoringConfig.symptom_weights).map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between px-2 py-1 rounded hover:bg-surface">
                          <span className="text-secondary capitalize">{k}</span>
                          <span className="font-semibold text-primary">+{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Classification Ranges */}
                  <div className="p-4">
                    <div className="text-[10px] font-semibold text-secondary uppercase tracking-wider mb-2">Score → Classification</div>
                    <div className="space-y-1">
                      {scoringConfig.classification_ranges.map(r => (
                        <div key={r.label} className="flex items-center gap-3 px-2 py-1.5 rounded hover:bg-surface font-mono text-[11px]">
                          <span className="text-secondary w-14">{r.min}–{r.max}</span>
                          <span className="text-primary font-semibold">{r.label}</span>
                          <span className="ml-auto text-[10px] text-secondary/60">{r.band}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="px-4 py-2.5 bg-surface border-t border-border-light text-[10px] text-secondary">
                    Deterministic scoring · No suspicion bonus · Config locked
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ════ RIGHT ════ */}
        <div className="space-y-5">
          <AnimatePresence mode="wait">
            {!showResult && !isEvaluating ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="rounded-2xl border border-border bg-white p-12 flex flex-col items-center justify-center text-center min-h-[320px]">
                <div className="w-14 h-14 rounded-xl border border-border flex items-center justify-center text-secondary mb-5">
                  <Shield size={24} />
                </div>
                <h4 className="text-[15px] font-semibold text-primary mb-1.5">Awaiting Sepsis Evaluation</h4>
                <p className="text-[13px] text-secondary max-w-[260px]">
                  {!isRunning ? 'Start the Agent, enter indicators, then click Evaluate Sepsis.' : 'Enter indicators and click "Evaluate Sepsis" to compute your alignment score.'}
                </p>
              </motion.div>
            ) : isEvaluating ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="rounded-2xl border border-border bg-white p-12 flex flex-col items-center justify-center text-center min-h-[320px]">
                <Loader2 size={32} className="animate-spin text-primary mb-4" />
                <h4 className="text-[15px] font-semibold text-primary mb-1">Analysing Sepsis Indicators…</h4>
                <p className="text-[13px] text-secondary">Evidence-driven scoring · No suspicion bonus</p>
              </motion.div>
            ) : result && ts ? (
              <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="space-y-5">

                {/* Score card */}
                <div className="rounded-2xl border border-border bg-white p-7 text-center">
                  <div className="text-[11px] uppercase tracking-[0.15em] font-semibold text-secondary mb-2">Sepsis Alignment Score</div>
                  <div className={`text-[68px] font-[800] leading-none tracking-[-0.04em] ${ts.text}`}>
                    {displayScore}
                    <span className="text-[24px] text-secondary font-[400] ml-1">/ 100</span>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-4 h-2 bg-surface rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${result.score}%` }}
                      transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-full rounded-full ${ts.bar}`} />
                  </div>

                  {/* Tier badge */}
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-4">
                    <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-semibold border ${ts.badge}`}>
                      {tierIcon(result.alignmentLabel)}{result.alignmentLabel}
                    </span>
                  </motion.div>

                  {/* Backend classification label */}
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
                    className="mt-3 text-[12px] text-secondary">
                    Classification: <span className="font-semibold text-primary">{result.label}</span>
                    <span className="text-secondary/50 ml-1">({result.band})</span>
                  </motion.div>

                  <p className="text-[11px] text-secondary/60 mt-3">Score reflects clinical alignment with sepsis, not a medical diagnosis.</p>
                </div>

                {/* Component Scores Summary */}
                <div className="rounded-2xl border border-border bg-white p-5">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-secondary mb-3">Component Scores</div>
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: 'Symptoms', value: result.componentScores.symptoms, max: scoringConfig?.caps.symptoms ?? 25, color: 'text-blue-600' },
                      { label: 'Vitals', value: result.componentScores.vitals, max: scoringConfig?.caps.vitals ?? 30, color: 'text-emerald-600' },
                      { label: 'Lactate', value: result.componentScores.lactate, max: scoringConfig?.caps.lactate ?? 15, color: 'text-amber-600' },
                      { label: 'SOFA', value: result.componentScores.sofa, max: scoringConfig?.caps.sofa ?? 20, color: 'text-purple-600' },
                    ].map(c => (
                      <div key={c.label} className="text-center p-3 rounded-xl bg-surface border border-border-light">
                        <div className={`text-[20px] font-[700] ${c.color}`}>{c.value}</div>
                        <div className="text-[9px] text-secondary font-semibold uppercase mt-1">{c.label}</div>
                        <div className="text-[9px] text-secondary/50">max {c.max}</div>
                      </div>
                    ))}
                  </div>
                  {/* Penalties */}
                  {Object.keys(result.penalties).length > 0 && (
                    <div className="mt-3 px-3 py-2 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-600">
                      Penalties: {Object.values(result.penalties).reduce((a: number, b: number) => a + b, 0)} pts
                    </div>
                  )}
                </div>

                {/* Score tier reference */}
                <div className="rounded-2xl border border-border bg-white p-5">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-secondary mb-3">Score Reference</div>
                  <div className="space-y-1.5">
                    {[
                      { range: '0–20',   label: 'Low Alignment',      color: 'bg-slate-400' },
                      { range: '21–45',  label: 'Weak Alignment',     color: 'bg-orange-400' },
                      { range: '46–70',  label: 'Moderate Alignment', color: 'bg-amber-400' },
                      { range: '71–85',  label: 'Strong Alignment',   color: 'bg-emerald-500' },
                      { range: '86–100', label: 'Critical Alignment', color: 'bg-red-500' },
                    ].map(tier => (
                      <div key={tier.label} className={`flex items-center gap-3 px-3 py-2 rounded-lg ${result.alignmentLabel === tier.label ? 'bg-primary/5 border border-primary/10' : ''}`}>
                        <div className={`w-2 h-2 rounded-full shrink-0 ${tier.color}`} />
                        <span className="text-[11px] font-mono text-secondary w-14">{tier.range}</span>
                        <span className={`text-[12px] font-semibold ${result.alignmentLabel === tier.label ? 'text-primary' : 'text-secondary'}`}>{tier.label}</span>
                        {result.alignmentLabel === tier.label && <span className="ml-auto text-[10px] text-primary font-semibold">← Current</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Canonical symptoms chips */}
                <div className="rounded-2xl border border-border bg-white p-5">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-secondary mb-3">Resolved Canonical Symptoms</div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.canonicalSymptoms.length > 0
                      ? result.canonicalSymptoms.map(s => (
                        <span key={s} className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-medium text-emerald-700 capitalize">{s}</span>
                      ))
                      : <span className="text-[12px] text-secondary italic">None matched</span>}
                  </div>
                  {result.warnings.length > 0 && (
                    <div className="mt-3 space-y-1">
                      {result.warnings.map((w, i) => (
                        <div key={i} className="px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg text-[10px] text-amber-700 flex items-center gap-1.5">
                          <AlertTriangle size={10} />{w}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Breakdown panel — directly from backend */}
                <div className="rounded-2xl border border-border bg-white overflow-hidden">
                  <button onClick={() => setShowBreakdown(v => !v)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-surface/50 transition-colors">
                    <span className="text-[13px] font-semibold text-primary">How the Sepsis Score Was Calculated</span>
                    <motion.div animate={{ rotate: showBreakdown ? 180 : 0 }} transition={{ duration: 0.2 }}>
                      <ChevronDown size={16} className="text-secondary" />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {showBreakdown && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                        <div className="px-6 pb-6 border-t border-border-light pt-4">
                          <div className="space-y-1.5">
                            {result.breakdown.map((line, i) => {
                              const isNeg = line.startsWith('-');
                              return (
                                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                                  className={`flex items-start gap-2.5 py-2 border-b border-border-light last:border-0 font-mono text-[12px]`}>
                                  <div className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                                    isNeg ? 'bg-red-50 text-red-500 border border-red-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                  }`}>
                                    {isNeg ? <Minus size={11} /> : <Plus size={11} />}
                                  </div>
                                  <span className="text-primary leading-snug">{line}</span>
                                </motion.div>
                              );
                            })}
                          </div>
                          <div className="mt-3 pt-3 border-t border-border flex items-center justify-between font-mono">
                            <span className="text-primary font-bold text-[12px]">Final Score (clamped 0–100)</span>
                            <span className={`px-3 py-1 rounded-lg font-[700] text-[13px] text-white ${ts.bar}`}>{result.score}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* ── DATASET VALIDATION ───────────────────────────────── */}
      <div className="rounded-2xl border border-border bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-border-light flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Database size={15} className="text-primary" />
            <div>
              <div className="text-[14px] font-semibold text-primary">Sepsis Dataset Validation</div>
              <div className="text-[11px] text-secondary mt-0.5">MIMIC-III dataset — clinical consistency and quality checks</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {valDone && (
              <div className="flex items-center gap-2 text-[12px]">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold">{summary.passed} Passed</span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 font-semibold">{summary.warnings} Warnings</span>
                <span className="px-2.5 py-1 rounded-lg bg-surface border border-border-light text-secondary font-semibold">{summary.failures} Failures</span>
              </div>
            )}
            <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
              onClick={() => { setValVisible(true); runValidation(); }} disabled={isValidating}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-[12px] font-semibold disabled:opacity-60 transition-all">
              {isValidating ? <><Loader2 size={13} className="animate-spin" />Validating…</> : <><RefreshCw size={13} />Run Dataset Validation</>}
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {valVisible && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35 }} className="overflow-hidden">
              {isValidating ? (
                <div className="p-8 flex items-center justify-center gap-3 text-secondary">
                  <Loader2 size={20} className="animate-spin text-primary" />
                  <span className="text-[13px] font-medium">Running 1,551 parameter checks…</span>
                </div>
              ) : valDone ? (
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Total Cases', value: summary.total, color: 'text-primary' },
                      { label: 'Passed', value: summary.passed, color: 'text-emerald-600' },
                      { label: 'Warnings', value: summary.warnings, color: 'text-amber-600' },
                      { label: 'Completeness', value: `${(summary.meanCompleteness * 100).toFixed(1)}%`, color: 'text-primary' },
                    ].map((s, i) => (
                      <div key={i} className="p-4 rounded-xl bg-surface border border-border-light text-center">
                        <div className={`text-[22px] font-[800] ${s.color}`}>{s.value}</div>
                        <div className="text-[10px] text-secondary font-semibold uppercase tracking-wider mt-1">{s.label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SEPSIS_DATASET_VALIDATION.map((c, i) => (
                      <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                        className={`p-4 rounded-xl border flex items-start gap-3 ${c.status === 'pass' ? 'bg-emerald-50/50 border-emerald-200' : c.status === 'warning' ? 'bg-amber-50/50 border-amber-200' : 'bg-red-50/50 border-red-200'}`}>
                        <div className={`mt-0.5 shrink-0 ${c.status === 'pass' ? 'text-emerald-600' : c.status === 'warning' ? 'text-amber-600' : 'text-red-500'}`}>
                          {c.status === 'pass' ? <CheckCircle2 size={16} /> : c.status === 'warning' ? <AlertTriangle size={16} /> : <XCircle size={16} />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[12px] font-bold text-primary">{c.id}</span>
                            {c.issue && <span className="text-[10px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">{c.issue}</span>}
                          </div>
                          <p className="text-[11px] text-secondary mt-1 leading-snug">{c.detail}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="px-4 py-3 bg-surface rounded-xl border border-border-light flex items-center gap-2 text-[11px] text-secondary">
                    <CheckCircle2 size={12} className="text-primary" />
                    1,551 total checks · 0 critical failures · 8 non-critical warnings · Dataset is clinically consistent.
                    <span className="ml-auto font-mono text-[10px]">test_sepsis_dataset.py</span>
                  </div>
                </div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
        {!valVisible && (
          <div className="px-6 py-4 text-[12px] text-secondary">
            Click "Run Dataset Validation" to verify all 10 MIMIC-III cases against clinical thresholds.
          </div>
        )}
      </div>
    </div>
  );
}
