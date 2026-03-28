import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Terminal, ShieldAlert, GitBranch, CheckCircle2, Zap, ArrowRight, Play, AlertTriangle, TrendingDown, Bug, Activity, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

// ── Data ─────────────────────────────────────────────────────────────────────
const weeklyData = [40, 30, 20, 27, 18, 23, 34];
const criticalData = [4, 3, 2, 5, 1, 0, 2];
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const repos = [
  { name: 'core-backend', status: 'critical', bugs: 12, lastScan: '10m ago', lang: 'Python' },
  { name: 'frontend-web', status: 'safe', bugs: 0, lastScan: '1h ago', lang: 'TypeScript' },
  { name: 'auth-service', status: 'medium', bugs: 4, lastScan: '2h ago', lang: 'Go' },
];

const recentAlerts = [
  { severity: 'Critical', title: 'SQL Injection', file: 'auth/login.py:42', time: '2m ago' },
  { severity: 'High', title: 'Hardcoded JWT Secret', file: 'api/users.py:14', time: '18m ago' },
  { severity: 'Medium', title: 'Prototype Pollution', file: 'utils/formatter.js:88', time: '1h ago' },
];

const terminalLogs = [
  { text: 'Initializing AI scan engine...', color: 'text-slate-400' },
  { text: 'Cloning repository core-backend...', color: 'text-slate-400' },
  { text: 'Analyzing dependency tree...', color: 'text-slate-400' },
  { text: 'Detecting OWASP vulnerabilities...', color: 'text-blue-400' },
  { text: 'Found SQL Injection in auth/login.py:42', color: 'text-red-400' },
  { text: 'AI patch generated successfully.', color: 'text-emerald-400' },
  { text: 'Scan complete — 12 issues found.', color: 'text-yellow-400' },
];

const statCards = [
  { label: 'Active Threats', value: '16', icon: ShieldAlert, color: 'red', trend: '-2 today', up: false },
  { label: 'AI Fixes Applied', value: '204', icon: Zap, color: 'blue', trend: '+8 today', up: true },
  { label: 'Repos Monitored', value: '3', icon: GitBranch, color: 'purple', trend: 'All synced', up: true },
  { label: 'Scans This Week', value: '47', icon: Activity, color: 'emerald', trend: '+12 vs last', up: true },
];

