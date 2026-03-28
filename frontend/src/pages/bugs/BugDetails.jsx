import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert, ChevronLeft, Zap, CheckCircle2, Copy, GitBranch,
  FileText, AlertTriangle, Code2, MessageSquare, Send, Terminal,
  Clock, User, ArrowRight, ExternalLink
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import { Link, useParams } from 'react-router-dom';

// --- Mock bug data (in production, fetch by id)
const BUGS = {
  1: {
    id: 1,
    title: 'SQL Injection Vulnerability',
    severity: 'Critical',
    file: 'src/auth/login.ts',
    line: 42,
    repo: 'backend-api',
    branch: 'main',
    detectedAt: '2 hours ago',
    description:
      'Unsanitized user input is concatenated directly into an SQL query string. This allows attackers to manipulate the query to bypass authentication, extract data, or destroy the database.',
    stackTrace: `Error: SQL Injection detected at login.ts:42
  at authenticateUser (/app/src/auth/login.ts:42:14)
  at Layer.handle [as handle_request] (/app/node_modules/express/lib/router/layer.js:95:5)
  at next (/app/node_modules/express/lib/router/route.js:144:13)
  
  OWASP A03:2021 – Injection
  CWE-89: Improper Neutralization of Special Elements`,
    originalCode: `export async function login(req, res) {
  const username = req.body.username;
  const password = req.body.password;

  // DANGEROUS: Raw string concatenation
  const query = "SELECT * FROM users WHERE username = '"
    + username + "' AND password = '" + password + "'";

  const result = await db.execute(query);
  return res.json(result[0]);
}`,
    fixedCode: `import { hash, compare } from 'bcryptjs';

export async function login(req, res) {
  const { username, password } = req.body;

  // SAFE: Parameterized query prevents SQL injection
  const query = "SELECT * FROM users WHERE username = $1";
  const result = await db.execute(query, [username]);

  if (!result[0]) return res.status(401).json({ error: 'Invalid credentials' });
  
  const valid = await compare(password, result[0].password_hash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  return res.json({ user: result[0], token: generateJWT(result[0]) });
}`,
    aiExplanation:
      'The fix replaces unsafe string concatenation with a parameterized query ($1 placeholder). Additionally, passwords should never be compared in plaintext — the fix introduces bcrypt comparison against a stored hash. This eliminates both the SQLi and the plaintext password storage vulnerabilities.',
    confidence: 'High',
  },
};

