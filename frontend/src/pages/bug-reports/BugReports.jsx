import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { aiFixApi } from "../../api/index";
import { Rocket, Filter, FileText, ChevronRight, MessageSquare, AlertTriangle, Send, ShieldAlert, X, Zap, CheckCircle2, ExternalLink } from 'lucide-react';
import Editor from '@monaco-editor/react';
import { Link, useNavigate } from 'react-router-dom';


const BugReports = () => {
  const navigate = useNavigate();
  const [selectedBug, setSelectedBug] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [isFixing, setIsFixing] = useState(false);
  const [generatedFix, setGeneratedFix] = useState(null);


  const bugs = [
    {
      id: 1,
      file: 'src/auth/login.ts',
      vulnerability: 'SQL Injection via unsanitized input',
      line: 42,
      severity: 'Critical',
      fix: 'Ready',
      code: `export async function login(req, res) {\n  const username = req.body.username;\n  const password = req.body.password;\n\n  // DANGEROUS: Pure concatenation formatting\n  const query = "SELECT * FROM users WHERE username = '" + username + "' AND password = '" + password + "'";\n  \n  const result = await db.execute(query);\n  return res.json(result);\n}`
    },
    {
      id: 2,
      file: 'api/v1/users.py',
      vulnerability: 'Hardcoded JWT Secret Key',
      line: 14,
      severity: 'Critical',
      fix: 'Manual',
      code: `def get_token():\n    return jwt.encode(payload, "SUPER_SECRET_KEY_1234", algorithm="HS256")`
    },
    {
      id: 3,
      file: 'utils/formatter.js',
      vulnerability: 'Prototype Pollution',
      line: 88,
      severity: 'High',
      fix: 'Manual',
      code: `function merge(target, source) {\n  for (let key in source) {\n    target[key] = source[key];\n  }\n  return target;\n}`
    }
  ];

  const getSeverityStyle = (s) => {
    switch (s) {
      case 'Critical': return 'text-red-400 bg-red-500/10 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]';
      case 'High': return 'text-orange-400 bg-orange-500/10 border-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.2)]';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30 shadow-[0_0_10px_rgba(234,179,8,0.2)]';
      default: return 'text-blue-400 bg-blue-500/10 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]';
    }
  };

  const handleOpenChat = (bug) => {
    setSelectedBug(bug);
    setGeneratedFix(null);
    setChatMessages([
      { role: 'assistant', text: `Hello! I'm Fixer AI. How can I help you understand the **${bug.vulnerability}** in \`${bug.file}\`?` }
    ]);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsgs = [...chatMessages, { role: 'user', text: chatInput }];
    setChatMessages(newMsgs);
    setChatInput("");

    // Fake generic AI chat response
    setTimeout(() => {
      let aiReply = "This vulnerability exposes the application to severe risks if attackers manipulate input parameters.";
      setChatMessages([...newMsgs, { role: 'assistant', text: aiReply }]);
    }, 1000);
  };

  // The actual connection to the backend AI Endpoint
  const handleAutoFix = async () => {
    if (!selectedBug || !selectedBug.code) return;
    
    setIsFixing(true);
    setChatMessages(prev => [...prev, { role: 'user', text: "Generate a synthetic AI fix for this code."}]);

    try {
      const response = await aiFixApi.generateFix(selectedBug.code, selectedBug.vulnerability);
      // response is already parsed JSON from axios
      const data = response.data;
      
      setGeneratedFix(data.fixed_code);
      setChatMessages(prev => [...prev, { role: 'assistant', text: `**AI Patch Generated:** \n\n${data.explanation}\n\nConfidence Score: **${(data.confidence * 100).toFixed(0)}%**` }]);

    } catch (error) {
       console.error(error);
       setChatMessages(prev => [...prev, { role: 'assistant', text: `🚨 **Error**: Could not reach Fixer AI backend.` }]);
    } finally {
      setIsFixing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full pb-10 flex gap-6 relative">
      
      {/* Main Table View */}
      <div className={`flex-1 space-y-6 transition-all duration-300 ${selectedBug ? 'xl:pr-[450px]' : ''}`}>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold font-[Space_Grotesk] tracking-tight text-white mb-1">
              Security Alerts
            </h2>
            <p className="text-slate-400 text-sm font-medium">Review, understand, and safely patch vulnerabilities with Fixer AI.</p>
          </div>
          <Link to="/scan">
            <button className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.4)] transition-all hover:scale-105">
              <Rocket size={18} /> Run New Scan
            </button>
          </Link>
        </div>

        <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl border border-white/5 relative z-10 w-full">
          
          <div className="p-4 border-b border-white/5 flex flex-wrap gap-4 items-center bg-[#0B0F19]/50 backdrop-blur-sm">
            <div className="relative flex-1 min-w-[280px]">
              <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                className="w-full bg-[#111827] border border-white/10 rounded-lg focus:ring-1 focus:ring-blue-500 text-sm pl-9 pr-4 py-2.5 text-slate-200 outline-none transition-colors placeholder-slate-500 font-medium font-mono" 
                placeholder="grep -i 'vulnerability'..." 
                type="text"
              />
            </div>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-[#111827] text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-white/5">
                  <th className="px-6 py-5">Severity</th>
                  <th className="px-6 py-5">File</th>
                  <th className="px-6 py-5">Vulnerability</th>
                  <th className="px-6 py-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono text-sm">
                {bugs.map((bug, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    whileHover={{ scale: 1.01, zIndex: 10 }}
                    key={bug.id} 
                    className="hover:bg-blue-900/10 transition-colors group bg-transparent relative cursor-pointer"
                    onClick={() => handleOpenChat(bug)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold border flex items-center gap-1.5 ${getSeverityStyle(bug.severity)}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${bug.severity === 'Critical' ? 'bg-red-400 animate-pulse' : 'bg-orange-400'}`}></div>
                        {bug.severity}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-300">
                      <div className="flex items-center gap-2">
                        <FileText size={14} className="text-slate-500" /> {bug.file}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-200 whitespace-nowrap group-hover:text-blue-400 transition-colors">
                      {bug.vulnerability}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center gap-2 ml-auto justify-end">
                        <button className="text-blue-400 hover:text-white transition-colors bg-blue-500/10 hover:bg-blue-500/30 px-3 py-1.5 rounded-lg border border-blue-500/20 shadow-sm flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                           <Zap size={14} /> Analyze
                        </button>
                        <Link to={`/bugs/${bug.id}`}>
                          <button className="text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-1.5 text-xs font-bold">
                            <ExternalLink size={12} /> Details
                          </button>
                        </Link>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* AI Chat & Fix Assistant Side Panel */}
      <AnimatePresence>
        {selectedBug && (
          <motion.div
            initial={{ x: 500, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 500, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-24 right-6 w-full max-w-[450px] h-[calc(100vh-120px)] glass-panel rounded-2xl shadow-[0_0_50px_rgba(59,130,246,0.15)] flex flex-col z-50 overflow-hidden border border-blue-500/20"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-blue-900/50 to-purple-900/50 border-b border-white/10 flex items-center justify-between">
               <div className="flex items-center gap-3">
                 <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white shadow-[0_0_15px_rgba(59,130,246,0.5)] relative overflow-hidden">
                   <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                   <ShieldAlert size={16} className="relative z-10" />
                 </div>
                 <div>
                   <h3 className="text-sm font-bold text-white font-[Space_Grotesk]">Fixer AI Engine</h3>
                   <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 uppercase tracking-widest font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Autonomous Active
                   </span>
                 </div>
               </div>
               <button onClick={() => setSelectedBug(null)} className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors">
                 <X size={18} />
               </button>
            </div>

            {/* AI Code Diff Split / Chat Logs */}
            <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#0A0E17]/80 backdrop-blur-xl flex flex-col">
              
              {/* Context Action */}
              <div className="p-4 border-b border-white/5 bg-slate-900/30">
                 <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono text-slate-400">Target: <span className="text-blue-400">{selectedBug.file}</span></span>
                 </div>
                 <button 
                   onClick={handleAutoFix}
                   disabled={isFixing || generatedFix}
                   className="w-full bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-500 hover:to-teal-400 text-white py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
                 >
                   {isFixing ? (
                     <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> Connecting Agent...</>
                   ) : generatedFix ? (
                     <><CheckCircle2 size={16} /> Patch Verified</>
                   ) : (
                     <><Zap size={16} /> Initialize AI Fix</>
                   )}
                 </button>
              </div>

              {/* Chat Timeline */}
              <div className="p-4 space-y-4 flex-1">
                {chatMessages.map((msg, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={idx} 
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div className={`max-w-[90%] rounded-2xl p-3 text-sm font-medium leading-relaxed
                      ${msg.role === 'user' ? 'bg-blue-600 text-white shadow-[0_4px_15px_rgba(37,99,235,0.4)] rounded-br-sm' : 'bg-[#1E293B] text-slate-200 border border-white/5 rounded-bl-sm shadow-md'}`}
                    >
                      {msg.text.split('\n').map((line, lIdx) => (
                        <p key={lIdx} className="mb-1 last:mb-0">
                           {line.split('**').map((chunk, cIdx) => cIdx % 2 === 1 ? <strong key={cIdx} className="text-white font-bold">{chunk}</strong> : chunk)}
                        </p>
                      ))}
                    </div>
                  </motion.div>
                ))}

                {/* Intelligent Dynamic Code Differ */}
                <AnimatePresence>
                  {generatedFix && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-4 pt-4 border-t border-emerald-500/20"
                    >
                      <h4 className="text-emerald-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2 mb-2">
                         <Zap size={12} /> Proposed Code Replacement
                      </h4>
                      <div className="rounded-xl overflow-hidden border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                         <Editor
                            height="180px"
                            defaultLanguage="javascript"
                            value={generatedFix}
                            theme="vs-dark"
                            options={{ readOnly: true, minimap: { enabled: false }, scrollBeyondLastLine: false, fontSize: 12, fontFamily: 'JetBrains Mono' }}
                         />
                      </div>
                      <Link to="/pull-requests" className="w-full mt-3 block">
                        <button className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 py-2 rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2">
                          Create Pull Request
                        </button>
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Chat Input */}
            <div className="p-4 bg-[#111827] border-t border-white/5">
               <form onSubmit={handleSendMessage} className="relative">
                 <input 
                   type="text" 
                   value={chatInput}
                   onChange={e => setChatInput(e.target.value)}
                   placeholder="Ask AI about this bug..."
                   className="w-full bg-[#0A0E17] border border-white/10 rounded-xl pr-12 pl-4 py-3 text-sm focus:ring-1 focus:ring-blue-500 text-slate-200 outline-none placeholder-slate-500 shadow-inner block transition-colors"
                 />
                 <button 
                   type="submit" 
                   disabled={!chatInput.trim()}
                   className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_10px_rgba(37,99,235,0.3)] transition-colors"
                 >
                   <Send size={14} />
                 </button>
               </form>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default BugReports;
