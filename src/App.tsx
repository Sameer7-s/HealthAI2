import React, { useState, useEffect, useRef, useCallback } from 'react';
import SymptomEvaluator from './SymptomEvaluator';
import { 
  ArrowRight, 
  CheckCircle2, 
  UserCircle,
  Coins,
  LayoutDashboard,
  Trophy,
  Scale,
  History,
  FileText,
  Search,
  Plus,
  TrendingUp,
  Award,
  Flame,
  Star,
  Zap,
  Shield,
  LogIn,
  Leaf,
  Dumbbell,
  Gem,
  HelpCircle,
  Settings,
  ChevronDown,
  Filter,
  MousePointer2,
  Eye,
  Sliders,
  Code2,
  Play,
  ChevronRight,
  ArrowUpRight,
  Sparkles,
  Lock,
  Unlock,
  Activity,
  Terminal,
  Hash,
  Minus
} from 'lucide-react';
import { motion, AnimatePresence, useInView } from 'motion/react';

// ─── Scroll Reveal Wrapper ──────────────────────────────────────
const Reveal = ({ children, delay = 0, className = '', ...rest }: { children: React.ReactNode; delay?: number; className?: string } & React.HTMLAttributes<HTMLDivElement>) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// ─── Section Label Component ────────────────────────────────────
const SectionLabel = ({ text }: { text: string }) => (
  <span className="inline-block text-[11px] font-semibold tracking-[0.2em] uppercase text-secondary mb-6">
    {text}
  </span>
);

