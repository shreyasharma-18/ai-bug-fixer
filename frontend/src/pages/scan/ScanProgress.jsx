import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ActivitySquare, CheckCircle2, Search, Bug, GitCommit, ShieldCheck, ArrowRight, Zap } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { scanApi } from "../../api/index";

const ScanProgress = () => {
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const repoUrl = searchParams.get("repo");
  
  const [scanId, setScanId] = useState(null);

  const scanSteps = [
    { time: 10, text: 'Initializing neural threat detection engine...' },
    { time: 20, text: 'Cloning repository main branch...' },
    { time: 40, text: 'Analyzing dependency tree graphs...' },
    { time: 60, text: 'Detecting known OWASP vulnerabilities (SAST)...' },
    { time: 80, text: 'Compiling abstract syntax tree for logic flaw detection...' },
    { time: 95, text: 'Generating synthetic AI patches for discovered bugs...' },
    { time: 100, text: 'Scan complete. Preparing Security Alerts report.' }
  ];

  useEffect(() => {
    if (repoUrl) return; // If polling, use real steps
    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < scanSteps.length) {
        setProgress(scanSteps[currentStep].time);
        setLogs(prev => [...prev, ...[scanSteps[currentStep]]]);
        currentStep++;
        
        if (currentStep === scanSteps.length) {
           clearInterval(interval);
           setTimeout(() => {
              navigate('/bugs');
           }, 2000);
        }
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [repoUrl, navigate]);

  // Start scan when repo URL is present
  useEffect(() => {
    if (!repoUrl) return;

    const startScan = async () => {
      try {
        const res = await scanApi.startScan(repoUrl);
        setScanId(res.data.scan_id);
        setLogs(prev => [...prev, { text: "Scan started", time: new Date().toISOString() }]);
        setProgress(20);
      } catch (error) {
        console.error("Scan start failed", error);
        setLogs(prev => [...prev, { text: "Failed to start scan", time: new Date().toISOString() }]);
      }
    };

    startScan();
  }, [repoUrl]);

  // Poll scan status
  useEffect(() => {
    if (!scanId) return;

    const interval = setInterval(async () => {
      try {
        const res = await scanApi.getScanStatus(scanId);
        const status = res.data.status;
        setLogs(prev => [...prev, { text: `Status: ${status}`, time: new Date().toISOString() }]);

        if (status === "analyzing_code") setProgress(50);
        if (status === "analyzing_dependencies") setProgress(80);

        if (status === "completed") {
          clearInterval(interval);
          setProgress(100);
          setTimeout(() => navigate("/bugs"), 1500);
        }
      } catch (error) {
        console.error("Polling failed", error);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [scanId, navigate]);

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#0B0F19] flex items-center justify-center p-8 relative overflow-hidden">
      
      {/* Background Neural Network Glows */}
      <div className="absolute top-[20%] right-[30%] w-[30vw] h-[30vw] min-w-[300px] min-h-[300px] bg-blue-600/10 rounded-full blur-[100px] mix-blend-screen pointer-events-none"></div>

      <div className="max-w-4xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center relative z-10">
        
        {/* Left Side: Circular Progress */}
        <div className="flex flex-col items-center justify-center">
           <div className="relative w-64 h-64 flex items-center justify-center">
              {/* Spinning decorative rings */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 10, ease: "linear", repeat: Infinity }}
                className="absolute inset-0 border-2 border-dashed border-blue-500/30 rounded-full"
              ></motion.div>
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 15, ease: "linear", repeat: Infinity }}
                className="absolute inset-4 border border-teal-500/20 rounded-full"
              ></motion.div>
              
              {/* Core SVG Progress */}
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="128" cy="128" r="120" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/5" />
                <motion.circle 
                  cx="128" cy="128" r="120" 
                  stroke="currentColor" strokeWidth="6" fill="transparent" 
                  strokeDasharray={120 * 2 * Math.PI}
                  initial={{ strokeDashoffset: 120 * 2 * Math.PI }}
                  animate={{ strokeDashoffset: 120 * 2 * Math.PI - (progress / 100) * (120 * 2 * Math.PI) }}
                  transition={{ ease: "linear", duration: 0.5 }}
                  className="text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.6)]"
                  strokeLinecap="round"
                />
              </svg>

              {/* Center Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                 <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400 mb-2 shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                    <ActivitySquare size={24} className="animate-pulse" />
                 </div>
                 <div className="text-4xl font-bold font-[Space_Grotesk] text-white tracking-tighter">
                    {progress}<span className="text-xl text-blue-500">%</span>
                 </div>
                 <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mt-1">Autonomous Scan</div>
              </div>
           </div>

           <p className="text-slate-400 text-sm font-medium mt-10 text-center max-w-sm">
             Fixer AI is currently scanning your active codebase. Do not close this terminal.
           </p>
        </div>

        {/* Right Side: Terminal output */}
        <div className="glass-panel w-full h-[400px] rounded-2xl overflow-hidden shadow-2xl relative border border-white/10 flex flex-col bg-[#0A0E17]">
            <div className="h-10 bg-[#0B0F19] border-b border-white/5 flex items-center px-4 gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              </div>
              <div className="mx-auto flex items-center gap-2 text-xs font-mono font-bold text-slate-500">
                <Zap size={14} className="text-teal-400" /> scan_sys.log
              </div>
            </div>

            <div className="p-5 font-mono text-sm flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 relative">
               <div className="text-slate-500 flex items-center gap-2">
                 <span className="text-pink-500">root@fixer-ai:</span>
                 <span className="text-blue-400">/scan</span>
                 <span className="text-slate-300">./execute.sh --target=production</span>
               </div>
               
               {logs.map((log, i) => (
                 <motion.div 
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   key={i}
                   className="flex items-start gap-3"
                 >
                   <span className="text-slate-600 shrink-0">[{new Date().toISOString().substring(11, 19)}]</span>
                   <span className={i === scanSteps.length - 1 ? "text-emerald-400 font-bold" : "text-slate-300"}>{log.text}</span>
                 </motion.div>
               ))}

               {progress < 100 && (
                 <div className="flex items-center gap-2 mt-2">
                   <div className="w-2 h-4 bg-emerald-500 animate-pulse"></div>
                 </div>
               )}
            </div>
        </div>

      </div>
    </div>
  );
};

export default ScanProgress;