// ── Mini SVG Sparkline ────────────────────────────────────────────────────────
const Sparkline = ({ data, color = '#3B82F6', fill = '#3B82F620' }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 200;
  const h = 60;
  const pad = 4;
  const points = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return `${x},${y}`;
  });
  const pathD = `M ${points.join(' L ')}`;
  const areaD = `M ${points[0]} L ${points.join(' L ')} L ${points[points.length-1].split(',')[0]},${h} L ${points[0].split(',')[0]},${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full" preserveAspectRatio="none">
      <path d={areaD} fill={fill} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ── Component ─────────────────────────────────────────────────────────────────
const Dashboard = () => {
  const [scanProgress, setScanProgress] = useState(0);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const progressTimer = setInterval(() => {
      setScanProgress(p => {
        if (p >= 72) { clearInterval(progressTimer); return 72; }
        return p + 1;
      });
    }, 50);

    let logIndex = 0;
    const logTimer = setInterval(() => {
      if (logIndex < terminalLogs.length) {
        setLogs(prev => [...prev, terminalLogs[logIndex]]);
        logIndex++;
      } else {
        clearInterval(logTimer);
      }
    }, 700);

    return () => {
      clearInterval(progressTimer);
      clearInterval(logTimer);
    };
  }, []);

  return (
    <div className="w-full pb-10 space-y-5">

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`relative overflow-hidden glass-panel p-5 rounded-2xl border border-white/[0.05] hover:border-white/10 transition-all group`}
          >
            <div className={`absolute -top-8 -right-8 w-24 h-24 bg-${card.color}-500/10 rounded-full blur-2xl group-hover:bg-${card.color}-500/20 transition-all`} />
            <div className={`w-9 h-9 rounded-xl bg-${card.color}-500/10 border border-${card.color}-500/20 flex items-center justify-center mb-3`}>
              <card.icon size={17} className={`text-${card.color}-400`} />
            </div>
            <div className="text-3xl font-black text-white font-mono">{card.value}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">{card.label}</div>
            <div className={`flex items-center gap-1 mt-2 text-[11px] font-bold ${card.up ? 'text-emerald-400' : 'text-red-400'}`}>
              {card.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />} {card.trend}
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Middle Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Vulnerability Trend Chart (pure SVG) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-white/[0.05]"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white">Vulnerability Trends (7d)</h2>
            <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest">
              <span className="flex items-center gap-1.5 text-blue-400"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />Total</span>
              <span className="flex items-center gap-1.5 text-red-400"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" />Critical</span>
            </div>
          </div>

          {/* SVG Chart */}
          <div className="h-[160px] relative">
            <div className="absolute inset-0">
              <Sparkline data={weeklyData} color="#3B82F6" fill="rgba(59,130,246,0.12)" />
            </div>
            <div className="absolute inset-0 opacity-60">
              <Sparkline data={criticalData} color="#EF4444" fill="rgba(239,68,68,0.05)" />
            </div>
            {/* Day labels */}
            <div className="absolute bottom-0 left-0 right-0 flex justify-between px-1">
              {days.map(d => (
                <span key={d} className="text-[9px] text-slate-600 font-mono">{d}</span>
              ))}
            </div>
          </div>

          {/* Bar summary underneath */}
          <div className="flex items-end gap-2 mt-4 h-10">
            {weeklyData.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-blue-500/40 rounded-sm transition-all"
                  style={{ height: `${(v / Math.max(...weeklyData)) * 100}%` }}
                />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Scan Progress */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-panel p-5 rounded-2xl border border-white/[0.05] flex flex-col items-center justify-center gap-4"
        >
          <h2 className="text-sm font-bold text-white self-start">Live Scan</h2>

          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#1E293B" strokeWidth="7" />
              <circle
                cx="50" cy="50" r="42" fill="none"
                stroke="url(#dash-gradient)" strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="264"
                strokeDashoffset={264 - (264 * scanProgress) / 100}
                style={{ transition: 'stroke-dashoffset 0.4s ease-out' }}
              />
              <defs>
                <linearGradient id="dash-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-white font-mono">{scanProgress}%</span>
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Scanning</span>
            </div>
          </div>

          <div className="w-full space-y-2 text-xs">
            {[
              { label: 'Files Scanned', val: `${Math.floor(scanProgress * 2.4)}/171` },
              { label: 'Issues Found', val: '12' },
              { label: 'AI Patches', val: '8 ready' },
            ].map(item => (
              <div key={item.label} className="flex justify-between text-slate-400">
                <span>{item.label}</span>
                <span className="font-mono font-bold text-slate-300">{item.val}</span>
              </div>
            ))}
          </div>

          <Link to="/scan" className="w-full">
            <button className="w-full py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/20 text-blue-400 text-xs font-bold transition-all flex items-center justify-center gap-2">
              <Play size={11} /> Run New Scan
            </button>
          </Link>
        </motion.div>
      </div>

      {/* ── Bottom Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Recent Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-panel rounded-2xl border border-white/[0.05] overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-white/[0.05] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle size={14} className="text-yellow-400" />
              <span className="text-sm font-bold text-white">Recent Alerts</span>
              <span className="px-1.5 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold">3</span>
            </div>
            <Link to="/bugs" className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 transition-colors">
              View all <ArrowRight size={11} />
            </Link>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {recentAlerts.map((alert, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.07 }}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/[0.02] transition-colors"
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  alert.severity === 'Critical' ? 'bg-red-500/10 border border-red-500/20' :
                  alert.severity === 'High' ? 'bg-orange-500/10 border border-orange-500/20' :
                  'bg-yellow-500/10 border border-yellow-500/20'
                }`}>
                  <Bug size={13} className={
                    alert.severity === 'Critical' ? 'text-red-400' :
                    alert.severity === 'High' ? 'text-orange-400' : 'text-yellow-400'
                  } />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black uppercase tracking-wider ${
                      alert.severity === 'Critical' ? 'text-red-400' :
                      alert.severity === 'High' ? 'text-orange-400' : 'text-yellow-400'
                    }`}>{alert.severity}</span>
                    <span className="text-[10px] text-slate-600">{alert.time}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-200 truncate">{alert.title}</p>
                  <p className="text-[10px] text-slate-600 font-mono truncate">{alert.file}</p>
                </div>
                <Link to="/bugs/1">
                  <div className="p-1.5 rounded-lg bg-white/[0.04] text-slate-600 hover:text-white hover:bg-white/10 transition-colors">
                    <ArrowRight size={12} />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="px-5 py-3 border-t border-white/[0.04]">
            <Link to="/bugs">
              <button className="w-full py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] text-slate-400 hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-2">
                <ShieldAlert size={12} /> View All Threats
              </button>
            </Link>
          </div>
        </motion.div>

        {/* Terminal + Repos */}
        <div className="space-y-5">

          {/* Connected Repos Mini */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="glass-panel rounded-2xl border border-white/[0.05] overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-white/[0.05] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitBranch size={14} className="text-blue-400" />
                <span className="text-sm font-bold text-white">Active Repositories</span>
              </div>
              <Link to="/repositories" className="text-xs text-blue-400 hover:text-blue-300 font-semibold transition-colors">Manage</Link>
            </div>
            <div className="divide-y divide-white/[0.04]">
              {repos.map((repo, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${
                    repo.status === 'safe' ? 'bg-green-500' :
                    repo.status === 'medium' ? 'bg-yellow-500' : 'bg-red-500 animate-pulse'
                  }`} />
                  <span className="text-sm font-semibold text-slate-300 flex-1 truncate">{repo.name}</span>
                  <span className="text-[10px] font-mono text-slate-600">{repo.lastScan}</span>
                  <span className={`text-sm font-black font-mono ${
                    repo.bugs === 0 ? 'text-green-400' : repo.bugs > 8 ? 'text-red-400' : 'text-yellow-400'
                  }`}>{repo.bugs}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Terminal */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-panel rounded-2xl border border-white/[0.05] overflow-hidden"
          >
            <div className="px-4 py-3 bg-[#0A0E17] border-b border-white/[0.05] flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
              </div>
              <Terminal size={12} className="text-slate-600 mx-1" />
              <span className="text-xs font-mono text-slate-500">scan_log.sh</span>
              <span className="ml-auto flex items-center gap-1 text-[9px] font-bold text-emerald-400 uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Live
              </span>
            </div>
            <div className="p-4 bg-[#070B12] font-mono text-xs space-y-1.5" style={{ minHeight: 130 }}>
              <div className="text-slate-700 mb-2">
                <span className="text-pink-500">root@fixer</span>:<span className="text-blue-500">/scan</span>$ ./run.sh
              </div>
              {logs.map((log, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`flex items-start gap-2 ${log.color}`}
                >
                  <span className="text-teal-600 shrink-0">›</span>
                  <span>{log.text}</span>
                </motion.div>
              ))}
              {logs.length < terminalLogs.length && (
                <div className="flex gap-2 text-slate-600">
                  <span className="text-teal-600">›</span>
                  <span className="w-1.5 h-3.5 bg-slate-600 animate-pulse inline-block" />
                </div>
              )}
            </div>
          </motion.div>

        </div>
      </div>

      {/* ── CTA Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="glass-panel p-5 rounded-2xl border border-blue-500/15 bg-blue-500/[0.02] relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/[0.04] to-purple-500/[0.06] pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(59,130,246,0.35)]">
              <Zap size={20} />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Auto-fix {recentAlerts.length} vulnerabilities with AI</h3>
              <p className="text-xs text-slate-400 mt-0.5">Fixer AI generates, reviews and applies patches automatically.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/code-fixer">
              <button className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:-translate-y-0.5 transition-all flex items-center gap-2">
                <Zap size={14} /> Launch AI Code Fixer
              </button>
            </Link>
            <Link to="/workspace">
              <button className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-slate-300 font-semibold text-sm transition-all flex items-center gap-2">
                <CheckCircle2 size={14} /> AI Workspace
              </button>
            </Link>
          </div>
        </div>
      </motion.div>

    </div>
  );
};

export default Dashboard;
