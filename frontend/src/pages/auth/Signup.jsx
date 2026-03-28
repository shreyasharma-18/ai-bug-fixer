import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, User, ArrowRight, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';

const Signup = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate secure network delay for UI polish
    setTimeout(() => {
      setIsLoading(false);
      if (onLogin) onLogin();
      navigate('/dashboard');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center p-4 relative overflow-hidden font-['Inter']">
      
      {/* Background Neural Network Glows / Grid */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
      <div className="absolute top-[10%] right-[20%] w-[30vw] h-[30vw] min-w-[300px] min-h-[300px] bg-teal-600/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>
      <div className="absolute bottom-[20%] left-[20%] w-[25vw] h-[25vw] min-w-[250px] min-h-[250px] bg-blue-600/10 rounded-full blur-[100px] mix-blend-screen pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="w-full max-w-[420px] glass-panel border border-white/10 rounded-2xl p-8 relative z-10 shadow-[0_0_50px_rgba(34,211,238,0.1)]"
      >
        
        {/* Animated Security Line */}
        <div className="absolute top-0 left-0 right-0 h-1 overflow-hidden rounded-t-2xl">
           <div className="w-full h-full bg-gradient-to-r from-transparent via-teal-500 to-transparent absolute -left-full animate-[scanning_3s_ease-in-out_infinite]"></div>
        </div>

        <div className="flex flex-col items-center mb-8 relative z-10">
          <motion.div 
            initial={{ rotate: 180, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
            className="h-14 w-14 bg-gradient-to-br from-teal-600 to-blue-600 rounded-2xl flex items-center justify-center text-white mb-5 shadow-[0_0_20px_rgba(34,211,238,0.4)] relative"
          >
            <ShieldCheck size={28} />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#0B0F19] rounded-full flex items-center justify-center">
               <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
            </div>
          </motion.div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-[Space_Grotesk]">Join Fixer AI</h1>
          <p className="text-sm text-slate-400 mt-2 font-medium text-center">Create your commander profile to start automating bug fixes.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Full Name</label>
            <div className="relative group">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-400 transition-colors" size={18} />
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-[#111827] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-slate-200 outline-none transition-all placeholder-slate-600 font-mono shadow-inner block" 
                placeholder="Alex Rivet"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-400 transition-colors" size={18} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#111827] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-slate-200 outline-none transition-all placeholder-slate-600 font-mono shadow-inner block" 
                placeholder="commander@fixer.ai"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Master Password</label>
            </div>
            <div className="relative group">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-400 transition-colors" size={18} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#111827] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-slate-200 outline-none transition-all placeholder-slate-600 font-mono shadow-inner block" 
                placeholder="••••••••"
              />
            </div>
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit" 
            disabled={isLoading || !email || !password || !name}
            className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3.5 rounded-xl text-sm transition-all flex justify-center items-center gap-2 mt-4 shadow-[0_0_15px_rgba(13,148,136,0.4)] hover:shadow-[0_0_25px_rgba(13,148,136,0.6)] disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed border border-teal-500/50"
          >
            {isLoading ? (
              <span className="flex items-center gap-2"><div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Provisioning Workspace...</span>
            ) : (
              <>
                <Zap size={16} /> Deploy Profile <ArrowRight size={16} />
              </>
            )}
          </motion.button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/5 text-center">
           <p className="text-xs text-slate-400">
             Already have access? <Link to="/login" className="text-teal-400 hover:text-teal-300 font-bold transition-colors">Initialize Session</Link>
           </p>
        </div>

      </motion.div>
    </div>
  );
};

export default Signup;