// ─── Navbar ─────────────────────────────────────────────────────
const Navbar = ({ onEnterDashboard }: { onEnterDashboard: () => void }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 backdrop-blur-xl border-b border-border shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
          : 'bg-transparent'
      }`}
    >
      <nav className="flex justify-between items-center px-6 lg:px-10 py-4 w-full max-w-[1400px] mx-auto">
        <div className="flex items-center gap-12">
          <span className="text-[18px] font-[800] tracking-[-0.02em] text-primary select-none">
            OERS
          </span>
          <div className="hidden md:flex items-center gap-8">
            <button onClick={onEnterDashboard} className="text-[14px] text-secondary hover:text-primary transition-colors duration-200 font-medium">
              Dashboard
            </button>
            <a href="#leaderboard" className="text-[14px] text-secondary hover:text-primary transition-colors duration-200 font-medium">
              Leaderboard
            </a>
            <a href="#rules" className="text-[14px] text-secondary hover:text-primary transition-colors duration-200 font-medium">
              Rules
            </a>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="hidden sm:inline-flex text-[13px] font-medium text-secondary hover:text-primary transition-colors px-4 py-2 rounded-lg hover:bg-surface">
            Log in
          </button>
          <button className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-secondary hover:text-primary hover:border-primary/30 transition-all duration-200">
            <UserCircle size={18} />
          </button>
        </div>
      </nav>
    </header>
  );
};

// ─── Hero Section ───────────────────────────────────────────────
const HeroSection = ({ onEnterDashboard }: { onEnterDashboard: () => void }) => (
  <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-16 overflow-hidden">
    {/* Subtle background dots */}
    <div className="absolute inset-0 dot-grid opacity-40 pointer-events-none" />
    
    {/* Subtle radial glow */}
    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-gradient-radial from-gray-100/80 to-transparent rounded-full blur-3xl pointer-events-none" />

    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 text-center px-6 max-w-4xl mx-auto"
    >
      {/* Chip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-white text-[11px] font-semibold tracking-[0.15em] uppercase text-secondary mb-10">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          Open Reward Infrastructure
        </span>
      </motion.div>

      {/* Main Heading */}
      <h1 className="text-[clamp(48px,8vw,80px)] font-[800] tracking-[-0.04em] leading-[1.05] mb-8">
        <span className="text-gradient-bw">Build. Act.</span>
        <br />
        <span className="text-gradient-bw">Earn. Compete.</span>
      </h1>

      {/* Subheading */}
      <p className="text-[clamp(16px,2vw,20px)] text-secondary max-w-2xl mx-auto mb-14 leading-relaxed font-normal">
        The first reward system where every point is explainable,
        visible, and fully configurable.
      </p>

      {/* CTA Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <motion.button
          whileHover={{ y: -2, boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }}
          whileTap={{ scale: 0.98 }}
          onClick={onEnterDashboard}
          className="px-8 py-4 bg-primary text-white font-semibold rounded-xl text-[15px] transition-all duration-300 flex items-center gap-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
        >
          Start Building
          <ArrowRight size={18} />
        </motion.button>
        <motion.button
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="px-8 py-4 bg-white text-primary font-semibold rounded-xl border border-border text-[15px] transition-all duration-300 flex items-center gap-2.5 hover:border-primary/30 hover:shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
        >
          See How It Works
          <Play size={16} />
        </motion.button>
      </div>
    </motion.div>

    {/* Hero Visual - Terminal Preview */}
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="mt-20 w-full max-w-4xl px-6 relative z-10"
    >
      <div className="rounded-2xl overflow-hidden border border-border bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)]">
        {/* Browser chrome */}
        <div className="flex items-center px-5 py-3.5 bg-surface border-b border-border gap-2">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-[#e5e7eb]" />
            <div className="w-3 h-3 rounded-full bg-[#e5e7eb]" />
            <div className="w-3 h-3 rounded-full bg-[#e5e7eb]" />
          </div>
          <div className="ml-4 flex-1 flex justify-center">
            <div className="px-4 py-1.5 bg-white rounded-lg text-[12px] font-mono text-secondary border border-border-light">
              oers.config / reward-engine.json
            </div>
          </div>
        </div>

        {/* Terminal content */}
        <div className="p-8 bg-[#0a0a0a] font-mono text-[13px] leading-relaxed">
          <div className="text-gray-500 mb-1">// reward-engine.json — fully configurable</div>
          <div className="text-gray-300">{'{'}</div>
          <div className="ml-4">
            <span className="text-gray-400">"actions"</span>
            <span className="text-gray-500">: {'{'}</span>
          </div>
          <div className="ml-8">
            <span className="text-gray-400">"daily_login"</span>
            <span className="text-gray-500">: </span>
            <span className="text-white font-semibold">10</span>
            <span className="text-gray-500">,</span>
          </div>
          <div className="ml-8">
            <span className="text-gray-400">"easy_task"</span>
            <span className="text-gray-500">:&nbsp;&nbsp;&nbsp; </span>
            <span className="text-white font-semibold">25</span>
            <span className="text-gray-500">,</span>
          </div>
          <div className="ml-8">
            <span className="text-gray-400">"medium_task"</span>
            <span className="text-gray-500">: </span>
            <span className="text-white font-semibold">50</span>
            <span className="text-gray-500">,</span>
          </div>
          <div className="ml-8">
            <span className="text-gray-400">"hard_task"</span>
            <span className="text-gray-500">:&nbsp;&nbsp; </span>
            <span className="text-white font-semibold">100</span>
          </div>
          <div className="ml-4 text-gray-500">{'}'}</div>
          <div className="text-gray-300">{'}'}</div>
          <div className="mt-4 text-gray-500 flex items-center gap-2">
            <span className="text-gray-600">▸</span>
            <span>ready</span>
            <span className="cursor-blink text-white">▊</span>
          </div>
        </div>
      </div>
    </motion.div>
  </section>
);

// ─── "What This Is" Section ─────────────────────────────────────
const ClaritySection = () => (
  <section className="py-28 lg:py-36 px-6 bg-white">
    <div className="max-w-[1200px] mx-auto">
      <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
        <Reveal>
          <SectionLabel text="What This Is" />
          <h2 className="text-[clamp(28px,4vw,42px)] font-[800] tracking-[-0.03em] leading-[1.15] text-primary">
            Not just another
            <br />reward system.
          </h2>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="space-y-8">
            <div className="flex gap-5">
              <div className="mt-1 shrink-0">
                <div className="w-10 h-10 rounded-lg border border-border flex items-center justify-center">
                  <Lock size={18} className="text-secondary" />
                </div>
              </div>
              <div>
                <h3 className="text-[16px] font-semibold text-primary mb-1.5">Traditional Systems</h3>
                <p className="text-[15px] text-secondary leading-relaxed">
                  Points appear magically. No explanation. No formula. No way to verify. A complete black box that breeds distrust.
                </p>
              </div>
            </div>

            <div className="w-full h-px bg-border" />

            <div className="flex gap-5">
              <div className="mt-1 shrink-0">
                <div className="w-10 h-10 rounded-lg border border-primary bg-primary flex items-center justify-center">
                  <Unlock size={18} className="text-white" />
                </div>
              </div>
              <div>
                <h3 className="text-[16px] font-semibold text-primary mb-1.5">Open Environment</h3>
                <p className="text-[15px] text-secondary leading-relaxed">
                  Every point has a traceable origin. Every formula is visible. Every rule is editable. Full transparency by default.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

// ─── Three Pillars ──────────────────────────────────────────────
const ThreePillars = () => {
  const pillars = [
    {
      tag: 'WHY',
      title: 'Every point has a reason',
      desc: 'Users see exactly why they earned each point. No mystery, no guesswork — just clear, traceable logic.',
      preview: (
        <div className="mt-6 p-4 rounded-lg bg-surface border border-border-light font-mono text-[12px]">
          <div className="text-secondary mb-1">// point breakdown</div>
          <div className="flex justify-between"><span className="text-secondary">action:</span><span className="text-primary font-medium">daily_login</span></div>
          <div className="flex justify-between"><span className="text-secondary">base:</span><span className="text-primary font-medium">+10</span></div>
          <div className="flex justify-between"><span className="text-secondary">streak_bonus:</span><span className="text-primary font-medium">+5</span></div>
          <div className="flex justify-between mt-2 pt-2 border-t border-border-light font-semibold"><span className="text-primary">total:</span><span className="text-primary">+15</span></div>
        </div>
      ),
      icon: <Eye size={20} />
    },
    {
      tag: 'HOW',
      title: 'Scoring is always visible',
      desc: 'The formula behind every reward is transparent and auditable. Real-time visibility into calculations.',
      preview: (
        <div className="mt-6 p-4 rounded-lg bg-surface border border-border-light font-mono text-[12px]">
          <div className="text-secondary mb-2">// scoring formula</div>
          <div className="text-primary">
            <span className="text-secondary">score</span> = <span className="font-medium">base</span> × <span className="font-medium">multiplier</span> + <span className="font-medium">bonus</span>
          </div>
          <div className="mt-2 text-secondary">
            <div className="flex justify-between"><span>100</span><span>× 1.5</span><span>+ 20</span><span className="text-primary font-semibold">= 170</span></div>
          </div>
        </div>
      ),
      icon: <Activity size={20} />
    },
    {
      tag: 'OPEN',
      title: 'Edit rules in real time',
      desc: 'Fork, modify, and deploy your own reward logic. Change values and see the system update instantly.',
      preview: (
        <div className="mt-6 p-4 rounded-lg bg-surface border border-border-light font-mono text-[12px]">
          <div className="text-secondary mb-1">// editable config</div>
          <div>{'{'}</div>
          <div className="ml-3"><span className="text-secondary">"easy"</span>:&nbsp;&nbsp; <span className="text-primary font-medium">25</span>,</div>
          <div className="ml-3"><span className="text-secondary">"medium"</span>: <span className="text-primary font-medium">50</span>,</div>
          <div className="ml-3"><span className="text-secondary">"hard"</span>:&nbsp;&nbsp; <span className="text-primary font-medium">100</span></div>
          <div>{'}'}</div>
        </div>
      ),
      icon: <Code2 size={20} />
    }
  ];

  return (
    <section id="rules" className="py-28 lg:py-36 px-6 bg-surface">
      <div className="max-w-[1200px] mx-auto">
        <Reveal className="text-center mb-16">
          <SectionLabel text="Core Principles" />
          <h2 className="text-[clamp(28px,4vw,38px)] font-[800] tracking-[-0.03em] text-primary">
            Three pillars of transparent rewards
          </h2>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-6">
          {pillars.map((pillar, i) => (
            <Reveal key={i} delay={i * 0.12}>
              <motion.div
                whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(0,0,0,0.06)' }}
                className="p-8 rounded-2xl bg-white border border-border transition-all duration-300 h-full flex flex-col"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg border border-border flex items-center justify-center text-primary">
                    {pillar.icon}
                  </div>
                  <span className="text-[11px] font-bold tracking-[0.15em] uppercase text-secondary">
                    {pillar.tag}
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-primary mb-3 tracking-[-0.01em]">
                  {pillar.title}
                </h3>
                <p className="text-[14px] text-secondary leading-relaxed flex-grow">
                  {pillar.desc}
                </p>
                {pillar.preview}
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── Live System Preview ────────────────────────────────────────
const LivePreview = () => {
  const [points, setPoints] = useState(1240);
  const [activities, setActivities] = useState([
    { action: 'Medium Task', points: '+50', time: 'Just now', formula: '50 × 1.0' },
    { action: 'Daily Login', points: '+10', time: '2m ago', formula: '10 × 1.0' },
    { action: 'Easy Task', points: '+25', time: '8m ago', formula: '25 × 1.0' },
  ]);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleAction = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    
    const actions = [
      { action: 'Hard Task', points: '+100', formula: '100 × 1.0' },
      { action: 'Easy Task', points: '+25', formula: '25 × 1.0' },
      { action: 'Medium Task', points: '+50', formula: '50 × 1.0' },
      { action: 'Daily Login', points: '+10', formula: '10 × 1.0' },
    ];
    const randomAction = actions[Math.floor(Math.random() * actions.length)];
    const pointValue = parseInt(randomAction.points);
    
    setPoints(p => p + pointValue);
    setActivities(prev => [
      { ...randomAction, time: 'Just now' },
      ...prev.slice(0, 4)
    ]);

    setTimeout(() => setIsAnimating(false), 600);
  }, [isAnimating]);

  return (
    <section className="py-28 lg:py-36 px-6 bg-white">
      <div className="max-w-[1200px] mx-auto">
        <Reveal className="text-center mb-16">
          <SectionLabel text="Live Preview" />
          <h2 className="text-[clamp(28px,4vw,38px)] font-[800] tracking-[-0.03em] text-primary mb-4">
            See the system in action
          </h2>
          <p className="text-[16px] text-secondary max-w-xl mx-auto">
            Click the button to trigger an action and watch the points, activity log, and formula breakdown update in real time.
          </p>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="grid lg:grid-cols-[1fr,2fr] gap-8 items-start">
            {/* Action + Score */}
            <div className="space-y-6">
              {/* Score Card */}
              <div className="p-8 rounded-2xl border border-border bg-white">
                <div className="text-[11px] font-semibold tracking-[0.15em] uppercase text-secondary mb-3">
                  Current Score
                </div>
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={points}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-[48px] font-[800] tracking-[-0.04em] text-primary leading-none"
                  >
                    {points.toLocaleString()}
                  </motion.div>
                </AnimatePresence>
                <div className="text-[13px] text-secondary mt-2">points earned</div>
              </div>

              {/* Action Button */}
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleAction}
                disabled={isAnimating}
                className="w-full py-5 bg-primary text-white font-semibold rounded-xl text-[15px] transition-all duration-300 flex items-center justify-center gap-3 shadow-[0_2px_8px_rgba(0,0,0,0.08)] disabled:opacity-70"
              >
                <Sparkles size={18} />
                Perform Action
              </motion.button>

              {/* Formula Breakdown */}
              <div className="p-6 rounded-2xl border border-border bg-surface">
                <div className="text-[11px] font-semibold tracking-[0.15em] uppercase text-secondary mb-4">
                  Formula
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div className="text-center">
                    <div className="text-[11px] text-secondary mb-1 font-medium">Base</div>
                    <div className="text-[24px] font-[700] text-primary">100</div>
                  </div>
                  <span className="text-secondary text-[20px] font-light">×</span>
                  <div className="text-center">
                    <div className="text-[11px] text-secondary mb-1 font-medium">Multiplier</div>
                    <div className="text-[24px] font-[700] text-primary">1.5</div>
                  </div>
                  <span className="text-secondary text-[20px] font-light">+</span>
                  <div className="text-center">
                    <div className="text-[11px] text-secondary mb-1 font-medium">Bonus</div>
                    <div className="text-[24px] font-[700] text-primary">20</div>
                  </div>
                  <span className="text-secondary text-[20px] font-light">=</span>
                  <div className="text-center">
                    <div className="text-[11px] text-secondary mb-1 font-medium">Total</div>
                    <div className="px-4 py-2 bg-primary text-white rounded-lg text-[24px] font-[800]">170</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Activity Log */}
            <div className="rounded-2xl border border-border overflow-hidden bg-white">
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <div>
                  <div className="text-[15px] font-semibold text-primary">Activity Log</div>
                  <div className="text-[12px] text-secondary mt-0.5">Real-time reward allocation</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-[11px] text-secondary font-medium">Live</span>
                </div>
              </div>

              <div className="divide-y divide-border-light">
                <AnimatePresence initial={false}>
                  {activities.map((activity, i) => (
                    <motion.div
                      key={`${activity.action}-${activity.time}-${i}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="px-6 py-4 flex items-center justify-between group hover:bg-surface/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-lg border border-border flex items-center justify-center text-secondary">
                          <Hash size={14} />
                        </div>
                        <div>
                          <div className="text-[14px] font-medium text-primary">{activity.action}</div>
                          <div className="text-[12px] text-secondary">{activity.time}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-[12px] text-secondary font-mono">{activity.formula}</span>
                        <span className="text-[14px] font-semibold text-primary">{activity.points}</span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

