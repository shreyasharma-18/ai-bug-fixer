import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer-continued';
import {
  Bug, Zap, CheckCircle2, XCircle, AlertTriangle, ChevronRight,
  Copy, RotateCcw, Loader2, ShieldCheck, MessageSquare,
  Send, ChevronDown, ArrowRight, Layers, Eye
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8000' });

// ─── Sample buggy code pre-loaded for demo ───────────────────────────────────
const SAMPLE_CODE = `import os

def login(username, password):
    # Vulnerable to SQL Injection
    query = f"SELECT * FROM users WHERE user='{username}' AND pass='{password}'"
    cursor.execute(query)

def divide(a, b):
    return a / b  # Missing division-by-zero guard

def read_secret():
    # Hardcoded secret - security risk
    api_key = "sk-super-secret-key-12345"
    return api_key

class MyProcessor:
    def method(self):
        unused_var = 10   # Unused variable
        items = [1,2,3]
        for i in range(len(items)):  # Should use enumerate
            print(items[i])
`;

// ─── Config ───────────────────────────────────────────────────────────────────
const SEV = {
  error:      { color: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/30',    icon: XCircle,       label: 'Error' },
  warning:    { color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', icon: AlertTriangle, label: 'Warning' },
  convention: { color: 'text-blue-400',   bg: 'bg-blue-500/10',   border: 'border-blue-500/30',   icon: ChevronRight,  label: 'Convention' },
  refactor:   { color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', icon: ChevronRight,  label: 'Refactor' },
};

const CONF_BADGE = {
  high:   'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  medium: 'bg-yellow-500/15  text-yellow-300  border-yellow-500/30',
  low:    'bg-red-500/15     text-red-300     border-red-500/30',
};

const DIFF_STYLES = {
  variables: {
    dark: {
      diffViewerBackground: '#0B0F19',
      addedBackground: '#0d2a1a',
      addedColor: '#86efac',
      removedBackground: '#2a0d0d',
      removedColor: '#fca5a5',
      wordAddedBackground: '#166534',
      wordRemovedBackground: '#7f1d1d',
      addedGutterBackground: '#052e16',
      removedGutterBackground: '#450a0a',
      gutterBackground: '#0f172a',
      gutterBackgroundDark: '#0b1120',
      highlightBackground: '#22c55e1a',
      highlightGutterBackground: '#22c55e0d',
      codeFoldBackground: '#111827',
      emptyLineBackground: '#111827',
      codeFoldContentColor: '#475569',
      diffViewerTitleBackground: '#0f172a',
      diffViewerTitleColor: '#94a3b8',
      diffViewerTitleBorderColor: '#1e293b',
    }
  },
  line: { fontFamily: '"JetBrains Mono", monospace', fontSize: '12px' },
};

// ─── Component ─────────────────────────────────────────────────────────────────
const CodeFixer = () => {
  const [code, setCode]           = useState(SAMPLE_CODE);
  const [fixResult, setFixResult] = useState(null);      // { fixed_code, explanation, confidence, changes }
  const [bugs, setBugs]           = useState([]);
  const [phase, setPhase]         = useState('idle');    // idle | scanning | fixing | autofixing | done | error
  const [errorMsg, setErrorMsg]   = useState('');
  const [view, setView]           = useState('split');   // split | diff | chat
  const [copied, setCopied]       = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const resultsRef = useRef(null);
  const chatEndRef = useRef(null);

  const errorCount   = bugs.filter(b => b.severity === 'error').length;
  const warnCount    = bugs.filter(b => b.severity === 'warning').length;
  const convCount    = bugs.filter(b => ['convention','refactor'].includes(b.severity)).length;

  const scrollResults = () => setTimeout(() => resultsRef.current?.scrollIntoView({ behavior:'smooth' }), 150);
  const scrollChat    = () => setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior:'smooth' }), 100);

  // ── Scan ─────────────────────────────────────────────────────────────────────
  const handleScan = async () => {
    if (!code.trim()) return;
    setPhase('scanning'); setBugs([]); setFixResult(null); setErrorMsg('');
    try {
      const res = await API.post('/scan-repository', { repository_url: '', code });
      setBugs(res.data.findings || []);
      setPhase('scanned');
      scrollResults();
    } catch (e) {
      setPhase('error');
      setErrorMsg(e?.response?.data?.detail || 'Cannot reach backend on port 8000. Make sure uvicorn is running.');
    }
  };

  // ── Fix ──────────────────────────────────────────────────────────────────────
  const handleFix = async () => {
    if (!code.trim()) return;
    setPhase('fixing'); setErrorMsg('');
    try {
      const res = await API.post('/generate-fix', { code, vulnerability_type: 'detected bugs' });
      setFixResult(res.data);
      setPhase('done');
      setView('diff');
      scrollResults();
    } catch (e) {
      setPhase('error');
      setErrorMsg(e?.response?.data?.detail || e?.response?.data?.error || 'AI fix failed. Check your OpenAI API key in bug_fixer.py.');
    }
  };

  // ── Auto-fix all (scan then fix in sequence) ──────────────────────────────
  const handleAutoFix = async () => {
    if (!code.trim()) return;
    setPhase('autofixing'); setBugs([]); setFixResult(null); setErrorMsg('');
    try {
      const scanRes = await API.post('/scan-repository', { repository_url: '', code });
      setBugs(scanRes.data.findings || []);
      const fixRes = await API.post('/generate-fix', { code, vulnerability_type: 'all detected bugs' });
      setFixResult(fixRes.data);
      setPhase('done');
      setView('diff');
      scrollResults();
    } catch (e) {
      setPhase('error');
      setErrorMsg(e?.response?.data?.detail || 'Auto-fix failed. Check backend.');
    }
  };

  // ── Chat ─────────────────────────────────────────────────────────────────────
  const handleChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    const question = chatInput.trim();
    setChatInput('');
    setChatHistory(h => [...h, { role: 'user', text: question }]);
    setChatLoading(true);
    scrollChat();
    try {
      const res = await API.post('/ai-chat', { question, context: code });
      setChatHistory(h => [...h, { role: 'ai', text: res.data.response }]);
    } catch {
      setChatHistory(h => [...h, { role: 'ai', text: 'Error: could not reach AI backend.' }]);
    } finally {
      setChatLoading(false);
      scrollChat();
    }
  };

  const copyFixed = () => {
    if (!fixResult?.fixed_code) return;
    navigator.clipboard.writeText(fixResult.fixed_code);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => { setCode(SAMPLE_CODE); setFixResult(null); setBugs([]); setPhase('idle'); setErrorMsg(''); setChatHistory([]); setView('split'); };

  const isLoading = ['scanning','fixing','autofixing'].includes(phase);

  return (
    <div className="max-w-[1500px] mx-auto w-full pb-14 space-y-6">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight" style={{ fontFamily:'Space Grotesk, sans-serif' }}>
            🛠️ AI Code Fixer
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Detect bugs with pylint → AI explains & fixes → see diff instantly</p>
        </div>
        <button onClick={reset} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-sm transition-all border border-white/5">
          <RotateCcw size={14} /> Reset Demo
        </button>
      </motion.div>

      {/* ── Stats row ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {bugs.length > 0 && (
          <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label:'Total Issues', val: bugs.length,  col:'text-white',       bg:'bg-white/5' },
              { label:'Errors',       val: errorCount,   col:'text-red-400',     bg:'bg-red-500/5' },
              { label:'Warnings',     val: warnCount,    col:'text-yellow-400',  bg:'bg-yellow-500/5' },
              { label:'Conventions',  val: convCount,    col:'text-blue-400',    bg:'bg-blue-500/5' },
            ].map(s => (
              <div key={s.label} className={`${s.bg} border border-white/5 rounded-xl p-4 flex flex-col gap-1`}>
                <span className={`text-3xl font-black font-mono ${s.col}`}>{s.val}</span>
                <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">{s.label}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Code panels ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Input */}
        <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} className="glass-panel rounded-2xl overflow-hidden flex flex-col" style={{ minHeight:400 }}>
          <div className="px-5 py-3 border-b border-white/5 bg-[#0B0F19] flex items-center gap-2">
            <Bug size={16} className="text-red-400" />
            <span className="text-sm font-semibold text-slate-300" style={{ fontFamily:'Space Grotesk, sans-serif' }}>Your Code</span>
            <span className="ml-auto text-xs text-slate-600 font-mono">Python</span>
          </div>
          <Editor height="380px" defaultLanguage="python" value={code} onChange={v => setCode(v || '')} theme="vs-dark"
            options={{ minimap:{enabled:false}, scrollBeyondLastLine:false, fontSize:13, fontFamily:'JetBrains Mono, monospace', padding:{top:12} }} />
        </motion.div>

        {/* Output panel with tabs */}
        <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} className="glass-panel rounded-2xl overflow-hidden flex flex-col" style={{ minHeight:400 }}>
          <div className="px-5 py-2 border-b border-white/5 bg-[#0B0F19] flex items-center gap-1">
            {[
              { id:'split', label:'Fixed Code', icon: CheckCircle2 },
              { id:'diff',  label:'Diff View',  icon: Layers },
              { id:'chat',  label:'Ask AI',      icon: MessageSquare },
            ].map(tab => (
              <button key={tab.id} onClick={() => setView(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                  ${view === tab.id ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}>
                <tab.icon size={12} /> {tab.label}
              </button>
            ))}
            {fixResult && (
              <button onClick={copyFixed} className="ml-auto flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 transition-all">
                <Copy size={11} /> {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>

          {/* Split view */}
          {view === 'split' && (
            <div className="flex-1 relative">
              {!fixResult && phase !== 'fixing' && phase !== 'autofixing' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-600">
                  <Zap size={40} className="opacity-20" />
                  <p className="text-sm text-center max-w-[220px]">Click <strong className="text-slate-500">AI Fix</strong> or <strong className="text-slate-500">Auto-Fix All</strong> to see the corrected code here</p>
                </div>
              )}
              {(phase === 'fixing' || phase === 'autofixing') && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <Loader2 size={36} className="text-blue-400 animate-spin" />
                  <p className="text-sm text-slate-400">{phase === 'autofixing' ? 'Scanning then fixing with AI…' : 'AI is fixing your code…'}</p>
                </div>
              )}
              {fixResult && (
                <Editor height="380px" defaultLanguage="python" value={fixResult.fixed_code} theme="vs-dark"
                  options={{ readOnly:true, minimap:{enabled:false}, scrollBeyondLastLine:false, fontSize:13, fontFamily:'JetBrains Mono, monospace', padding:{top:12} }} />
              )}
            </div>
          )}

          {/* Diff view */}
          {view === 'diff' && (
            <div className="flex-1 overflow-auto custom-scrollbar text-xs">
              {!fixResult ? (
                <div className="h-full flex items-center justify-center text-slate-600 flex-col gap-2">
                  <Eye size={36} className="opacity-20" />
                  <p className="text-sm">Run AI Fix first to see the diff</p>
                </div>
              ) : (
                <ReactDiffViewer
                  oldValue={code}
                  newValue={fixResult.fixed_code}
                  splitView={false}
                  diffMethod={DiffMethod.WORDS}
                  useDarkTheme={true}
                  styles={DIFF_STYLES}
                  leftTitle="Original (Buggy)"
                  rightTitle="AI Fixed"
                />
              )}
            </div>
          )}

          {/* AI Chat view */}
          {view === 'chat' && (
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3 text-sm">
                {chatHistory.length === 0 && (
                  <div className="text-center text-slate-600 pt-8 space-y-2">
                    <MessageSquare size={32} className="mx-auto opacity-20" />
                    <p>Ask anything about your code</p>
                    <div className="flex flex-wrap gap-2 justify-center mt-4">
                      {["Why is this vulnerable?","What is SQL injection?","Explain the division bug"].map(q => (
                        <button key={q} onClick={() => setChatInput(q)}
                          className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-xs text-slate-400 hover:text-slate-200 transition-all border border-white/5">
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <motion.div key={i} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : 'bg-white/5 border border-white/10 text-slate-300 rounded-bl-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 rounded-bl-sm">
                      <div className="flex gap-1.5 items-center text-slate-500">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay:'0ms' }}></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay:'150ms' }}></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay:'300ms' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <form onSubmit={handleChat} className="border-t border-white/5 p-3 flex gap-2">
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Ask about the code bugs…"
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-blue-500/50 focus:bg-white/[0.08] transition-all"
                />
                <button type="submit" disabled={!chatInput.trim() || chatLoading}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition-all">
                  <Send size={15} />
                </button>
              </form>
            </div>
          )}
        </motion.div>
      </div>

      {/* ── Action buttons ─────────────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} className="flex flex-wrap gap-3 justify-center">
        <button id="scan-code-btn" onClick={handleScan} disabled={isLoading}
          className="flex items-center gap-2 px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] hover:-translate-y-0.5">
          {phase === 'scanning' ? <Loader2 size={16} className="animate-spin" /> : <Bug size={16} />}
          {phase === 'scanning' ? 'Scanning…' : 'Scan for Bugs'}
        </button>

        <button id="fix-code-btn" onClick={handleFix} disabled={isLoading}
          className="flex items-center gap-2 px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] hover:-translate-y-0.5">
          {phase === 'fixing' ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
          {phase === 'fixing' ? 'Fixing…' : 'AI Fix Code'}
        </button>

        <button id="autofix-btn" onClick={handleAutoFix} disabled={isLoading}
          className="flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm transition-all shadow-[0_0_25px_rgba(139,92,246,0.35)] hover:shadow-[0_0_35px_rgba(139,92,246,0.55)] hover:-translate-y-0.5">
          {phase === 'autofixing' ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
          {phase === 'autofixing' ? 'Working…' : '⚡ Auto-Fix All'}
        </button>
      </motion.div>

      {/* ── Error banner ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === 'error' && errorMsg && (
          <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-start gap-3">
            <XCircle size={18} className="shrink-0 mt-0.5 text-red-400" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── AI Explanation card ────────────────────────────────────────── */}
      <AnimatePresence>
        {fixResult && (
          <motion.div ref={resultsRef} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            className="glass-panel rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/5 bg-[#0B0F19] flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-purple-400" />
                <h2 className="font-bold text-white text-base" style={{ fontFamily:'Space Grotesk, sans-serif' }}>AI Explanation</h2>
              </div>
              <span className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border ${CONF_BADGE[fixResult.confidence] || CONF_BADGE.medium}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${fixResult.confidence === 'high' ? 'bg-emerald-400' : fixResult.confidence === 'medium' ? 'bg-yellow-400' : 'bg-red-400'} animate-pulse`}></span>
                {fixResult.confidence} confidence
              </span>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-slate-300 text-sm leading-relaxed">{fixResult.explanation}</p>

              {/* Per-change list */}
              {fixResult.changes?.length > 0 && (
                <div className="space-y-2 mt-4">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Changes Made</p>
                  {fixResult.changes.map((c, i) => (
                    <motion.div key={i} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} transition={{ delay: i * 0.05 }}
                      className="flex items-start gap-3 text-sm">
                      <span className="shrink-0 mt-0.5 text-xs font-mono font-bold text-slate-600 bg-slate-800 px-2 py-0.5 rounded">L{c.line}</span>
                      <div>
                        <span className="text-red-400 line-through mr-2 opacity-70">{c.issue}</span>
                        <ArrowRight size={12} className="inline text-slate-600 mr-2" />
                        <span className="text-emerald-400">{c.fix}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bug report list ────────────────────────────────────────────── */}
      <AnimatePresence>
        {bugs.length > 0 && (
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            className="glass-panel rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/5 bg-[#0B0F19] flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Bug size={18} className="text-red-400" />
                <h2 className="font-bold text-white text-base" style={{ fontFamily:'Space Grotesk, sans-serif' }}>Bug Report</h2>
                <span className="text-xs font-mono text-slate-500">({bugs.length} issues)</span>
              </div>
              <div className="ml-auto flex gap-2 flex-wrap">
                {errorCount > 0 && <span className="px-2.5 py-1 rounded-full bg-red-500/15 text-red-400 border border-red-500/20 text-xs font-bold">{errorCount} Errors</span>}
                {warnCount  > 0 && <span className="px-2.5 py-1 rounded-full bg-yellow-500/15 text-yellow-400 border border-yellow-500/20 text-xs font-bold">{warnCount} Warnings</span>}
                {convCount  > 0 && <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/20 text-xs font-bold">{convCount} Conventions</span>}
              </div>
            </div>

            <div className="divide-y divide-white/5">
              {bugs.map((bug, i) => {
                const cfg = SEV[bug.severity] || SEV.convention;
                const Icon = cfg.icon;
                return (
                  <motion.div key={i} initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay: i*0.04 }}
                    className="flex items-start gap-4 px-6 py-4 hover:bg-white/[0.02] transition-colors">
                    <div className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${cfg.bg} ${cfg.border} border`}>
                      <Icon size={13} className={cfg.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-0.5">
                        <span className={`text-xs font-bold uppercase tracking-wider ${cfg.color}`}>{cfg.label}</span>
                        <span className="text-xs text-slate-500 font-mono bg-slate-900 px-2 py-0.5 rounded">Line {bug.line}</span>
                        <span className="text-xs text-slate-600 font-mono">({bug.symbol})</span>
                      </div>
                      <p className="text-sm text-slate-300">{bug.message}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="px-6 py-4 bg-[#0B0F19] border-t border-white/5 flex justify-between items-center">
              <p className="text-xs text-slate-500">Detected with pylint static analysis</p>
              <button onClick={handleAutoFix} disabled={isLoading}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold text-sm transition-all hover:-translate-y-0.5 shadow-[0_0_15px_rgba(139,92,246,0.3)]">
                <Zap size={14} /> Fix All {bugs.length} Issues with AI
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── All-clear state ────────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === 'scanned' && bugs.length === 0 && (
          <motion.div initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0 }}
            className="glass-panel rounded-2xl p-12 flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
              <CheckCircle2 size={32} className="text-green-400" />
            </div>
            <h3 className="text-xl font-bold text-white" style={{ fontFamily:'Space Grotesk, sans-serif' }}>No Bugs Detected!</h3>
            <p className="text-slate-400 text-sm max-w-xs">Pylint found no issues. Your code looks clean. You can still run AI Fix for suggestions.</p>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default CodeFixer;
