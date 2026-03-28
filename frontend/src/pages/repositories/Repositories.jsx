import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Github, GitBranch, CheckCircle2, Plus, Search, ExternalLink,
  Database, Loader, RefreshCw, ShieldCheck, ShieldAlert, Activity,
  Lock, X, Zap, ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const CONNECTED_REPOS = [
  { id: 1, name: 'fixer-ai-core', full: 'org/fixer-ai-core', lang: 'Python', stars: 341, status: 'safe', bugs: 2, lastScan: '10m ago', private: false },
  { id: 2, name: 'frontend-dashboard', full: 'org/frontend-dashboard', lang: 'TypeScript', stars: 128, status: 'medium', bugs: 8, lastScan: '2h ago', private: false },
  { id: 3, name: 'payment-gateway', full: 'org/payment-gateway', lang: 'Go', stars: 89, status: 'critical', bugs: 14, lastScan: '1d ago', private: true },
  { id: 4, name: 'auth-service', full: 'org/auth-service', lang: 'Rust', stars: 55, status: 'safe', bugs: 0, lastScan: '5m ago', private: true },
];

const BROWSABLE_REPOS = [
  { name: 'api-gateway', lang: 'Node.js', stars: 203, private: false },
  { name: 'ml-pipeline', lang: 'Python', stars: 89, private: false },
  { name: 'mobile-client', lang: 'Kotlin', stars: 44, private: true },
];

const LANG_COLORS = {
  Python: '#3B82F6',
  TypeScript: '#8B5CF6',
  Go: '#22D3EE',
  Rust: '#F97316',
  'Node.js': '#22C55E',
  Kotlin: '#A855F7',
};

const statusProps = (status) => ({
  safe: { dot: 'bg-green-500', text: 'text-green-400', label: 'Healthy' },
  medium: { dot: 'bg-yellow-500', text: 'text-yellow-400', label: 'Warnings' },
  critical: { dot: 'bg-red-500 animate-pulse', text: 'text-red-400', label: 'Critical' },
})[status] || { dot: 'bg-slate-500', text: 'text-slate-400', label: 'Unknown' };

