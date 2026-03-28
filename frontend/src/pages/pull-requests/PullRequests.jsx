import React from 'react';
import { motion } from 'framer-motion';
import { GitPullRequest, CheckCircle2, GitMerge, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const PullRequests = () => {
  const prs = [
    { id: '#43', title: 'fix: resolve SQL injection vulnerability', repo: 'backend-api', status: 'Pending Review', type: 'critical', time: '2 hours ago' },
    { id: '#42', title: 'refactor: parameterized query implementation', repo: 'auth-service', status: 'Merged', type: 'high', time: '1 day ago' },
    { id: '#41', title: 'security: sanitize all inputs', repo: 'go-microservice', status: 'Merged', type: 'medium', time: '3 days ago' }
  ];

  return (
    <div className="max-w-6xl mx-auto w-full pb-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold font-[Space_Grotesk] tracking-tight text-white mb-1">Auto-Fix Pull Requests</h2>
          <p className="text-slate-400 font-medium text-sm">Review, approve, and merge AI-generated security patches.</p>
        </div>
        <Link to="/workspace">
          <button className="bg-[#111827] border border-white/10 hover:bg-white/5 text-white px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 transition-all">
            <GitPullRequest size={18} /> View Open PRs
          </button>
        </Link>
      </div>

      <div className="space-y-4">
        {prs.map((pr, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={pr.id} 
            className="glass-panel p-5 rounded-2xl relative overflow-hidden group border border-white/5 hover:border-white/20 transition-all cursor-pointer hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 blur-[50px] pointer-events-none opacity-20 ${pr.status === 'Merged' ? 'bg-purple-500' : 'bg-blue-500'}`}></div>
            
            <div className="flex items-center justify-between relative z-10">
              <div className="flex gap-4 items-center">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shadow-lg ${
                  pr.status === 'Merged' 
                    ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' 
                    : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                }`}>
                  {pr.status === 'Merged' ? <GitMerge size={20} /> : <GitPullRequest size={20} />}
                </div>
                
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                    {pr.title} 
                    <span className="text-xs font-mono text-slate-500 bg-white/5 px-2 py-0.5 rounded border border-white/5">{pr.id}</span>
                  </h3>
                  <div className="flex items-center gap-3 text-sm text-slate-400 font-medium">
                    <span className="text-slate-300 font-code px-2 py-0.5 rounded bg-black/40 border border-white/5 text-xs">{pr.repo}</span>
                    <span className="flex items-center gap-1"><Clock size={12}/> Opened {pr.time} by <strong className="text-blue-400">Fixer AI</strong></span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {pr.status === 'Pending Review' ? (
                  <Link to="/workspace">
                    <button className="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm rounded-lg flex items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.4)] transition-all hover:scale-105">
                      Review <ArrowRight size={16} />
                    </button>
                  </Link>
                ) : (
                  <div className="flex items-center gap-2 px-4 py-2 bg-[#111827] border border-white/5 rounded-lg text-sm font-bold text-slate-400">
                    <CheckCircle2 size={16} className="text-purple-400" /> Merged
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default PullRequests;