import React, { useState } from 'react';
import { 
  Rocket, 
  PlayCircle, 
  Lightbulb, 
  Settings, 
  ArrowRight, 
  CheckCircle2, 
  UserCircle,
  Coins,
  MousePointer2,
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
  Bolt,
  Filter,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Icons & Components ---

const VisibilityIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-eye"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
);

const TuneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sliders-horizontal"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="12" x2="12" y1="18" y2="22"/></svg>
);

const FunctionsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sigma"><path d="M18 7V5a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 2 2 2 0 0 0 2 2H10l4 5-4 5H6.5a2 2 0 0 0-2 2 2 2 0 0 0 2 2H16a2 2 0 0 0 2-2v-2"/></svg>
);

// --- Dashboard Component ---

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [timeFilter, setTimeFilter] = useState("This Week");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  const renderContent = () => {
    switch (activeTab) {
      case "Dashboard":
        return (
          <div className="space-y-8">
            {/* Stats Grid */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Balance Card */}
              <div className="glass-panel col-span-1 md:col-span-2 p-8 rounded-[2.5rem] relative overflow-hidden flex flex-col justify-between border border-white shadow-sm">
                <div className="relative z-10">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-blue-600 font-black">Current Kinetic Balance</span>
                  <div className="flex items-baseline gap-3 mt-2">
                    <h2 className="text-6xl font-black tracking-tighter text-slate-900">12,482</h2>
                    <span className="text-blue-600 font-bold text-sm">+120 today</span>
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <div className="px-4 py-2 bg-blue-50 rounded-full flex items-center gap-2 border border-blue-100">
                    <TrendingUp size={14} className="text-blue-600" />
                    <span className="text-xs font-bold text-blue-600">Top 2%</span>
                  </div>
                  <div className="px-4 py-2 bg-purple-50 rounded-full flex items-center gap-2 border border-purple-100">
                    <Award size={14} className="text-purple-600" />
                    <span className="text-xs font-bold text-purple-600">Elite Rank</span>
                  </div>
                </div>
                {/* Decorative Orbs */}
                <div className="absolute -right-16 -bottom-16 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />
                <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl" />
              </div>

              {/* Streak Card */}
              <div className="glass-panel p-8 rounded-[2.5rem] border border-white shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black">Daily Streak</span>
                  <h3 className="text-3xl font-black mt-1 text-slate-900">7 Days</h3>
                </div>
                <div className="flex justify-between items-end gap-1.5 h-16 mt-4">
                  {[30, 45, 25, 60, 40, 55].map((h, i) => (
                    <div key={i} className="w-full bg-blue-600 rounded-t-lg" style={{ height: `${h}%` }} />
                  ))}
                  <div className="w-full bg-purple-600 h-[75%] rounded-t-lg relative">
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2">
                      <Flame size={18} className="text-purple-600 fill-purple-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Badges Card */}
              <div className="glass-panel p-8 rounded-[2.5rem] border border-white shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black">Badges Earned</span>
                  <h3 className="text-3xl font-black mt-1 text-slate-900">24</h3>
                </div>
                <div className="flex -space-x-3 mt-6">
                  <div className="w-11 h-11 rounded-full bg-indigo-50 border-2 border-white flex items-center justify-center shadow-sm">
                    <Star size={18} className="text-indigo-600" />
                  </div>
                  <div className="w-11 h-11 rounded-full bg-purple-50 border-2 border-white flex items-center justify-center shadow-sm">
                    <Zap size={18} className="text-purple-600" />
                  </div>
                  <div className="w-11 h-11 rounded-full bg-blue-50 border-2 border-white flex items-center justify-center shadow-sm">
                    <Shield size={18} className="text-blue-600" />
                  </div>
                  <div className="w-11 h-11 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[11px] font-black text-slate-500 shadow-sm">
                    +21
                  </div>
                </div>
              </div>
            </section>

            {/* Interaction & Formula Grid */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Action Panel */}
              <div className="lg:col-span-1 space-y-4">
                <h4 className="text-lg font-bold px-2 text-slate-900">Engage Kinetic</h4>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: <LogIn size={24} />, label: "Daily Login", points: "+10", color: "text-blue-600", bg: "bg-blue-50" },
                    { icon: <Leaf size={24} />, label: "Easy Task", points: "+25", color: "text-emerald-600", bg: "bg-emerald-50" },
                    { icon: <Dumbbell size={24} />, label: "Medium Task", points: "+50", color: "text-orange-600", bg: "bg-orange-50" },
                    { icon: <Gem size={24} />, label: "Hard Task", points: "+100", color: "text-purple-600", bg: "bg-purple-50" },
                  ].map((action, i) => (
                    <button 
                      key={i}
                      className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center gap-3 transition-all hover:-translate-y-1 hover:shadow-md active:scale-95 group"
                    >
                      <div className={`w-14 h-14 rounded-2xl ${action.bg} flex items-center justify-center ${action.color} group-hover:bg-current group-hover:text-white transition-colors`}>
                        {action.icon}
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-bold text-slate-900">{action.label}</p>
                        <p className={`${action.color} font-black text-sm mt-0.5`}>{action.points}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Formula Visualizer */}
              <div className="lg:col-span-2 glass-panel p-10 rounded-[2.5rem] border border-white shadow-sm overflow-hidden relative">
                <div className="flex justify-between items-start mb-12">
                  <div>
                    <h4 className="text-2xl font-black text-slate-900">Formula Visualizer</h4>
                    <p className="text-sm text-slate-500 font-medium mt-1">The logic behind your kinetics</p>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shadow-sm">
                    <FunctionsIcon />
                  </div>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-4 relative py-10">
                  {/* Connector Line */}
                  <div className="absolute top-1/2 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500/5 via-blue-500/20 to-blue-500/5 -translate-y-1/2 hidden md:block" />
                  
                  {/* Base */}
                  <div className="relative z-10 bg-white p-6 rounded-3xl border border-blue-100 shadow-sm text-center w-full md:w-36 group">
                    <p className="text-[10px] uppercase font-black text-slate-400 mb-2">Base</p>
                    <p className="text-3xl font-black text-slate-900">100</p>
                    <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] py-2 px-3 rounded-xl whitespace-nowrap z-20 font-bold">
                      Defined by task difficulty
                    </div>
                  </div>

                  <div className="text-slate-300 font-black text-2xl z-10 bg-white/50 px-2">×</div>

                  {/* Multiplier */}
                  <div className="relative z-10 bg-white p-6 rounded-3xl border border-purple-100 shadow-sm text-center w-full md:w-36 group">
                    <p className="text-[10px] uppercase font-black text-slate-400 mb-2">Multiplier</p>
                    <p className="text-3xl font-black text-purple-600">x1.5</p>
                    <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] py-2 px-3 rounded-xl whitespace-nowrap z-20 font-bold">
                      7-Day Streak Bonus
                    </div>
                  </div>

                  <div className="text-slate-300 font-black text-2xl z-10 bg-white/50 px-2">+</div>

                  {/* Bonus */}
                  <div className="relative z-10 bg-white p-6 rounded-3xl border border-indigo-100 shadow-sm text-center w-full md:w-36 group">
                    <p className="text-[10px] uppercase font-black text-slate-400 mb-2">Bonus</p>
                    <p className="text-3xl font-black text-indigo-600">+20</p>
                    <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] py-2 px-3 rounded-xl whitespace-nowrap z-20 font-bold">
                      MVP Level Perk
                    </div>
                  </div>

                  <div className="md:px-6 py-3 bg-blue-600 text-white rounded-2xl font-black text-2xl z-10 flex items-center gap-3 shadow-lg shadow-blue-500/20">
                    <span>=</span>
                    <span>170</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Activity Log */}
            <section className="space-y-6">
              <div className="flex justify-between items-end px-2">
                <div>
                  <h4 className="text-2xl font-black text-slate-900">Activity Log</h4>
                  <p className="text-sm text-slate-500 font-medium mt-1">Real-time reward allocation</p>
                </div>
                <button className="text-sm font-bold text-blue-600 hover:underline" onClick={() => setActiveTab("Activity")}>View All</button>
              </div>
              
              <div className="glass-panel rounded-[2.5rem] border border-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-100/50">
                      <tr>
                        <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-black text-slate-400">Timestamp</th>
                        <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-black text-slate-400">Action</th>
                        <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-black text-slate-400 text-right">Points</th>
                        <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-black text-slate-400 text-center">Logic</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { time: "Today, 14:22", action: "Sustainable Commute", points: "+85", icon: <Leaf size={16} />, color: "text-emerald-600", bg: "bg-emerald-50" },
                        { time: "Today, 09:05", action: "Morning Core Check-in", points: "+10", icon: <LogIn size={16} />, color: "text-blue-600", bg: "bg-blue-50" },
                        { time: "Yesterday, 18:40", action: "Major Infrastructure Audit", points: "+210", icon: <Gem size={16} />, color: "text-purple-600", bg: "bg-purple-50" },
                      ].map((row, i) => (
                        <tr key={i} className="hover:bg-white/50 transition-colors group">
                          <td className="px-8 py-6 text-sm text-slate-500 font-medium">{row.time}</td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-xl ${row.bg} flex items-center justify-center ${row.color} shadow-sm`}>
                                {row.icon}
                              </div>
                              <span className="text-sm font-bold text-slate-900">{row.action}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-right font-black text-blue-600">{row.points}</td>
                          <td className="px-8 py-6 text-center">
                            <div className="group/help relative inline-block">
                              <HelpCircle className="text-slate-300 cursor-help hover:text-blue-600 transition-colors" size={20} />
                              <div className="invisible group-hover/help:visible absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-56 p-4 bg-slate-900 text-white text-[11px] rounded-2xl shadow-2xl z-30 leading-relaxed text-left border border-white/10">
                                <p className="font-black mb-2 text-blue-400 uppercase tracking-wider">Point Breakdown</p>
                                <div className="space-y-1 font-medium">
                                  <div className="flex justify-between"><span>Base:</span> <span>50</span></div>
                                  <div className="flex justify-between"><span>Streak (1.5x):</span> <span>+25</span></div>
                                  <div className="flex justify-between"><span>Eco-Bonus:</span> <span>+10</span></div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        );
      case "Leaderboard":
        return (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
              <div>
                <h4 className="text-2xl font-black text-slate-900">Global Leaderboard</h4>
                <p className="text-sm text-slate-500 font-medium mt-1">Top kinetic explorers this season</p>
              </div>
              
              <div className="flex flex-wrap items-center gap-3">
                {/* Time Filter */}
                <div className="p-1 bg-slate-100 rounded-2xl flex gap-1">
                  {["This Week", "This Month", "All Time"].map((period) => (
                    <button
                      key={period}
                      onClick={() => setTimeFilter(period)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        timeFilter === period 
                        ? "bg-white text-blue-600 shadow-sm" 
                        : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>

                {/* Category Filter */}
                <div className="relative group">
                  <button className="px-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 flex items-center gap-2 hover:border-blue-200 transition-colors shadow-sm">
                    <Filter size={14} className="text-slate-400" />
                    <span>{categoryFilter}</span>
                    <ChevronDown size={14} className="text-slate-400" />
                  </button>
                  <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 p-2">
                    {["All Categories", "Sustainable", "Infrastructure", "Community", "Resource"].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategoryFilter(cat)}
                        className={`w-full text-left px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                          categoryFilter === cat 
                          ? "bg-blue-50 text-blue-600" 
                          : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-[2.5rem] border border-white shadow-sm overflow-hidden">
              <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-slate-100 bg-blue-50/30">
                {[
                  { rank: 2, name: "Sarah Jenkins", points: "14,205", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" },
                  { rank: 1, name: "Alex Thorne", points: "15,482", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100", featured: true },
                  { rank: 3, name: "Marcus Chen", points: "13,890", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100" },
                ].sort((a, b) => a.rank - b.rank).map((user, i) => (
                  <div key={i} className={`p-6 rounded-3xl flex flex-col items-center text-center gap-3 ${user.featured ? 'bg-white shadow-md border border-blue-100 scale-105 z-10' : 'bg-white/50'}`}>
                    <div className="relative">
                      <img src={user.avatar} alt={user.name} className="w-16 h-16 rounded-full border-4 border-white shadow-sm" referrerPolicy="no-referrer" />
                      <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-white shadow-lg ${user.rank === 1 ? 'bg-amber-400' : user.rank === 2 ? 'bg-slate-300' : 'bg-orange-400'}`}>
                        {user.rank}
                      </div>
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{user.name}</p>
                      <p className="text-blue-600 font-black text-lg">{user.points}</p>
                    </div>
                  </div>
                ))}
              </div>
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-slate-100">
                  {[
                    { rank: 4, name: "Elena Rodriguez", points: "12,100", trend: "up" },
                    { rank: 5, name: "David Kim", points: "11,850", trend: "down" },
                    { rank: 6, name: "Priya Sharma", points: "11,200", trend: "up" },
                    { rank: 7, name: "Tom Wilson", points: "10,900", trend: "stable" },
                  ].map((user, i) => (
                    <tr key={i} className="hover:bg-white/50 transition-colors">
                      <td className="px-8 py-5 text-sm font-black text-slate-400 w-16">{user.rank}</td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                            <UserCircle size={20} />
                          </div>
                          <span className="text-sm font-bold text-slate-900">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-right font-black text-slate-900">{user.points}</td>
                      <td className="px-8 py-5 text-center w-24">
                        {user.trend === "up" ? <TrendingUp size={16} className="text-emerald-500 mx-auto" /> : <TrendingUp size={16} className="text-red-500 rotate-180 mx-auto" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-6">
              <Bolt size={40} />
            </div>
            <h4 className="text-2xl font-black text-slate-900">{activeTab}</h4>
            <p className="text-slate-500 mt-2">This section is currently under construction.</p>
            <button 
              onClick={() => setActiveTab("Dashboard")}
              className="mt-8 px-6 py-3 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20"
            >
              Back to Dashboard
            </button>
          </div>
        );
    }
  };

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {/* Sidebar */}
      <aside className="w-20 md:w-64 fixed left-0 top-0 h-full bg-slate-100 border-r border-slate-200 flex flex-col p-4 z-40">
        <div className="mb-10 px-2 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
            <Bolt className="text-white fill-white" size={20} />
          </div>
          <div className="hidden md:block">
            <h2 className="text-slate-900 font-bold text-sm tracking-tight">Kinetic Core</h2>
            <p className="text-slate-500 text-[10px] uppercase tracking-wider font-bold">Level 42 Explorer</p>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          {[
            { icon: <LayoutDashboard size={20} />, label: "Dashboard" },
            { icon: <Trophy size={20} />, label: "Leaderboard" },
            { icon: <Scale size={20} />, label: "Rules" },
            { icon: <History size={20} />, label: "Activity" },
            { icon: <FileText size={20} />, label: "API Docs" },
          ].map((item, i) => (
            <button 
              key={i}
              onClick={() => setActiveTab(item.label)}
              className={`flex items-center gap-4 px-3 py-3 rounded-2xl transition-all w-full text-left ${
                activeTab === item.label 
                ? "bg-white text-blue-600 shadow-sm font-bold" 
                : "text-slate-500 hover:text-blue-600 hover:bg-white/50"
              }`}
            >
              <div className="shrink-0">{item.icon}</div>
              <span className="hidden md:block text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-200">
          <button 
            onClick={() => setActiveTab("Settings")}
            className={`flex items-center gap-4 px-3 py-3 transition-all rounded-2xl w-full text-left ${
              activeTab === "Settings" 
              ? "bg-white text-blue-600 shadow-sm font-bold" 
              : "text-slate-500 hover:text-blue-600 hover:bg-white/50"
            }`}
          >
            <Settings size={20} />
            <span className="hidden md:block text-sm">Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-20 md:ml-64 min-h-screen flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/70 backdrop-blur-xl px-8 py-4 flex justify-between items-center border-b border-slate-200">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-black text-gradient tracking-tight">Luminous Kinetic</h1>
            <div className="hidden lg:flex items-center bg-slate-100 px-4 py-2 rounded-full gap-3 w-72 border border-slate-200/50">
              <Search className="text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search metrics..." 
                className="bg-transparent border-none text-xs focus:ring-0 w-full placeholder:text-slate-400 font-medium"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition-all">
              <Coins size={20} />
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-900">Alex Thorne</p>
                <p className="text-[10px] text-slate-500 font-bold">MVP Member</p>
              </div>
              <img 
                className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/10" 
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100" 
                alt="User profile"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="p-8 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dashboard Footer */}
        <footer className="w-full py-10 mt-auto flex flex-col items-center gap-4 px-8 border-t border-slate-200 bg-slate-50">
          <div className="flex gap-10">
            <a href="#" className="text-slate-400 hover:text-blue-600 transition-colors text-[10px] tracking-widest uppercase font-black">Privacy</a>
            <a href="#" className="text-slate-400 hover:text-blue-600 transition-colors text-[10px] tracking-widest uppercase font-black">Terms</a>
            <a href="#" className="text-slate-400 hover:text-blue-600 transition-colors text-[10px] tracking-widest uppercase font-black">Hackathon Badge</a>
          </div>
          <div className="text-sm font-bold text-slate-900">Luminous Kinetic</div>
          <p className="text-slate-400 text-[10px] tracking-widest uppercase font-bold">© 2024 Luminous Kinetic. Built for the Future.</p>
        </footer>

        {/* FAB */}
        <div className="fixed bottom-10 right-10 z-50">
          <button 
            onClick={() => setIsLogModalOpen(true)}
            className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-2xl shadow-blue-500/30 flex items-center justify-center hover:scale-110 active:scale-90 transition-transform group"
          >
            <Plus size={32} />
            <div className="absolute right-full mr-4 bg-slate-900 text-white text-[10px] font-black px-4 py-2 rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity shadow-xl">
              Log Activity
            </div>
          </button>
        </div>

        {/* Log Activity Modal */}
        <AnimatePresence>
          {isLogModalOpen && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsLogModalOpen(false)}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100"
              >
                <div className="p-10">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h3 className="text-3xl font-black text-slate-900">Log Activity</h3>
                      <p className="text-sm text-slate-500 font-medium mt-1">Record your kinetic contribution</p>
                    </div>
                    <button 
                      onClick={() => setIsLogModalOpen(false)}
                      className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
                    >
                      <Plus className="rotate-45" size={24} />
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-slate-400 tracking-widest px-1">Activity Type</label>
                      <select className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500/20">
                        <option>Sustainable Commute</option>
                        <option>Infrastructure Audit</option>
                        <option>Community Check-in</option>
                        <option>Resource Optimization</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-slate-400 tracking-widest px-1">Description</label>
                      <textarea 
                        placeholder="What did you achieve today?"
                        rows={3}
                        className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-300"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-wider mb-1">Potential Gain</p>
                        <p className="text-2xl font-black text-blue-600">+85 pts</p>
                      </div>
                      <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100">
                        <p className="text-[10px] font-black text-purple-400 uppercase tracking-wider mb-1">Multiplier</p>
                        <p className="text-2xl font-black text-purple-600">x1.5</p>
                      </div>
                    </div>

                    <button 
                      onClick={() => setIsLogModalOpen(false)}
                      className="w-full py-5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-black rounded-2xl shadow-xl shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      Commit Activity
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

// --- Landing Page Component ---

const LandingPage = ({ onEnterDashboard }: { onEnterDashboard: () => void }) => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="fixed top-0 z-50 w-full bg-white/70 backdrop-blur-xl border-b border-slate-200/50">
        <nav className="flex justify-between items-center px-6 py-4 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-10">
            <span className="text-2xl font-black text-gradient tracking-tight">
              Luminous Kinetic
            </span>
            <div className="hidden md:flex items-center gap-8">
              <button onClick={onEnterDashboard} className="text-slate-500 hover:text-blue-600 transition-colors font-medium">Dashboard</button>
              <a href="#" className="text-slate-500 hover:text-blue-600 transition-colors font-medium">Leaderboard</a>
              <a href="#" className="text-slate-500 hover:text-blue-600 transition-colors font-medium">Rules</a>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-500 hover:bg-blue-50 rounded-full transition-all">
              <Coins size={20} />
            </button>
            <button className="p-2 text-slate-500 hover:bg-blue-50 rounded-full transition-all">
              <UserCircle size={24} />
            </button>
          </div>
        </nav>
      </header>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 overflow-hidden">
          <div className="absolute inset-0 kinetic-mesh opacity-10 pointer-events-none" />
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 text-center px-6 max-w-5xl mx-auto"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-slate-100 text-blue-600 text-[10px] font-bold tracking-widest uppercase mb-8">
              Open Reward Infrastructure
            </span>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[1.1]">
              <span className="text-gradient">Build. Act. Earn. Compete.</span>
            </h1>
            <p className="text-lg md:text-2xl text-slate-600 max-w-3xl mx-auto mb-12 font-medium leading-relaxed">
              The first reward system where the rules are fully transparent and infinitely configurable. 
              Designed for teams who value visibility over black boxes.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button 
                onClick={onEnterDashboard}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 hover:scale-105 transition-transform flex items-center gap-2"
              >
                Start Building
                <Rocket size={20} />
              </button>
              <button className="px-8 py-4 bg-white text-slate-900 font-bold rounded-2xl border border-slate-200 hover:bg-slate-50 transition-colors flex items-center gap-2">
                Watch Demo
                <PlayCircle size={20} />
              </button>
            </div>
          </motion.div>

          {/* Dashboard Preview */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="mt-20 w-full max-w-6xl px-6 relative"
          >
            <div className="rounded-3xl overflow-hidden glass-panel border border-white shadow-2xl">
              <div className="flex items-center px-4 py-3 bg-slate-100/50 gap-2 border-b border-slate-200/50">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <div className="ml-4 px-3 py-1 bg-white rounded-lg text-[10px] font-mono text-slate-400">
                  kinetic-core-engine / main.yaml
                </div>
              </div>
              <div className="p-8 aspect-video md:aspect-[21/9] flex items-center justify-center bg-slate-900 overflow-hidden relative">
                <img 
                  className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" 
                  src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2070" 
                  alt="Code background"
                  referrerPolicy="no-referrer"
                />
                <div className="relative z-10 flex flex-col items-center justify-center gap-8 w-full max-w-md">
                  <div className="flex gap-6">
                    <div className="px-8 py-10 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 text-center min-w-[160px]">
                      <div className="text-4xl font-black text-white">420</div>
                      <div className="text-[10px] uppercase tracking-widest text-indigo-300 font-bold mt-1">Kinetix</div>
                    </div>
                    <div className="px-8 py-10 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 text-center min-w-[160px]">
                      <div className="text-4xl font-black text-white/50">+15</div>
                      <div className="text-[10px] uppercase tracking-widest text-white/30 font-bold mt-1">Bonus</div>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '66%' }}
                      transition={{ delay: 1, duration: 1.5 }}
                      className="h-full bg-gradient-to-r from-blue-400 to-purple-500" 
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="py-32 bg-slate-50 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-3 gap-10">
              {[
                {
                  icon: <Lightbulb className="text-blue-600" size={32} />,
                  title: "WHY: Clear Explanations",
                  desc: "No more hidden algorithms. Users understand exactly how they are measured and what they need to achieve to unlock the next tier.",
                  bg: "bg-blue-50"
                },
                {
                  icon: <VisibilityIcon />,
                  title: "HOW: Logic Visibility",
                  desc: "A real-time trace of every point awarded. Audit the system directly from the dashboard with complete cryptographic proof.",
                  bg: "bg-purple-50",
                  iconColor: "text-purple-600"
                },
                {
                  icon: <TuneIcon />,
                  title: "OPEN: Modifiable Rules",
                  desc: "Configurable YAML engines allow you to swap behaviors in seconds. Fork existing reward patterns or build your own from scratch.",
                  bg: "bg-indigo-50",
                  iconColor: "text-indigo-600"
                }
              ].map((feature, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ y: -10 }}
                  className="p-10 rounded-[2.5rem] bg-white shadow-sm border border-slate-100 transition-all"
                >
                  <div className={`w-16 h-16 rounded-2xl ${feature.bg} flex items-center justify-center mb-8`}>
                    <div className={feature.iconColor || "text-blue-600"}>{feature.icon}</div>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">{feature.title}</h3>
                  <p className="text-slate-600 leading-relaxed">
                    {feature.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Live Demo Section */}
        <section className="py-20 bg-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-12 p-10 rounded-[3rem] bg-slate-50 border border-slate-200/50">
              <div className="flex flex-col gap-2 shrink-0">
                <span className="text-[10px] font-bold text-blue-600 tracking-widest uppercase">Live Demo System</span>
                <h2 className="text-4xl font-black tracking-tight text-slate-900">Experience the Logic Flow</h2>
              </div>
              
              <div className="flex flex-1 items-center gap-6 md:gap-12 justify-center w-full">
                <div className="relative">
                  <button className="group p-8 bg-white rounded-full shadow-xl hover:shadow-2xl transition-all active:scale-90">
                    <MousePointer2 className="text-purple-600" size={32} />
                  </button>
                  <div className="absolute -top-4 -right-4 w-12 h-12 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-black shadow-lg">
                    +50
                  </div>
                </div>
                
                <ArrowRight className="text-slate-300" size={24} />
                
                <div className="flex flex-col gap-3 w-full max-w-[200px]">
                  <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 w-3/4" />
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 tracking-wider">
                    <span>PROGRESS</span>
                    <span>75%</span>
                  </div>
                </div>
                
                <ArrowRight className="text-slate-300" size={24} />
                
                <div className="bg-slate-900 p-6 rounded-2xl font-mono text-[11px] text-emerald-400 w-full max-w-[280px] shadow-inner border border-white/5">
                  <div className="opacity-40 mb-1">[09:41:02] ACTION_COMMIT</div>
                  <div className="mb-1">&gt; USER_01 -&gt; EARN(50)</div>
                  <div className="text-white">&gt; SIG: valid_0x4f...</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex flex-col items-center md:items-start gap-4">
            <span className="text-lg font-bold text-slate-900">Luminous Kinetic</span>
            <p className="text-[10px] tracking-widest uppercase text-slate-400 font-semibold">
              © 2024 Luminous Kinetic. Built for the Future.
            </p>
          </div>
          
          <div className="flex items-center gap-10">
            <a href="#" className="text-[10px] tracking-widest uppercase text-slate-500 font-bold hover:text-purple-600 transition-colors">Privacy</a>
            <a href="#" className="text-[10px] tracking-widest uppercase text-slate-500 font-bold hover:text-purple-600 transition-colors">Terms</a>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <CheckCircle2 size={14} />
              <span className="text-[10px] tracking-widest uppercase font-black">Hackathon Badge</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// --- Main App Component ---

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
          transition={{ duration: 0.5 }}
        >
          <LandingPage onEnterDashboard={() => setView('dashboard')} />
        </motion.div>
      ) : (
        <motion.div 
          key="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Dashboard />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