const Repositories = () => {
  const [githubConnected, setGithubConnected] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);

  const handleConnect = () => {
    setConnecting(true);
    setTimeout(() => {
      setGithubConnected(true);
      setConnecting(false);
    }, 2000);
  };

  const filtered = CONNECTED_REPOS.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto w-full pb-12 px-6 space-y-8">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-start justify-between gap-4 pt-2"
      >
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Repositories</h1>
          <p className="text-slate-400 text-sm mt-1">Connect and manage repositories for AI-powered vulnerability scanning.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-[0_0_20px_rgba(37,99,235,0.35)] hover:shadow-[0_0_30px_rgba(37,99,235,0.55)] hover:-translate-y-0.5 transition-all"
        >
          <Plus size={16} /> Connect Repository
        </button>
      </motion.div>

      {/* GitHub OAuth Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.05 }}
        className={`glass-panel rounded-2xl p-5 border flex flex-wrap items-center gap-4 ${
          githubConnected ? 'border-emerald-500/20 bg-emerald-500/[0.03]' : 'border-white/10'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${githubConnected ? 'bg-emerald-500/10' : 'bg-white/5'}`}>
            <Github size={20} className={githubConnected ? 'text-emerald-400' : 'text-slate-400'} />
          </div>
          <div>
            <p className="font-bold text-white text-sm">{githubConnected ? 'GitHub Integration Active' : 'Connect GitHub'}</p>
            <p className="text-xs text-slate-400">{githubConnected ? 'org/fixer-ai-engine · 4 repositories synced' : 'Authorize Fixer AI to access your repositories'}</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          {githubConnected ? (
            <>
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Syncing
              </span>
              <button
                onClick={() => setGithubConnected(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-colors"
              >
                Disconnect
              </button>
            </>
          ) : (
            <button
              onClick={handleConnect}
              disabled={connecting}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-white text-black font-bold text-sm hover:bg-slate-100 transition-all disabled:opacity-70"
            >
              {connecting ? <Loader size={14} className="animate-spin" /> : <Github size={14} />}
              {connecting ? 'Authorizing...' : 'Authorize GitHub'}
            </button>
          )}
        </div>
      </motion.div>

      {/* Connected Repositories */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Database size={18} className="text-blue-400" /> Connected Repositories
            <span className="text-xs font-bold bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full ml-1">{CONNECTED_REPOS.length}</span>
          </h2>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Filter repositories..."
              className="bg-white/5 border border-white/10 rounded-lg pl-8 pr-4 py-2 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-blue-500/50 transition-all w-56"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((repo, i) => {
            const sp = statusProps(repo.status);
            return (
              <motion.div
                key={repo.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ y: -4 }}
                className={`glass-panel rounded-2xl p-5 border border-white/5 hover:border-white/20 transition-all cursor-pointer group relative overflow-hidden ${
                  repo.status === 'critical' ? 'border-red-500/20' : ''
                }`}
              >
                {/* Status glow */}
                <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full blur-[50px] opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity ${
                  repo.status === 'safe' ? 'bg-green-500' : repo.status === 'critical' ? 'bg-red-500' : 'bg-yellow-500'
                }`} />

                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-bold text-white text-sm">
                      {repo.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                        {repo.name}
                        {repo.private && <Lock size={11} className="text-slate-500" />}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">{repo.full}</p>
                    </div>
                  </div>
                  <div className={`flex items-center gap-1.5 text-xs font-bold ${sp.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${sp.dot}`} />
                    {sp.label}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[
                    { label: 'Lang', value: repo.lang, color: LANG_COLORS[repo.lang] },
                    { label: 'Bugs', value: repo.bugs, color: repo.bugs === 0 ? '#22C55E' : repo.bugs > 10 ? '#EF4444' : '#F59E0B' },
                    { label: 'Stars', value: repo.stars, color: '#F59E0B' },
                  ].map(stat => (
                    <div key={stat.label} className="bg-black/30 border border-white/5 rounded-lg p-2.5 text-center">
                      <div className="text-[10px] text-slate-600 uppercase tracking-widest font-bold mb-1">{stat.label}</div>
                      <div className="text-sm font-bold font-mono" style={{ color: stat.color }}>{stat.value}</div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Activity size={11} /> Scanned {repo.lastScan}
                  </span>
                  <Link to="/scan">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold hover:bg-blue-500/20 transition-colors">
                      <Zap size={11} /> Scan Now
                    </button>
                  </Link>
                </div>
              </motion.div>
            );
          })}

          {/* Add new card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: filtered.length * 0.07 }}
            whileHover={{ y: -4 }}
            onClick={() => setShowModal(true)}
            className="glass-panel rounded-2xl p-5 border border-dashed border-white/10 hover:border-blue-500/40 transition-all cursor-pointer flex flex-col items-center justify-center gap-3 min-h-[200px] group"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
              <Plus size={22} className="text-blue-400" />
            </div>
            <p className="text-sm font-bold text-slate-400 group-hover:text-white transition-colors">Connect Repository</p>
            <p className="text-xs text-slate-600 text-center">Import from GitHub, GitLab, or paste URL</p>
          </motion.div>
        </div>
      </div>

      {/* Available Repositories */}
      {githubConnected && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Github size={18} className="text-slate-400" /> Available from GitHub
          </h2>
          <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
            <div className="divide-y divide-white/5">
              {BROWSABLE_REPOS.map((repo, i) => (
                <motion.div
                  key={repo.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-white">
                      {repo.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                        {repo.name}
                        {repo.private && <Lock size={10} className="text-slate-600" />}
                      </p>
                      <p className="text-[10px] text-slate-600 font-mono">{repo.lang} · ⭐ {repo.stars}</p>
                    </div>
                  </div>
                  <button className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 text-xs font-bold transition-colors">
                    <Plus size={12} /> Add
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Connect Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md glass-panel rounded-2xl border border-white/10 p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-white">Connect Repository</h3>
                <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white p-1 rounded hover:bg-white/10 transition-colors">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleConnect}
                  className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-white font-semibold text-sm transition-all group"
                >
                  <Github size={20} />
                  <div className="text-left">
                    <p className="font-bold">GitHub</p>
                    <p className="text-xs text-slate-400">OAuth via github.com</p>
                  </div>
                  <ArrowRight size={16} className="ml-auto text-slate-500 group-hover:text-white transition-colors" />
                </button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5" /></div>
                  <div className="relative text-center"><span className="px-3 bg-[#111827] text-slate-600 text-xs">or paste URL</span></div>
                </div>

                <div className="flex gap-2">
                  <input
                    placeholder="https://github.com/org/repo"
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-blue-500/50 transition-all font-mono"
                  />
                  <button className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all">
                    Add
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Repositories;