// ─── How It Works ───────────────────────────────────────────────
const HowItWorks = () => {
  const steps = [
    {
      step: '01',
      title: 'User performs action',
      desc: 'A measurable event occurs — login, task completion, contribution, or any custom trigger.',
      icon: <MousePointer2 size={20} />
    },
    {
      step: '02',
      title: 'System calculates',
      desc: 'The engine applies your configured rules: base points, multipliers, streaks, and bonuses.',
      icon: <Terminal size={20} />
    },
    {
      step: '03',
      title: 'Breakdown shown',
      desc: 'A full trace of the calculation is generated — every variable, every step, fully transparent.',
      icon: <Eye size={20} />
    },
    {
      step: '04',
      title: 'Points added',
      desc: 'The reward is recorded with a complete audit trail. Leaderboard and stats update instantly.',
      icon: <Sparkles size={20} />
    }
  ];

  return (
    <section className="py-28 lg:py-36 px-6 bg-surface">
      <div className="max-w-[1000px] mx-auto">
        <Reveal className="text-center mb-20">
          <SectionLabel text="How It Works" />
          <h2 className="text-[clamp(28px,4vw,38px)] font-[800] tracking-[-0.03em] text-primary">
            Four steps. Complete clarity.
          </h2>
        </Reveal>

        <div className="relative">
          {/* Connector line */}
          <div className="absolute left-[23px] lg:left-1/2 lg:-translate-x-px top-0 bottom-0 w-px bg-border hidden sm:block" />

          <div className="space-y-12">
            {steps.map((step, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className={`flex items-start gap-8 ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}>
                  <div className={`flex-1 ${i % 2 === 0 ? 'lg:text-right' : 'lg:text-left'} hidden lg:block`}>
                    <div className="p-6 rounded-2xl bg-white border border-border inline-block max-w-sm">
                      <div className="text-[18px] font-bold text-primary mb-2">{step.title}</div>
                      <p className="text-[14px] text-secondary leading-relaxed">{step.desc}</p>
                    </div>
                  </div>

                  {/* Step indicator */}
                  <div className="relative z-10 shrink-0">
                    <div className="w-12 h-12 rounded-full bg-white border-2 border-primary flex items-center justify-center text-primary">
                      {step.icon}
                    </div>
                  </div>

                  <div className="flex-1 lg:hidden">
                    <div className="p-6 rounded-2xl bg-white border border-border">
                      <div className="text-[18px] font-bold text-primary mb-2">{step.title}</div>
                      <p className="text-[14px] text-secondary leading-relaxed">{step.desc}</p>
                    </div>
                  </div>

                  <div className="flex-1 hidden lg:block" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// ─── Configurability Section ────────────────────────────────────
const Configurability = () => {
  const [values, setValues] = useState({ easy: 25, medium: 50, hard: 100 });
  const [activeField, setActiveField] = useState<string | null>(null);

  const updateValue = (key: keyof typeof values, delta: number) => {
    setValues(prev => ({
      ...prev,
      [key]: Math.max(0, prev[key] + delta)
    }));
  };

  return (
    <section className="py-28 lg:py-36 px-6 bg-white">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <Reveal>
            <SectionLabel text="Configurability" />
            <h2 className="text-[clamp(28px,4vw,38px)] font-[800] tracking-[-0.03em] leading-[1.15] text-primary mb-6">
              Change values.
              <br />System updates instantly.
            </h2>
            <p className="text-[16px] text-secondary leading-relaxed mb-8 max-w-md">
              Modify point values in real time. No redeployment, no waiting. Your reward engine adapts immediately to any configuration change.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-[13px] text-secondary">
                <CheckCircle2 size={16} className="text-primary" />
                <span>Real-time updates</span>
              </div>
              <div className="flex items-center gap-2 text-[13px] text-secondary">
                <CheckCircle2 size={16} className="text-primary" />
                <span>No downtime</span>
              </div>
              <div className="flex items-center gap-2 text-[13px] text-secondary">
                <CheckCircle2 size={16} className="text-primary" />
                <span>Instant sync</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="rounded-2xl overflow-hidden border border-border bg-white shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
              {/* Editor header */}
              <div className="flex items-center px-5 py-3.5 bg-surface border-b border-border gap-2">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#e5e7eb]" />
                  <div className="w-3 h-3 rounded-full bg-[#e5e7eb]" />
                  <div className="w-3 h-3 rounded-full bg-[#e5e7eb]" />
                </div>
                <span className="ml-3 text-[12px] font-mono text-secondary">reward-config.json</span>
                <div className="ml-auto flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] text-secondary font-medium uppercase tracking-wider">Live</span>
                </div>
              </div>

              {/* Interactive JSON */}
              <div className="p-6 font-mono text-[14px]">
                <div className="text-primary mb-1">{'{'}</div>
                {Object.entries(values).map(([key, value]) => (
                  <div
                    key={key}
                    className={`ml-4 py-2 px-3 -mx-3 rounded-lg flex items-center justify-between transition-colors duration-200 ${
                      activeField === key ? 'bg-surface' : 'hover:bg-surface/50'
                    }`}
                    onMouseEnter={() => setActiveField(key)}
                    onMouseLeave={() => setActiveField(null)}
                  >
                    <div>
                      <span className="text-secondary">"{key}"</span>
                      <span className="text-secondary">: </span>
                      <motion.span
                        key={value}
                        initial={{ scale: 1.2, color: '#0a0a0a' }}
                        animate={{ scale: 1, color: '#0a0a0a' }}
                        className="font-semibold text-primary inline-block"
                      >
                        {value}
                      </motion.span>
                    </div>
                    {activeField === key && (
                      <motion.div
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-1"
                      >
                        <button
                          onClick={() => updateValue(key as keyof typeof values, -5)}
                          className="w-7 h-7 rounded border border-border flex items-center justify-center text-secondary hover:bg-white hover:text-primary transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <button
                          onClick={() => updateValue(key as keyof typeof values, 5)}
                          className="w-7 h-7 rounded border border-border flex items-center justify-center text-secondary hover:bg-white hover:text-primary transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </motion.div>
                    )}
                  </div>
                ))}
                <div className="text-primary">{'}'}</div>
              </div>

              {/* Status bar */}
              <div className="px-5 py-3 bg-surface border-t border-border flex items-center justify-between">
                <span className="text-[11px] text-secondary">
                  Total pool: <span className="font-semibold text-primary">{values.easy + values.medium + values.hard}</span> pts
                </span>
                <span className="text-[11px] text-secondary flex items-center gap-1.5">
                  <CheckCircle2 size={12} className="text-primary" />
                  Config synced
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

// ─── Trust & Power Section ──────────────────────────────────────
const TrustSection = () => (
  <section className="py-28 lg:py-36 px-6 bg-surface">
    <div className="max-w-[1000px] mx-auto text-center">
      <Reveal>
        <SectionLabel text="Trust & Power" />
        <h2 className="text-[clamp(28px,4vw,40px)] font-[800] tracking-[-0.03em] text-primary mb-6">
          Built for transparency.
          <br />Designed for control.
        </h2>
        <p className="text-[16px] text-secondary max-w-xl mx-auto mb-16">
          Every aspect of the reward system is auditable, configurable, and operates in real time.
        </p>
      </Reveal>

      <div className="grid sm:grid-cols-3 gap-6">
        {[
          {
            icon: <Eye size={22} />,
            title: 'No hidden logic',
            desc: 'Every calculation is exposed. Every rule is traceable to its source.'
          },
          {
            icon: <Activity size={22} />,
            title: 'Full visibility',
            desc: 'Real-time dashboards show exactly what is happening and why.'
          },
          {
            icon: <Zap size={22} />,
            title: 'Real-time updates',
            desc: 'Changes propagate instantly. No delays, no batch processing.'
          }
        ].map((item, i) => (
          <Reveal key={i} delay={i * 0.1}>
            <motion.div
              whileHover={{ y: -4 }}
              className="p-8 rounded-2xl bg-white border border-border transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl border border-border flex items-center justify-center text-primary mx-auto mb-5">
                {item.icon}
              </div>
              <h3 className="text-[16px] font-semibold text-primary mb-2">{item.title}</h3>
              <p className="text-[14px] text-secondary leading-relaxed">{item.desc}</p>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

// ─── Final CTA ──────────────────────────────────────────────────
const FinalCTA = ({ onEnterDashboard }: { onEnterDashboard: () => void }) => (
  <section className="py-28 lg:py-36 px-6 bg-white">
    <div className="max-w-[700px] mx-auto text-center">
      <Reveal>
        <h2 className="text-[clamp(28px,5vw,44px)] font-[800] tracking-[-0.03em] leading-[1.15] text-primary mb-6">
          Stop guessing.
          <br />
          Start understanding your
          <br />
          reward system.
        </h2>
        <p className="text-[16px] text-secondary mb-12 max-w-md mx-auto">
          Join the next generation of transparent, configurable reward infrastructure.
        </p>
        <motion.button
          whileHover={{ y: -2, boxShadow: '0 12px 40px rgba(0,0,0,0.12)' }}
          whileTap={{ scale: 0.98 }}
          onClick={onEnterDashboard}
          className="px-10 py-5 bg-primary text-white font-semibold rounded-xl text-[16px] transition-all duration-300 inline-flex items-center gap-3 shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
        >
          Get Started
          <ArrowRight size={20} />
        </motion.button>
      </Reveal>
    </div>
  </section>
);

// ─── Footer ─────────────────────────────────────────────────────
const Footer = () => (
  <footer className="w-full py-12 bg-surface border-t border-border">
    <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
      <div className="flex flex-col items-center md:items-start gap-2">
        <span className="text-[15px] font-[700] text-primary tracking-[-0.01em]">OERS</span>
        <p className="text-[12px] text-secondary">
          © 2025 Open Environment Reward System
        </p>
      </div>
      <div className="flex items-center gap-8">
        <a href="#" className="text-[12px] text-secondary hover:text-primary transition-colors font-medium">Privacy</a>
        <a href="#" className="text-[12px] text-secondary hover:text-primary transition-colors font-medium">Terms</a>
        <a href="#" className="text-[12px] text-secondary hover:text-primary transition-colors font-medium">Documentation</a>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border text-secondary">
          <CheckCircle2 size={12} />
          <span className="text-[11px] font-semibold tracking-[0.05em] uppercase">Hackathon 2025</span>
        </div>
      </div>
    </div>
  </footer>
);


// ─── Landing Page Composition ───────────────────────────────────
const LandingPage = ({ onEnterDashboard }: { onEnterDashboard: () => void }) => (
  <div className="min-h-screen flex flex-col bg-white">
    <Navbar onEnterDashboard={onEnterDashboard} />
    <main className="flex-grow">
      <HeroSection onEnterDashboard={onEnterDashboard} />
      <ClaritySection />
      <ThreePillars />
      <LivePreview />
      <HowItWorks />
      <Configurability />
      <TrustSection />
      <FinalCTA onEnterDashboard={onEnterDashboard} />
    </main>
    <Footer />
  </div>
);


// ─── Count-Up Hook ──────────────────────────────────────────────
const useCountUp = (end: number, duration: number = 1200) => {
  const [count, setCount] = useState(0);
  const prevEnd = useRef(end);

  useEffect(() => {
    const start = prevEnd.current !== end ? prevEnd.current : 0;
    prevEnd.current = end;
    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [end, duration]);

  return count;
};

// ─── Toast Notification ─────────────────────────────────────────
interface ToastData {
  id: number;
  message: string;
  points: string;
}

const ToastContainer = ({ toasts }: { toasts: ToastData[] }) => (
  <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
    <AnimatePresence>
      {toasts.map((toast) => (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="bg-primary text-white px-5 py-3.5 rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.15)] flex items-center gap-3 pointer-events-auto min-w-[280px]"
        >
          <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <CheckCircle2 size={14} />
          </div>
          <div className="flex-1">
            <div className="text-[13px] font-semibold">{toast.message}</div>
          </div>
          <span className="text-[14px] font-bold ml-2">{toast.points}</span>
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

// ─── Floating Points Animation ──────────────────────────────────
interface FloatingPoint {
  id: number;
  value: string;
  x: number;
  y: number;
}

const FloatingPoints = ({ floats }: { floats: FloatingPoint[] }) => (
  <AnimatePresence>
    {floats.map((f) => (
      <motion.div
        key={f.id}
        initial={{ opacity: 1, y: 0, x: f.x }}
        animate={{ opacity: 0, y: -60 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className="fixed z-[200] text-[20px] font-[800] text-primary pointer-events-none select-none"
        style={{ left: f.x, top: f.y }}
      >
        {f.value}
      </motion.div>
    ))}
  </AnimatePresence>
);

// ─── Leaderboard Tab ────────────────────────────────────────────
const LEADERBOARD_DATA = [
  { rank: 1, name: 'Sameer', score: 92, attempts: 14, streak: 5, badge: '🥇' },
  { rank: 2, name: 'Dr. Priya', score: 88, attempts: 11, streak: 4, badge: '🥈' },
  { rank: 3, name: 'Arjun K.', score: 85, attempts: 18, streak: 3, badge: '🥉' },
  { rank: 4, name: 'Maya S.', score: 79, attempts: 9, streak: 2, badge: '' },
  { rank: 5, name: 'Rohan P.', score: 74, attempts: 12, streak: 1, badge: '' },
  { rank: 6, name: 'Ananya R.', score: 71, attempts: 7, streak: 3, badge: '' },
  { rank: 7, name: 'Vikram D.', score: 68, attempts: 15, streak: 0, badge: '' },
  { rank: 8, name: 'Neha M.', score: 65, attempts: 10, streak: 1, badge: '' },
  { rank: 9, name: 'Karthik L.', score: 60, attempts: 8, streak: 0, badge: '' },
  { rank: 10, name: 'Divya T.', score: 55, attempts: 6, streak: 0, badge: '' },
];

const LeaderboardTab = () => {
  const maxScore = LEADERBOARD_DATA[0].score;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[18px] font-[700] text-primary tracking-tight">Leaderboard</h3>
          <p className="text-[12px] text-secondary mt-0.5">Top diagnostic scorers — updated in real time</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-border-light text-[11px] font-semibold text-secondary">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          Live Rankings
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-4">
        {LEADERBOARD_DATA.slice(0, 3).map((user, i) => (
          <motion.div
            key={user.rank}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(0,0,0,0.06)' }}
            className={`rounded-2xl border bg-white p-6 text-center transition-all duration-300 ${
              i === 0 ? 'border-primary shadow-[0_4px_20px_rgba(0,0,0,0.06)]' : 'border-border'
            }`}
          >
            <div className="text-[28px] mb-2">{user.badge}</div>
            <div className={`w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center text-[18px] font-[800] ${
              i === 0 ? 'bg-primary text-white' : 'bg-surface border border-border text-primary'
            }`}>
              {user.name.charAt(0)}
            </div>
            <div className="text-[14px] font-[700] text-primary">{user.name}</div>
            <div className="text-[28px] font-[800] text-primary tracking-[-0.03em] mt-1">{user.score}</div>
            <div className="text-[11px] text-secondary">{user.attempts} evaluations</div>
            {user.streak > 0 && (
              <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface border border-border-light text-[10px] font-semibold text-primary">
                <Flame size={10} className="text-primary fill-primary" />
                {user.streak} streak
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Full Rankings Table */}
      <div className="rounded-2xl border border-border bg-white overflow-hidden">
        <div className="grid grid-cols-[auto,1fr,1fr,auto,auto] gap-4 px-6 py-3.5 bg-surface border-b border-border-light text-[11px] uppercase tracking-wider font-semibold text-secondary">
          <span className="w-10 text-center">Rank</span>
          <span>Player</span>
          <span>Score</span>
          <span className="text-right w-24">Evaluations</span>
          <span className="text-right w-16">Streak</span>
        </div>

        <div className="divide-y divide-border-light">
          {LEADERBOARD_DATA.map((user, i) => (
            <motion.div
              key={user.rank}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className={`grid grid-cols-[auto,1fr,1fr,auto,auto] gap-4 px-6 py-4 items-center hover:bg-surface/50 transition-colors ${
                user.name === 'Sameer' ? 'bg-primary/[0.02]' : ''
              }`}
            >
              <span className={`w-10 text-center text-[13px] font-[700] ${
                user.rank <= 3 ? 'text-primary' : 'text-secondary'
              }`}>
                {user.badge || `#${user.rank}`}
              </span>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-[700] shrink-0 ${
                  user.name === 'Sameer'
                    ? 'bg-primary text-white'
                    : 'bg-surface border border-border-light text-primary'
                }`}>
                  {user.name.charAt(0)}
                </div>
                <div>
                  <span className="text-[13px] font-medium text-primary">{user.name}</span>
                  {user.name === 'Sameer' && (
                    <span className="ml-2 text-[10px] font-semibold text-primary/60 uppercase tracking-wider">You</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[14px] font-[700] text-primary w-8">{user.score}</span>
                <div className="flex-1 h-2 bg-surface rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(user.score / maxScore) * 100}%` }}
                    transition={{ delay: 0.4 + i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className={`h-full rounded-full ${
                      user.rank === 1 ? 'bg-primary' : user.rank <= 3 ? 'bg-primary/60' : 'bg-primary/30'
                    }`}
                  />
                </div>
              </div>
              <span className="text-right w-24 text-[13px] text-secondary font-medium">{user.attempts}</span>
              <span className="text-right w-16">
                {user.streak > 0 ? (
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary">
                    <Flame size={11} className="text-primary fill-primary" />
                    {user.streak}
                  </span>
                ) : (
                  <span className="text-[12px] text-secondary">—</span>
                )}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Your Stats Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="rounded-2xl border border-primary/20 bg-primary/[0.02] p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <Trophy size={15} className="text-primary" />
          <span className="text-[12px] font-bold tracking-[0.1em] uppercase text-primary">Your Performance</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Best Score', value: '92', sub: 'out of 100' },
            { label: 'Avg Score', value: '78', sub: 'across sessions' },
            { label: 'Total Cases', value: '14', sub: 'evaluated' },
            { label: 'Accuracy', value: '71%', sub: 'correct diagnoses' },
          ].map((stat, i) => (
            <div key={i} className="text-center p-4 rounded-xl bg-white border border-border-light">
              <div className="text-[24px] font-[800] text-primary leading-none">{stat.value}</div>
              <div className="text-[11px] font-semibold text-primary mt-1">{stat.label}</div>
              <div className="text-[10px] text-secondary mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

// ─── Dashboard Component (Premium Rebuild) ──────────────────────

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("Dashboard");

  // ── Core state ──
  const [totalPoints, setTotalPoints] = useState(12482);
  const [todayPoints, setTodayPoints] = useState(120);
  const [streakDays, setStreakDays] = useState(7);
  const [streakMultiplier] = useState(1.5);

  // ── Reward rules (editable) ──
  const [rewardRules, setRewardRules] = useState({
    daily_login: 10,
    easy_task: 25,
    medium_task: 50,
    hard_task: 100
  });

  // ── Last formula state ──
  const [lastFormula, setLastFormula] = useState({
    action: 'Medium Task',
    base: 50,
    multiplier: 1.5,
    bonus: 20,
    total: 95,
    visible: true
  });

  // ── Activity log ──
  interface ActivityEntry {
    id: number;
    action: string;
    points: number;
    time: string;
    reason: string;
    base: number;
    multiplier: number;
    bonus: number;
    total: number;
  }

  const [activities, setActivities] = useState<ActivityEntry[]>([
    { id: 1, action: 'Medium Task', points: 50, time: 'Today, 14:22', reason: 'Difficulty Multiplier', base: 50, multiplier: 1.5, bonus: 20, total: 95 },
    { id: 2, action: 'Daily Login', points: 10, time: 'Today, 09:05', reason: 'First Action Today', base: 10, multiplier: 1.5, bonus: 5, total: 20 },
    { id: 3, action: 'Hard Task', points: 100, time: 'Yesterday, 18:40', reason: 'Streak Bonus', base: 100, multiplier: 1.5, bonus: 30, total: 180 },
    { id: 4, action: 'Easy Task', points: 25, time: 'Yesterday, 12:10', reason: 'Difficulty Multiplier', base: 25, multiplier: 1.0, bonus: 0, total: 25 },
  ]);

  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  // ── Toasts ──
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const toastIdRef = useRef(0);

  // ── Floating +points ──
  const [floats, setFloats] = useState<FloatingPoint[]>([]);
  const floatIdRef = useRef(0);

  // ── Rules editor modal ──
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);
  const [editRules, setEditRules] = useState({ ...rewardRules });

  // ── Count-up values ──
  const displayTotal = useCountUp(totalPoints);
  const displayToday = useCountUp(todayPoints, 800);

  // ── Helpers ──
  const addToast = useCallback((message: string, points: string) => {
    const id = ++toastIdRef.current;
    setToasts(prev => [...prev, { id, message, points }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);

  const addFloat = useCallback((value: string, event: React.MouseEvent) => {
    const id = ++floatIdRef.current;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    setFloats(prev => [...prev, { id, value, x: rect.left + rect.width / 2 - 20, y: rect.top - 10 }]);
    setTimeout(() => setFloats(prev => prev.filter(f => f.id !== id)), 1000);
  }, []);

  const getTimeNow = () => {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes().toString().padStart(2, '0');
    return `Today, ${h}:${m}`;
  };

  // ── Action handler ──
  const handleAction = useCallback((
    actionName: string,
    baseKey: keyof typeof rewardRules,
    reason: string,
    event: React.MouseEvent
  ) => {
    const base = rewardRules[baseKey];
    const bonus = Math.random() > 0.5 ? Math.round(base * 0.2) : 0;
    const total = Math.round(base * streakMultiplier + bonus);

    // Update formula
    setLastFormula({
      action: actionName,
      base,
      multiplier: streakMultiplier,
      bonus,
      total,
      visible: true
    });

    // Update points
    setTotalPoints(p => p + total);
    setTodayPoints(p => p + total);

    // Add activity entry
    const newEntry: ActivityEntry = {
      id: Date.now(),
      action: actionName,
      points: total,
      time: getTimeNow(),
      reason,
      base,
      multiplier: streakMultiplier,
      bonus,
      total
    };
    setActivities(prev => [newEntry, ...prev.slice(0, 9)]);

    // Floating +points
    addFloat(`+${total}`, event);

    // Toast
    addToast(`${actionName} Completed`, `+${total} pts`);
  }, [rewardRules, streakMultiplier, addFloat, addToast]);

  // ── Save rules ──
  const saveRules = () => {
    setRewardRules({ ...editRules });
    setIsRulesModalOpen(false);
    addToast('Reward rules updated', '✓ Synced');
  };

  // ── Render dashboard content ──
  const renderContent = () => {
    switch (activeTab) {
      case "Dashboard":
        return (
          <div className="space-y-8">

            {/* ═══ STATS CARDS ═══ */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-5">
              {/* Total Points */}
              <motion.div
                whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.06)' }}
                className="col-span-1 md:col-span-2 p-7 rounded-2xl border border-border bg-white transition-all duration-300"
              >
                <span className="text-[11px] uppercase tracking-[0.15em] text-secondary font-semibold">
                  Total Points Earned
                </span>
                <div className="flex items-baseline gap-3 mt-2">
                  <h2 className="text-[48px] font-[800] tracking-[-0.04em] text-primary leading-none">
                    {displayTotal.toLocaleString()}
                  </h2>
                  <motion.span
                    key={todayPoints}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[13px] font-semibold text-primary/70"
                  >
                    +{displayToday} today
                  </motion.span>
                </div>
                <p className="text-[12px] text-secondary mt-2">Includes bonuses and streak multipliers</p>
                <div className="mt-5 flex gap-2.5">
                  <div className="px-3 py-1.5 bg-surface rounded-lg flex items-center gap-1.5 border border-border-light">
                    <TrendingUp size={12} className="text-primary" />
                    <span className="text-[11px] font-semibold text-primary">Top 2%</span>
                  </div>
                  <div className="px-3 py-1.5 bg-surface rounded-lg flex items-center gap-1.5 border border-border-light">
                    <Award size={12} className="text-primary" />
                    <span className="text-[11px] font-semibold text-primary">Elite Rank</span>
                  </div>
                </div>
              </motion.div>

              {/* Streak */}
              <motion.div
                whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.06)' }}
                className="p-7 rounded-2xl border border-border bg-white flex flex-col justify-between transition-all duration-300"
              >
                <div>
                  <span className="text-[11px] uppercase tracking-[0.15em] text-secondary font-semibold">
                    Current Streak
                  </span>
                  <h3 className="text-[32px] font-[800] mt-1 text-primary leading-none">{streakDays} Days</h3>
                  <p className="text-[12px] text-secondary mt-1.5">Multiplier Active: {streakMultiplier}×</p>
                </div>
                <div className="flex justify-between items-end gap-1.5 h-14 mt-3">
                  {[30, 45, 25, 60, 40, 55].map((h, i) => (
                    <div key={i} className="w-full bg-primary/10 rounded-t" style={{ height: `${h}%` }} />
                  ))}
                  <div className="w-full bg-primary h-[75%] rounded-t relative">
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2">
                      <Flame size={16} className="text-primary fill-primary" />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Badges */}
              <motion.div
                whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.06)' }}
                className="p-7 rounded-2xl border border-border bg-white flex flex-col justify-between transition-all duration-300"
              >
                <div>
                  <span className="text-[11px] uppercase tracking-[0.15em] text-secondary font-semibold">Badges Earned</span>
                  <h3 className="text-[32px] font-[800] mt-1 text-primary leading-none">24</h3>
                  <p className="text-[12px] text-secondary mt-1.5">3 new this week</p>
                </div>
                <div className="flex -space-x-2.5 mt-4">
                  {[Star, Zap, Shield].map((Icon, i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-surface border-2 border-white flex items-center justify-center">
                      <Icon size={16} className="text-primary" />
                    </div>
                  ))}
                  <div className="w-10 h-10 rounded-full bg-surface border-2 border-white flex items-center justify-center text-[10px] font-bold text-secondary">
                    +21
                  </div>
                </div>
              </motion.div>
            </section>

            {/* ═══ OPEN SYSTEM INDICATOR + ACTION PANEL ═══ */}
            <section className="grid grid-cols-1 lg:grid-cols-[1fr,2fr] gap-5">

              {/* Reward Rules (Live) */}
              <div className="rounded-2xl border border-border bg-white overflow-hidden">
                <div className="px-6 py-4 border-b border-border-light flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <span className="text-[13px] font-semibold text-primary">Reward Rules (Live)</span>
                  </div>
                  <button
                    onClick={() => { setEditRules({ ...rewardRules }); setIsRulesModalOpen(true); }}
                    className="text-[12px] font-semibold text-secondary hover:text-primary transition-colors flex items-center gap-1"
                  >
                    <Sliders size={12} />
                    Edit Rules
                  </button>
                </div>
                <div className="p-5 font-mono text-[13px] space-y-1">
                  <div className="text-secondary">{'{'}</div>
                  {Object.entries(rewardRules).map(([key, value]) => (
                    <div key={key} className="ml-3 flex items-center justify-between">
                      <span>
                        <span className="text-secondary">"{key.replace('_', ' ')}"</span>
                        <span className="text-secondary">: </span>
                        <span className="text-primary font-semibold">{value}</span>
                      </span>
                    </div>
                  ))}
                  <div className="text-secondary">{'}'}</div>
                </div>
                <div className="px-5 py-3 bg-surface border-t border-border-light">
                  <span className="text-[11px] text-secondary flex items-center gap-1.5">
                    <CheckCircle2 size={11} className="text-primary" />
                    Config synced • Editable
                  </span>
                </div>
              </div>

              {/* Action Panel */}
              <div className="rounded-2xl border border-border bg-white p-6">
                <div className="mb-5">
                  <h4 className="text-[15px] font-semibold text-primary">Perform Actions</h4>
                  <p className="text-[12px] text-secondary mt-0.5">Click to earn points — see the formula update in real time</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: 'Daily Login', key: 'daily_login' as const, icon: <LogIn size={20} />, reason: 'First Action Today' },
                    { label: 'Easy Task', key: 'easy_task' as const, icon: <Leaf size={20} />, reason: 'Difficulty Multiplier' },
                    { label: 'Medium Task', key: 'medium_task' as const, icon: <Dumbbell size={20} />, reason: 'Difficulty Multiplier' },
                    { label: 'Hard Task', key: 'hard_task' as const, icon: <Gem size={20} />, reason: 'Streak Bonus' },
                  ].map((action) => (
                    <motion.button
                      key={action.key}
                      whileHover={{ y: -2, boxShadow: '0 6px 20px rgba(0,0,0,0.06)' }}
                      whileTap={{ scale: 0.96 }}
                      onClick={(e) => handleAction(action.label, action.key, action.reason, e)}
                      className="relative flex flex-col items-center gap-3 p-5 rounded-xl border border-border bg-white hover:border-primary/20 transition-all duration-200 group"
                    >
                      <div className="w-11 h-11 rounded-xl bg-surface border border-border-light flex items-center justify-center text-secondary group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all duration-200">
                        {action.icon}
                      </div>
                      <div className="text-center">
                        <div className="text-[12px] font-semibold text-primary">{action.label}</div>
                        <div className="text-[13px] font-[700] text-primary/60 mt-0.5">
                          +{rewardRules[action.key]}
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            </section>

            {/* ═══ FORMULA VISUALIZER ═══ */}
            <section className="rounded-2xl border border-border bg-white p-7">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="text-[15px] font-semibold text-primary">How your points were calculated</h4>
                  <p className="text-[12px] text-secondary mt-0.5">
                    Last action: <span className="font-medium text-primary">{lastFormula.action}</span>
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-surface border border-border-light text-[11px] font-semibold text-secondary">
                  Live Formula
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 py-6">
                {/* Base */}
                <motion.div
                  key={`base-${lastFormula.base}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0, duration: 0.35 }}
                  className="group relative text-center"
                >
                  <div className="px-6 py-5 rounded-xl border border-border bg-surface min-w-[100px]">
                    <div className="text-[10px] uppercase tracking-wider text-secondary font-semibold mb-1.5">Base</div>
                    <div className="text-[28px] font-[800] text-primary leading-none">{lastFormula.base}</div>
                  </div>
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-white text-[10px] py-1.5 px-3 rounded-lg whitespace-nowrap font-medium pointer-events-none">
                    Task difficulty value
                  </div>
                </motion.div>

                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="text-[22px] text-secondary/40 font-light"
                >×</motion.span>

                {/* Multiplier */}
                <motion.div
                  key={`mult-${lastFormula.multiplier}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.15, duration: 0.35 }}
                  className="group relative text-center"
                >
                  <div className="px-6 py-5 rounded-xl border border-border bg-surface min-w-[100px]">
                    <div className="text-[10px] uppercase tracking-wider text-secondary font-semibold mb-1.5">Streak</div>
                    <div className="text-[28px] font-[800] text-primary leading-none">{lastFormula.multiplier}×</div>
                  </div>
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-white text-[10px] py-1.5 px-3 rounded-lg whitespace-nowrap font-medium pointer-events-none">
                    Consecutive activity bonus
                  </div>
                </motion.div>

                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  className="text-[22px] text-secondary/40 font-light"
                >+</motion.span>

                {/* Bonus */}
                <motion.div
                  key={`bonus-${lastFormula.bonus}-${lastFormula.total}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.35 }}
                  className="group relative text-center"
                >
                  <div className="px-6 py-5 rounded-xl border border-border bg-surface min-w-[100px]">
                    <div className="text-[10px] uppercase tracking-wider text-secondary font-semibold mb-1.5">Bonus</div>
                    <div className="text-[28px] font-[800] text-primary leading-none">+{lastFormula.bonus}</div>
                  </div>
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-white text-[10px] py-1.5 px-3 rounded-lg whitespace-nowrap font-medium pointer-events-none">
                    Extra rewards applied
                  </div>
                </motion.div>

                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-[22px] text-secondary/40 font-light"
                >=</motion.span>

                {/* Total */}
                <motion.div
                  key={`total-${lastFormula.total}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.45, duration: 0.35 }}
                  className="text-center"
                >
                  <div className="px-6 py-5 rounded-xl bg-primary text-white min-w-[110px] shadow-[0_4px_16px_rgba(0,0,0,0.1)]">
                    <div className="text-[10px] uppercase tracking-wider text-white/60 font-semibold mb-1.5">Total</div>
                    <div className="text-[28px] font-[800] leading-none">{lastFormula.total}</div>
                  </div>
                </motion.div>
              </div>

              <div className="mt-4 text-center">
                <span className="text-[12px] text-secondary font-mono">
                  {lastFormula.base} × {lastFormula.multiplier} + {lastFormula.bonus} = {lastFormula.total}
                </span>
              </div>
            </section>

            {/* ═══ ACTIVITY LOG (Enhanced) ═══ */}
            <section className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-[15px] font-semibold text-primary">Activity Log</h4>
                  <p className="text-[12px] text-secondary mt-0.5">Why you received each reward</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-[11px] text-secondary font-medium">Live</span>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-white overflow-hidden">
                {/* Header */}
                <div className="grid grid-cols-[1fr,1fr,auto,auto] gap-4 px-6 py-3.5 bg-surface border-b border-border-light text-[11px] uppercase tracking-wider font-semibold text-secondary">
                  <span>Action</span>
                  <span>Reason</span>
                  <span className="text-right w-20">Points</span>
                  <span className="text-center w-10">Info</span>
                </div>

                {/* Rows */}
                <div className="divide-y divide-border-light">
                  <AnimatePresence initial={false}>
                    {activities.map((entry) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.3 }}
                      >
                        {/* Row */}
                        <div
                          onClick={() => setExpandedRow(expandedRow === entry.id ? null : entry.id)}
                          className="grid grid-cols-[1fr,1fr,auto,auto] gap-4 px-6 py-4 items-center cursor-pointer hover:bg-surface/50 transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg border border-border-light flex items-center justify-center text-secondary">
                              <Hash size={13} />
                            </div>
                            <div>
                              <div className="text-[13px] font-medium text-primary">{entry.action}</div>
                              <div className="text-[11px] text-secondary">{entry.time}</div>
                            </div>
                          </div>
                          <div>
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-surface border border-border-light text-[11px] font-medium text-secondary">
                              {entry.reason}
                            </span>
                          </div>
                          <div className="text-right w-20">
                            <span className="text-[14px] font-[700] text-primary">+{entry.total}</span>
                          </div>
                          <div className="text-center w-10">
                            <motion.div
                              animate={{ rotate: expandedRow === entry.id ? 90 : 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              <ChevronRight size={14} className="text-secondary mx-auto" />
                            </motion.div>
                          </div>
                        </div>

                        {/* Expanded breakdown */}
                        <AnimatePresence>
                          {expandedRow === entry.id && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="px-6 pb-5 pt-1">
                                <div className="p-4 rounded-xl bg-surface border border-border-light">
                                  <div className="text-[11px] uppercase tracking-wider font-semibold text-secondary mb-3">
                                    Full Formula Breakdown
                                  </div>
                                  <div className="space-y-2 font-mono text-[13px]">
                                    <div className="flex justify-between items-center">
                                      <span className="text-secondary">Base</span>
                                      <span className="text-primary font-semibold">{entry.base}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span className="text-secondary">Multiplier (Streak {entry.multiplier}×)</span>
                                      <span className="text-primary font-semibold">× {entry.multiplier}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span className="text-secondary">Bonus</span>
                                      <span className="text-primary font-semibold">+ {entry.bonus}</span>
                                    </div>
                                    <div className="h-px bg-border my-1" />
                                    <div className="flex justify-between items-center">
                                      <span className="text-primary font-bold">Total</span>
                                      <span className="text-primary font-[800] text-[15px]">{entry.total} pts</span>
                                    </div>
                                  </div>
                                  <div className="mt-3 text-[11px] text-secondary">
                                    {entry.base} × {entry.multiplier} + {entry.bonus} = {entry.total}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </section>
          </div>
        );
      case "Evaluator":
        return <SymptomEvaluator />;
      case "Leaderboard":
        return <LeaderboardTab />;
      default:
        return (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 border border-border rounded-xl flex items-center justify-center text-secondary mb-6">
              <Settings size={28} />
            </div>
            <h4 className="text-xl font-bold text-primary">{activeTab}</h4>
            <p className="text-secondary mt-2 text-sm">This section is under construction.</p>
            <button
              onClick={() => setActiveTab("Dashboard")}
              className="mt-8 px-6 py-3 bg-primary text-white font-semibold rounded-xl"
            >
              Back to Dashboard
            </button>
          </div>
        );
    }
  };

  return (
    <div className="flex bg-surface min-h-screen">
      {/* ── Sidebar ── */}
      <aside className="w-16 md:w-60 fixed left-0 top-0 h-full bg-white border-r border-border flex flex-col p-3 z-40">
        <div className="mb-8 px-2 flex items-center gap-3 py-2">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <span className="text-white text-[13px] font-[800]">O</span>
          </div>
          <div className="hidden md:block">
            <h2 className="text-primary font-bold text-sm tracking-tight">OERS</h2>
            <p className="text-secondary text-[10px] font-medium">Dashboard</p>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-1">
          {[
            { icon: <LayoutDashboard size={18} />, label: "Dashboard" },
            { icon: <Activity size={18} />, label: "Evaluator" },
            { icon: <Trophy size={18} />, label: "Leaderboard" },
            { icon: <Scale size={18} />, label: "Rules" },
            { icon: <History size={18} />, label: "Activity" },
            { icon: <FileText size={18} />, label: "API Docs" },
          ].map((item, i) => (
            <button
              key={i}
              onClick={() => setActiveTab(item.label)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 w-full text-left text-[13px] ${
                activeTab === item.label
                  ? "bg-surface text-primary font-semibold border border-border"
                  : "text-secondary hover:text-primary hover:bg-surface/50"
              }`}
            >
              <div className="shrink-0">{item.icon}</div>
              <span className="hidden md:block">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-3 border-t border-border-light">
          <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 w-full text-left text-[13px] text-secondary hover:text-primary hover:bg-surface/50">
            <Settings size={18} />
            <span className="hidden md:block">Settings</span>
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 ml-16 md:ml-60 min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl px-6 py-3.5 flex justify-between items-center border-b border-border">
          <h1 className="text-[16px] font-[700] text-primary tracking-tight">Dashboard</h1>
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center bg-surface px-3 py-2 rounded-lg gap-2 w-56 border border-border-light">
              <Search className="text-secondary" size={14} />
              <input
                type="text"
                placeholder="Search actions, rules..."
                className="bg-transparent border-none text-xs focus:ring-0 focus:outline-none w-full placeholder:text-secondary font-medium"
              />
            </div>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white text-[11px] font-bold">AT</span>
            </div>
          </div>
        </header>

        <div className="p-6 max-w-[1100px] mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* ── Floating Points ── */}
      <FloatingPoints floats={floats} />

      {/* ── Toast ── */}
      <ToastContainer toasts={toasts} />

      {/* ── Rules Editor Modal ── */}
      <AnimatePresence>
        {isRulesModalOpen && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsRulesModalOpen(false)}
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
                    <h3 className="text-[18px] font-[700] text-primary">Edit Reward Rules</h3>
                    <p className="text-[12px] text-secondary mt-0.5">Changes apply immediately</p>
                  </div>
                  <button
                    onClick={() => setIsRulesModalOpen(false)}
                    className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-secondary hover:text-primary hover:bg-surface transition-all"
                  >
                    <Plus className="rotate-45" size={16} />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {Object.entries(editRules).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <label className="text-[13px] font-medium text-primary capitalize">
                      {key.replace('_', ' ')}
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditRules(prev => ({ ...prev, [key]: Math.max(0, prev[key as keyof typeof prev] - 5) }))}
                        className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-secondary hover:text-primary hover:bg-surface transition-all"
                      >
                        <Minus size={12} />
                      </button>
                      <div className="w-16 text-center">
                        <input
                          type="number"
                          value={value}
                          onChange={(e) => setEditRules(prev => ({ ...prev, [key]: Math.max(0, parseInt(e.target.value) || 0) }))}
                          className="w-full text-center text-[15px] font-[700] text-primary bg-surface border border-border-light rounded-lg py-2 focus:outline-none focus:border-primary transition-colors"
                        />
                      </div>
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

              <div className="p-6 border-t border-border-light flex items-center justify-between gap-3">
                <button
                  onClick={() => setIsRulesModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-border text-[13px] font-semibold text-secondary hover:text-primary hover:bg-surface transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={saveRules}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white text-[13px] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-all"
                >
                  Save & Apply
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};


// ─── Main App ───────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState<'landing' | 'dashboard'>('landing');

  return (
    <AnimatePresence mode="wait">
      {view === 'landing' ? (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <LandingPage onEnterDashboard={() => setView('dashboard')} />
        </motion.div>
      ) : (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Dashboard />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
