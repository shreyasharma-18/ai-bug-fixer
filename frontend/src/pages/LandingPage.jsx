import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Code2, Bug, Zap, ShieldCheck, Cpu, GitBranch, TerminalSquare, AlertTriangle, Layers, Lock, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="relative w-full overflow-hidden bg-[#0B0F19]">

      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-72px)] flex items-center justify-center pt-24 pb-16 px-8">
        
        {/* Background Orbs */}
        <div className="absolute top-[20%] left-[10%] w-[30vw] h-[30vw] min-w-[300px] min-h-[300px] bg-blue-600/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[35vw] h-[35vw] min-w-[350px] min-h-[350px] bg-purple-600/20 rounded-full blur-[140px] mix-blend-screen pointer-events-none"></div>

        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-16 items-center z-10 relative">
          
          {/* Left Content */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="flex flex-col gap-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 w-fit">
               <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
               <span className="text-xs font-bold text-blue-400 tracking-widest uppercase">AI Security Engine v2.4</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold font-[Space_Grotesk] tracking-tighter text-white leading-[1.1]">
              Autonomous <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-teal-300 to-purple-500 animate-gradient bg-300%">
                Code Debugging
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-400 font-medium max-w-xl leading-relaxed">
              Scan repositories, detect high-severity vulnerabilities in real-time, and automatically generate secure fixes before you merge.
            </p>
            
            <div className="flex flex-wrap items-center gap-4 mt-4">
              <Link to="/scan">
                <button className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] hover:-translate-y-1">
                  Connect Repository <ArrowRight size={18} />
                </button>
              </Link>
              <Link to="/dashboard">
                <button className="h-12 px-8 rounded-xl bg-[#111827] border border-white/10 hover:bg-white/5 text-white font-bold flex items-center gap-2 transition-all hover:border-white/20">
                  <Code2 size={18} /> View Demo
                </button>
              </Link>
            </div>
          </motion.div>

          {/* Right Content - Animated Terminal */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
            className="relative perspective-1000 hidden md:block"
          >
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="glass-panel w-full rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] relative border border-white/10 transform rotate-y-12 rotate-x-6"
            >
               {/* Terminal Header */}
               <div className="h-10 bg-[#0B0F19] border-b border-white/10 flex items-center px-4 gap-2 backdrop-blur-md">
                 <div className="flex gap-1.5">
                   <div className="w-3 h-3 rounded-full bg-red-500"></div>
                   <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                   <div className="w-3 h-3 rounded-full bg-green-500"></div>
                 </div>
                 <div className="mx-auto flex items-center gap-2 text-xs font-mono font-bold text-slate-500">
                   <Zap size={14} className="text-teal-400" /> fixer-ai-engine.exe
                 </div>
               </div>
               
               {/* Terminal Body */}
               <div className="p-6 bg-[#0A0E17] font-mono text-sm h-[400px] flex flex-col gap-3 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent animate-scanning pointer-events-none"></div>

                  <div className="text-slate-400 flex items-center gap-2">
                    <span className="text-pink-500">➜</span>
                    <span className="text-blue-400">~/server</span>
                    <span className="text-slate-300">fixer scan ./src --deep</span>
                  </div>
                  
                  <div className="terminal-typewriter inline-block text-emerald-400">
                    Initializing neural threat detection...
                  </div>

                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2.5 }}
                    className="space-y-2 mt-2"
                  >
                    <div className="text-slate-500">[08:42:01] Scanning 1,402 files...</div>
                    
                    <motion.div
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 3, type: "spring" }}
                      className="p-3 border border-red-500/30 bg-red-500/10 rounded-lg flex items-start gap-3 relative overflow-hidden mt-2"
                    >
                       <div className="absolute left-0 top-0 w-1 h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,1)]"></div>
                       <Bug className="text-red-400 mt-1 shrink-0" size={16} />
                       <div>
                         <div className="text-red-400 font-bold mb-1">SQL Injection Vulnerability</div>
                         <div className="text-slate-400 text-xs">File: <span className="text-slate-300">server/auth/login.py:42</span></div>
                       </div>
                    </motion.div>

                    <div className="text-slate-500 mt-2">[08:42:04] AI compiling synthetic patch...</div>
                    
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 4.5, type: "spring" }}
                      className="p-3 border border-emerald-500/30 bg-emerald-500/10 rounded-lg flex items-start gap-3 mt-4 relative"
                    >
                       <div className="absolute left-0 top-0 w-1 h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,1)]"></div>
                       <Zap className="text-emerald-400 mt-1 shrink-0" size={16} />
                       <div>
                         <div className="text-emerald-400 font-bold mb-1">Patch applied successfully</div>
                         <div className="text-slate-300 text-xs">- query = f"SELECT * FROM users WHERE user={"{params}"}" <br/> <span className="text-emerald-400">+ query = session.query(User).filter_by(user=params)</span></div>
                       </div>
                    </motion.div>
                  </motion.div>
               </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* How it Works Workflow Section */}
      <section className="py-24 border-t border-white/5 relative z-10 bg-[#0B0F19]">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold font-[Space_Grotesk] text-white mb-4">Developer Workflow</h2>
            <p className="text-slate-400 font-medium max-w-2xl mx-auto">Seamlessly integrate Fixer AI into your CI/CD pipeline. We discover the bugs, you approve the code.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent -translate-y-1/2"></div>
            
            {[
              { icon: <GitBranch size={28}/>, title: "1. Connect Repo", desc: "Link your GitHub, GitLab, or Bitbucket. We instantly begin scanning your commit history." },
              { icon: <Cpu size={28}/>, title: "2. Autonomous Scan", desc: "Our neural network detects logical flaws, OWASP top 10 vulnerabilities, and standard bugs." },
              { icon: <CheckCircle2 size={28}/>, title: "3. Auto-Patching PR", desc: "Fixer AI generates a fully-tested Pull Request. You review the diff, and click merge." }
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="glass-panel p-8 rounded-2xl border border-white/5 relative bg-[#111827] group hover:border-blue-500/30 transition-all hover:shadow-[0_0_30px_rgba(37,99,235,0.1)]"
              >
                <div className="w-14 h-14 bg-[#0B0F19] border border-white/10 rounded-xl flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(37,99,235,0.2)]">
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3 tracking-tight">{step.title}</h3>
                <p className="text-slate-400 font-medium text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 border-t border-white/5 bg-[#0B0F19]">
        <div className="max-w-7xl mx-auto px-8 w-full">
           <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
              <div>
                <h2 className="text-3xl md:text-5xl font-bold font-[Space_Grotesk] text-white mb-4">Platform Features</h2>
                <p className="text-slate-400 font-medium max-w-2xl">Enterprise-grade security tooling wrapped in an intuitive developer-first interface.</p>
              </div>
              <Link to="/dashboard">
                <button className="text-blue-400 font-bold hover:text-blue-300 transition-colors flex items-center gap-2 group">
                  View Full Specs <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
           </div>
           
           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                 { icon: <ShieldCheck size={20}/>, title: "Zero-Day Defense", color: "blue", desc: "Proactively identify and patch zero-day vulnerabilities in real-time." },
                 { icon: <AlertTriangle size={20}/>, title: "Dependency Scanning", color: "orange", desc: "Automatically upgrade outdated or vulnerable NPM/Pip packages." },
                 { icon: <TerminalSquare size={20}/>, title: "Dark Developer UI", color: "purple", desc: "Designed for engineers. Command palette, syntax highlighting, and VIM modes." },
                 { icon: <Layers size={20}/>, title: "Microservice Support", color: "teal", desc: "Scan complex Dockerized monorepos simultaneously across multiple languages." },
                 { icon: <Lock size={20}/>, title: "Secrets Detection", color: "red", desc: "Prevent AWS keys, Stripe tokens, and passwords from entering your commit history." },
                 { icon: <Zap size={20}/>, title: "Lightning Fast API", color: "yellow", desc: "Receive AI patches in under 3 seconds via our optimized global edge network." },
              ].map((feature, i) => (
                <div key={i} className="bg-[#111827] border border-white/5 rounded-2xl p-6 hover:bg-white/[0.02] transition-colors cursor-default">
                   <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 bg-${feature.color}-500/10 text-${feature.color}-400`}>
                     {feature.icon}
                   </div>
                   <h4 className="text-lg font-bold text-white mb-2">{feature.title}</h4>
                   <p className="text-sm text-slate-400 leading-relaxed font-medium">{feature.desc}</p>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-32 border-t border-white/5 relative overflow-hidden bg-[#0A0E17]">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-blue-900/10 rounded-full blur-[150px] pointer-events-none"></div>
         <div className="max-w-7xl mx-auto px-8 relative z-10 w-full">
            <div className="text-center mb-16">
               <h2 className="text-3xl md:text-5xl font-bold font-[Space_Grotesk] text-white mb-4">Transparent Pricing</h2>
               <p className="text-slate-400 font-medium">Start fixing bugs immediately. Upgrade as your team scales.</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
               {[
                 { name: "Hobbyist", price: "Free", desc: "For open source maintainers.", btn: "Start Free", features: ["1 Repository", "Weekly Scans", "AI Suggestion Basic", "Community Support"] },
                 { name: "Pro Developer", price: "$29", desc: "For professional freelancers.", btn: "Get Pro", featured: true, features: ["10 Repositories", "Real-Time CI/CD Scans", "1-Click Auto Patching", "Private Discord Support"] },
                 { name: "Enterprise", price: "Custom", desc: "For massive engineering teams.", btn: "Contact Sales", features: ["Unlimited Repos", "Self-Hosted Runners", "SOC2 Compliance reporting", "Dedicated Engineer"] }
               ].map((plan, i) => (
                 <div key={i} className={`bg-[#111827] rounded-3xl p-8 border ${plan.featured ? 'border-blue-500 shadow-[0_0_40px_rgba(37,99,235,0.15)] relative transform md:-translate-y-4' : 'border-white/10 flex flex-col'}`}>
                    {plan.featured && <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase">Most Popular</div>}
                    <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                    <div className="text-slate-400 text-sm mb-6 h-10">{plan.desc}</div>
                    <div className="text-4xl font-black text-white font-[Space_Grotesk] mb-8">{plan.price}<span className="text-lg text-slate-500 font-medium">{plan.price !== 'Custom' && plan.price !== 'Free' ? '/mo' : ''}</span></div>
                    
                    <button className={`w-full py-3 rounded-xl font-bold transition-all mb-8 ${plan.featured ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg' : 'bg-white/5 hover:bg-white/10 text-white'}`}>
                      {plan.btn}
                    </button>
                    
                    <div className="space-y-4 flex-1">
                       {plan.features.map((f, j) => (
                         <div key={j} className="flex items-center gap-3 text-sm text-slate-300 font-medium">
                           <CheckCircle2 size={16} className="text-emerald-500"/> {f}
                         </div>
                       ))}
                    </div>
                 </div>
               ))}
            </div>
         </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#080B13] py-12">
        <div className="max-w-7xl mx-auto px-8 w-full flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]">
                 <ShieldCheck size={18} />
              </div>
              <span className="text-lg font-bold text-white font-[Space_Grotesk] tracking-tight">Fixer AI</span>
           </div>
           <div className="flex gap-8 text-sm font-medium text-slate-500">
             <a href="#" className="hover:text-blue-400 transition-colors">Documentation</a>
             <a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a>
             <a href="#" className="hover:text-blue-400 transition-colors">Terms of Service</a>
             <a href="#" className="hover:text-blue-400 transition-colors">GitHub</a>
           </div>
           <div className="text-xs text-slate-600 font-mono">
             © 2026 Fixer AI, Inc. All rights reserved.
           </div>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