const getSeverityStyle = (s) => {
  if (s === 'Critical') return { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', glow: 'shadow-[0_0_20px_rgba(239,68,68,0.15)]' };
  if (s === 'High') return { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', glow: 'shadow-[0_0_20px_rgba(249,115,22,0.15)]' };
  return { text: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', glow: '' };
};

const BugDetails = () => {
  const { id } = useParams();
  const bug = BUGS[id] || BUGS[1]; // fallback to bug 1 for demo
  const sev = getSeverityStyle(bug.severity);

  const [tab, setTab] = useState('original');
  const [copied, setCopied] = useState(false);
  const [applied, setApplied] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'ai', text: `I analyzed **${bug.file}** and found a critical **${bug.title}**. This is an OWASP Top 10 vulnerability. Ask me anything about it or click "Apply AI Fix" to patch it instantly.` },
  ]);

  const handleCopy = () => {
    navigator.clipboard.writeText(bug.fixedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setTimeout(() => {
      setMessages(prev => [...prev, {
        role: 'ai',
        text: `Great question! Regarding "${userMsg}" — ${bug.aiExplanation} Always use parameterized queries and never trust client-supplied data.`
      }]);
    }, 800);
  };

  return (
    <div className="max-w-7xl mx-auto w-full pb-12 px-6 space-y-6">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 pt-2">
        <Link to="/bugs" className="flex items-center gap-1.5 hover:text-blue-400 transition-colors font-medium">
          <ChevronLeft size={16} /> Security Alerts
        </Link>
        <span>/</span>
        <span className="text-slate-300 font-medium">{bug.title}</span>
      </div>

      {/* Header Card */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass-panel rounded-2xl p-6 border ${sev.border} ${sev.glow} relative overflow-hidden`}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="flex flex-wrap items-start justify-between gap-4 relative z-10">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${sev.bg} border ${sev.border} shrink-0`}>
              <ShieldAlert size={22} className={sev.text} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border ${sev.bg} ${sev.border} ${sev.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${bug.severity === 'Critical' ? 'bg-red-400 animate-pulse' : 'bg-orange-400'}`} />
                  {bug.severity}
                </span>
                <span className="text-xs font-mono text-slate-500 bg-white/5 px-2 py-1 rounded border border-white/5">{bug.file}:{bug.line}</span>
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight">{bug.title}</h1>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><GitBranch size={12} /> {bug.repo} / {bug.branch}</span>
                <span className="flex items-center gap-1.5"><Clock size={12} /> Detected {bug.detectedAt}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {applied ? (
              <div className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-sm">
                <CheckCircle2 size={16} /> Fix Applied
              </div>
            ) : (
              <button
                onClick={() => setApplied(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] hover:-translate-y-0.5"
              >
                <Zap size={16} /> Apply AI Fix
              </button>
            )}
            <Link to="/pull-requests">
              <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-semibold text-sm transition-all hover:-translate-y-0.5">
                <GitBranch size={16} /> Create PR <ArrowRight size={14} />
              </button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Left: Code Viewer (2/3) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="xl:col-span-2 space-y-5"
        >
          {/* Description */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <AlertTriangle size={16} className="text-yellow-400" /> Vulnerability Description
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">{bug.description}</p>
          </div>

          {/* Stack Trace */}
          <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
            <div className="px-5 py-3 bg-[#0B0F19] border-b border-white/5 flex items-center gap-2">
              <Terminal size={14} className="text-slate-500" />
              <span className="text-sm font-semibold text-slate-300">Error Stack Trace</span>
              <div className="ml-auto flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
              </div>
            </div>
            <pre className="p-5 text-xs font-mono text-slate-400 custom-scrollbar overflow-x-auto leading-relaxed whitespace-pre-wrap bg-[#080C14]">
              {bug.stackTrace}
            </pre>
          </div>

          {/* Code Diff Tabs */}
          <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
            <div className="px-5 py-3 bg-[#0B0F19] border-b border-white/5 flex items-center gap-2">
              <Code2 size={14} className="text-slate-500" />
              <span className="text-sm font-semibold text-slate-300">Code Review</span>
              <div className="flex gap-1 ml-4">
                {['original', 'fixed'].map(t => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-all capitalize ${
                      tab === t
                        ? t === 'original' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {t === 'original' ? '⚠ Vulnerable' : '✓ AI Fixed'}
                  </button>
                ))}
              </div>
              {tab === 'fixed' && (
                <button
                  onClick={handleCopy}
                  className="ml-auto flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 transition-all"
                >
                  <Copy size={11} /> {copied ? 'Copied!' : 'Copy'}
                </button>
              )}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Editor
                  height="320px"
                  defaultLanguage="typescript"
                  value={tab === 'original' ? bug.originalCode : bug.fixedCode}
                  theme="vs-dark"
                  options={{
                    readOnly: true,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    fontSize: 13,
                    fontFamily: 'JetBrains Mono, monospace',
                    padding: { top: 12, bottom: 12 },
                    lineNumbers: 'on',
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Right: AI Chat + Info (1/3) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-5"
        >
          {/* AI Explanation */}
          <div className="glass-panel rounded-2xl p-5 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.08)]">
            <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Zap size={14} className="text-blue-400" /> AI Analysis
              <span className="ml-auto text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                {bug.confidence} Confidence
              </span>
            </h2>
            <p className="text-slate-300 text-xs leading-relaxed">{bug.aiExplanation}</p>
          </div>

          {/* AI Chat */}
          <div className="glass-panel rounded-2xl overflow-hidden border border-white/5 flex flex-col" style={{ height: 380 }}>
            <div className="px-4 py-3 bg-[#0B0F19] border-b border-white/5 flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                <MessageSquare size={12} className="text-white" />
              </div>
              <span className="text-sm font-semibold text-slate-300">Ask Fixer AI</span>
              <span className="ml-auto text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-1 uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online
              </span>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3 bg-[#080C14]">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[90%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-white/5 border border-white/10 text-slate-300 rounded-bl-sm'
                  }`}>
                    {msg.text.split('**').map((chunk, ci) =>
                      ci % 2 === 1
                        ? <strong key={ci} className="text-white">{chunk}</strong>
                        : chunk
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-white/5 flex gap-2 bg-[#0B0F19]">
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask about this vulnerability..."
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-600 outline-none focus:border-blue-500/50 transition-all"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition-all"
              >
                <Send size={13} />
              </button>
            </form>
          </div>

          {/* Meta info */}
          <div className="glass-panel rounded-2xl p-5 border border-white/5 space-y-3">
            <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <FileText size={14} className="text-slate-400" /> Issue Details
            </h2>
            {[
              { label: 'Repository', value: bug.repo },
              { label: 'Branch', value: bug.branch },
              { label: 'File', value: bug.file },
              { label: 'Line', value: `#${bug.line}` },
              { label: 'Standard', value: 'OWASP A03:2021' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">{item.label}</span>
                <span className="text-slate-300 font-mono">{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default BugDetails;
