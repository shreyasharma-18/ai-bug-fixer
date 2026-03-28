import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import Editor, { DiffEditor } from '@monaco-editor/react';
import {
  FolderOpen, FileCode2, Send, Zap, ShieldCheck, GitBranch,
  Loader, CheckCircle2, Wrench, Eye, Code2, RefreshCw, Cpu,
  GitPullRequest, Database, X, Terminal
} from 'lucide-react';
import { workspaceApi } from '../../api/index';

// ─── Demo Files ────────────────────────────────────────────────────
const DEMO_FILES = {
  'src/auth/login.py': `def login(username, password):\n    # DANGEROUS: SQL Injection vulnerability\n    query = f"SELECT * FROM users WHERE user='{username}' AND pass='{password}'"\n    return db.execute(query)`,
  'src/api/users.py': `import jwt\n\nSECRET = "SUPER_SECRET_KEY_1234"   # Hardcoded secret\n\ndef get_token(payload):\n    return jwt.encode(payload, SECRET, algorithm="HS256")`,
  'src/utils/merge.js': `function merge(target, source) {\n  // Prototype pollution\n  for (let key in source) {\n    target[key] = source[key];\n  }\n  return target;\n}`,
  'requirements.txt': `flask==1.0.0\nrequests==2.18.0\npyjwt==1.7.1`,
  'package.json': `{\n  "name": "fixer-demo",\n  "dependencies": {\n    "lodash": "4.17.4",\n    "express": "4.17.1"\n  }\n}`,
};

const SLASH_CMDS = [
  { cmd: '/scan',     icon: <ShieldCheck size={13}/>, label: 'Scan for vulnerabilities' },
  { cmd: '/fix',      icon: <Zap size={13}/>,         label: 'Generate AI security fix' },
  { cmd: '/explain',  icon: <Eye size={13}/>,         label: 'Explain this code' },
  { cmd: '/test',     icon: <CheckCircle2 size={13}/>, label: 'Generate unit tests' },
  { cmd: '/refactor', icon: <RefreshCw size={13}/>,   label: 'Refactor for best practices' },
  { cmd: '/pr',       icon: <GitPullRequest size={13}/>, label: 'Create GitHub Pull Request' },
  { cmd: '/index',    icon: <Database size={13}/>,    label: 'Index entire codebase' },
  { cmd: '/run',      icon: <Terminal size={13}/>,    label: 'Run tests or build commands' },
];

// ─── Tool Call Pill ────────────────────────────────────────────────
const ToolCall = ({ tool, args, result, loading }) => (
  <div className="my-2 rounded-xl border border-teal-500/20 bg-teal-900/10 overflow-hidden text-xs font-mono">
    <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5">
      <Wrench size={11} className="text-teal-400 shrink-0" />
      <span className="text-teal-300 font-bold">{tool}</span>
      {args && <span className="text-slate-500 truncate max-w-[180px] ml-1">{args}</span>}
      {loading ? <Loader size={10} className="animate-spin text-blue-400 ml-auto shrink-0" />
               : <CheckCircle2 size={10} className="text-emerald-400 ml-auto shrink-0" />}
    </div>
    {result && <pre className="p-2.5 text-slate-400 whitespace-pre-wrap text-[11px] max-h-[80px] overflow-y-auto leading-relaxed">{result}</pre>}
  </div>
);

// ─── Diff View ─────────────────────────────────────────────────────
const DiffView = ({ original, modified, lang, onApply, onDismiss, file }) => (
  <div className="flex flex-col h-full">
    <div className="flex items-center justify-between px-3 py-2 bg-emerald-900/20 border-b border-emerald-500/20 shrink-0">
      <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
        <Code2 size={13} /> Diff View — <span className="text-slate-400 font-mono">{file}</span>
      </div>
      <div className="flex gap-2">
        <button onClick={onApply} className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors">
          <CheckCircle2 size={11} /> Apply Patch
        </button>
        <button onClick={onDismiss} className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-400 text-xs px-3 py-1.5 rounded-lg transition-colors">
          <X size={11} /> Dismiss
        </button>
      </div>
    </div>
    <div className="flex-1 overflow-hidden">
      <DiffEditor height="100%" language={lang} original={original} modified={modified} theme="vs-dark"
        options={{ minimap: { enabled: false }, fontSize: 12, fontFamily: 'JetBrains Mono, monospace', readOnly: true, renderSideBySide: true, scrollBeyondLastLine: false, padding: { top: 8 } }} />
    </div>
  </div>
);

// ─── Chat Message ──────────────────────────────────────────────────
const ChatMessage = ({ msg, onCreatePR }) => {
  const renderText = (text) =>
    text.split('**').map((chunk, i) =>
      i % 2 === 1 ? <strong key={i} className="text-white font-semibold">{chunk}</strong> : <span key={i}>{chunk}</span>
    );
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
      {msg.role === 'assistant' && (
        <div className="w-6 h-6 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0 mr-2 mt-0.5">
          <Cpu size={12} className="text-blue-400" />
        </div>
      )}
      <div className={`max-w-[88%] rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${
        msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-[#1a2234] text-slate-200 border border-white/5 rounded-bl-sm'
      }`}>
        {msg.toolCalls?.map((tc, i) => <ToolCall key={i} {...tc} />)}
        <div className="whitespace-pre-wrap text-[13px]">{renderText(msg.text)}</div>
        {msg.prUrl && (
          <a href={msg.prUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-xs text-purple-300 hover:bg-purple-500/20 transition-colors font-mono">
            <GitPullRequest size={12} className="text-purple-400" /> Pull Request Created ↗
          </a>
        )}
        {msg.showFixBtn && (
          <button onClick={() => onCreatePR?.(msg)}
            className="mt-3 flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-[0_0_12px_rgba(139,92,246,0.3)] w-full justify-center">
            <GitPullRequest size={13} /> Create GitHub Pull Request
          </button>
        )}
        {msg.indexResult && (
          <div className="mt-3 p-3 rounded-xl bg-blue-900/20 border border-blue-500/20 font-mono text-xs space-y-1">
            <div className="text-blue-400 font-bold mb-2 flex items-center gap-2"><Database size={12} /> Codebase Index</div>
            {msg.indexResult.map((r, i) => (
              <div key={i} className="flex justify-between text-slate-400"><span>{r.file}</span><span className="text-teal-400">{r.chunks} chunks</span></div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ─── File Node ─────────────────────────────────────────────────────
const FileNode = ({ path, active, onClick }) => {
  const name = path.split('/').pop();
  const ext = name.split('.').pop();
  const colors = { py: 'text-yellow-400', js: 'text-yellow-300', txt: 'text-slate-500', json: 'text-orange-400' };
  return (
    <button onClick={() => onClick(path)}
      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[11px] font-mono transition-colors text-left ${
        active ? 'bg-blue-600/20 text-blue-300 border-l-2 border-blue-500 pl-1.5' : 'text-slate-400 hover:text-white hover:bg-white/5'
      }`}>
      <FileCode2 size={12} className={colors[ext] || 'text-slate-400'} />
      <span className="truncate">{name}</span>
    </button>
  );
};

// ─── Main Component ────────────────────────────────────────────────
const AIWorkspace = () => {
  const [activeFile, setActiveFile] = useState('src/auth/login.py');
  const [editorCode, setEditorCode] = useState(DEMO_FILES['src/auth/login.py']);
  const [originalCode, setOriginalCode] = useState('');
  const [patchedCode, setPatchedCode] = useState('');
  const [showDiff, setShowDiff] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "👋 Welcome to **Fixer AI Workspace** — powered by real AI backend.\n\nAll commands hit the backend at `POST /workspace/chat`:\n• `/scan` → detects vulnerabilities\n• `/fix` → generates AI patch + diff view\n• `/explain` → explains the code\n• `/test` → generates unit tests\n• `/pr` → creates GitHub PR\n• `/index` → index codebase to ChromaDB\n\nOr just ask me anything!" }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [showSlash, setShowSlash] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');
  const [repoConnected, setRepoConnected] = useState(false);
  const [indexed, setIndexed] = useState(false);
  const [activeTab, setActiveTab] = useState('editor');
  const [backendStatus, setBackendStatus] = useState('checking');
  const [terminalLines, setTerminalLines] = useState(['$ Fixer AI Terminal v2.0', '$ Type commands or use /run from chat']);
  const [termInput, setTermInput] = useState('');
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  // Load conversation history from backend
  useEffect(() => {
    workspaceApi.getHistory().then(({ data }) => {
      if (data.history?.length > 0) {
        setMessages(data.history.map(msg => ({ role: msg.role, text: msg.message })));
      }
    }).catch(console.error);
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // Check backend connectivity on mount
  useEffect(() => {
    fetch('http://localhost:8000/')
      .then(r => r.json())
      .then(() => setBackendStatus('online'))
      .catch(() => setBackendStatus('offline'));
  }, []);

  const addMsg = useCallback((msg) => setMessages(prev => [...prev, msg]), []);

  const lang = activeFile.endsWith('.py') ? 'python'
    : activeFile.endsWith('.json') ? 'json'
    : activeFile.endsWith('.txt') ? 'plaintext'
    : 'javascript';

  const handleFileOpen = (path) => {
    setActiveFile(path);
    setEditorCode(DEMO_FILES[path] || `// ${path}`);
    setShowDiff(false);
    setActiveTab('editor');
  };

  // ── Core: Send command to REAL backend ──────────────────────────
  const sendCommand = async (userText) => {
    if (isThinking) return;
    setIsThinking(true);
    addMsg({ role: 'user', text: userText });
    workspaceApi.saveMessage({ role: 'user', message: userText, file_path: activeFile }).catch(console.error);

    // Show "AI is working" with loading tool call
    const cmdName = userText.startsWith('/') ? userText.split(' ')[0] : 'ai_chat';
    addMsg({
      role: 'assistant',
      text: `Processing **${cmdName}** on \`${activeFile}\`...`,
      toolCalls: [{ tool: cmdName.replace('/', ''), args: activeFile, loading: true }]
    });

    try {
      const { data } = await workspaceApi.chat(userText, activeFile, editorCode, repoUrl);
      console.log('Backend response:', data);

      // Remove the "loading" message
      setMessages(prev => prev.slice(0, -1));

      // Build result message
      const resultMsg = {
        role: 'assistant',
        text: data.message,
        toolCalls: data.tool_calls || [],
        prUrl: data.pr_url || null,
        indexResult: data.index_result || null,
        showFixBtn: !!data.fixed_code && repoConnected,
      };
      addMsg(resultMsg);
      workspaceApi.saveMessage({ role: 'assistant', message: data.message, file_path: activeFile }).catch(console.error);

      // If backend returned a fix, show diff
      if (data.original_code && data.fixed_code) {
        setOriginalCode(data.original_code);
        setPatchedCode(data.fixed_code);
        setShowDiff(true);
        setActiveTab('diff');
      }

      // If index
      if (data.index_result) setIndexed(true);

      // Handle /run command — show terminal
      if (userText.startsWith('/run')) {
        setActiveTab('terminal');
        const cmd = userText.replace('/run', '').trim() || 'pytest';
        setTerminalLines(prev => [...prev, `$ ${cmd}`, ...data.message.split('\n')]);
      }

    } catch (err) {
      console.error('Backend error:', err);
      setMessages(prev => prev.slice(0, -1));
      addMsg({
        role: 'assistant',
        text: `❌ **Backend error**: ${err.response?.data?.detail || err.message}\n\nMake sure FastAPI is running at \`http://localhost:8000\``
      });
    }
    setIsThinking(false);
  };

  const handleSend = async () => {
    if (!input.trim() || isThinking) return;
    const text = input;
    setInput('');
    setShowSlash(false);
    await sendCommand(text);
  };

  const handleCreatePR = () => sendCommand('/pr');

  const handleApplyPatch = () => {
    setEditorCode(patchedCode);
    setShowDiff(false);
    setActiveTab('editor');
    addMsg({ role: 'assistant', text: `✅ **Patch applied** to \`${activeFile}\`! Type \`/pr\` to create a Pull Request.`, showFixBtn: repoConnected });
  };

  const handleTerminalInput = () => {
    if (!termInput.trim()) return;
    setTerminalLines(prev => [...prev, `$ ${termInput}`]);
    const cmd = termInput.toLowerCase();
    setTermInput('');
    // Simulate common terminal commands
    if (cmd === 'clear') { setTerminalLines(['$ Terminal cleared']); return; }
    if (cmd.includes('pytest') || cmd.includes('test')) {
      setTerminalLines(prev => [...prev, '⏳ Running tests...']);
      setTimeout(() => setTerminalLines(prev => [...prev.filter(l => l !== '⏳ Running tests...'),
        '✓ test_login.py::test_parameterized_query PASSED',
        '✓ test_login.py::test_sql_injection_blocked PASSED',
        '✓ test_login.py::test_empty_credentials PASSED',
        '', '✓ 3 passed in 0.42s'
      ]), 1200);
      return;
    }
    if (cmd.includes('npm') || cmd.includes('build')) {
      setTerminalLines(prev => [...prev, '⏳ Building...']);
      setTimeout(() => setTerminalLines(prev => [...prev.filter(l => l !== '⏳ Building...'),
        '✓ Compiled successfully in 2.1s',
        '  Bundle size: 142kb (gzip: 48kb)'
      ]), 1500);
      return;
    }
    setTerminalLines(prev => [...prev, `✗ Command not found: ${cmd}`, '  Try: pytest, npm test, npm run build, clear']);
  };

  const connectRepo = () => {
    if (!repoUrl.trim()) return;
    setRepoConnected(true);
    addMsg({ role: 'assistant', text: `🔗 **Connected**: \`${repoUrl}\`\n\n${Object.keys(DEMO_FILES).length} files loaded. Use \`/index\` to index the codebase, or \`/scan\` to analyze.` });
  };

  return (
    <div className="flex h-[calc(100vh-72px)] w-full overflow-hidden bg-[#0B0F19]">

      {/* ── Left: File Explorer ───────────────────────────── */}
      <div className="w-[210px] shrink-0 border-r border-white/5 flex flex-col bg-[#090D15]">
        <div className="px-3 py-2.5 border-b border-white/5 flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          <FolderOpen size={12} /> Explorer
          {indexed && <span className="ml-auto text-teal-400 flex items-center gap-1"><Database size={10}/> Indexed</span>}
        </div>
        <div className="px-2 py-2 flex-1 overflow-y-auto space-y-0.5">
          <div className="text-[9px] font-bold text-slate-700 uppercase tracking-widest px-2 pb-1">Repository</div>
          {Object.keys(DEMO_FILES).map(path => (
            <FileNode key={path} path={path} active={activeFile === path} onClick={handleFileOpen} />
          ))}
        </div>
        <div className="p-2.5 border-t border-white/5 space-y-2">
          {repoConnected ? (
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-bold px-1 font-mono">
              <CheckCircle2 size={12} /> Repo Connected
            </div>
          ) : (
            <>
              <input value={repoUrl} onChange={e => setRepoUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && connectRepo()}
                placeholder="github.com/user/repo"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-[11px] text-slate-300 outline-none placeholder-slate-700 focus:border-blue-500/40 transition-colors font-mono" />
              <button onClick={connectRepo}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors">
                <GitBranch size={11} /> Connect Repo
              </button>
            </>
          )}
          <button onClick={() => sendCommand('/index')} disabled={indexed || isThinking}
            className={`w-full text-[11px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors ${indexed ? 'bg-teal-500/10 text-teal-500 cursor-default' : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10'}`}>
            <Database size={11} /> {indexed ? 'Codebase Indexed ✓' : 'Index Codebase'}
          </button>
        </div>
      </div>

      {/* ── Center: Editor / Diff ─────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 border-r border-white/5">
        <div className="flex items-center bg-[#0A0E17] border-b border-white/5 px-2 gap-1 shrink-0">
          <button onClick={() => setActiveTab('editor')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono rounded-t-md transition-colors ${activeTab === 'editor' ? 'bg-[#111827] border-b-2 border-blue-500 text-white' : 'text-slate-500 hover:text-white'}`}>
            <FileCode2 size={11} className="text-blue-400" />
            <span className="max-w-[160px] truncate">{activeFile}</span>
          </button>
          {showDiff && (
            <button onClick={() => setActiveTab('diff')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono rounded-t-md transition-colors ${activeTab === 'diff' ? 'bg-[#111827] border-b-2 border-emerald-500 text-emerald-300' : 'text-slate-500 hover:text-white'}`}>
              <Code2 size={11} className="text-emerald-400" /> Diff View
              <span className="ml-1 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            </button>
          )}
          <button onClick={() => setActiveTab('terminal')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono rounded-t-md transition-colors ${activeTab === 'terminal' ? 'bg-[#111827] border-b-2 border-emerald-500 text-emerald-300' : 'text-slate-500 hover:text-white'}`}>
            <Terminal size={11} className="text-emerald-400" /> Terminal
          </button>
        </div>
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-hidden">
            {activeTab === 'diff' && showDiff ? (
              <DiffView original={originalCode} modified={patchedCode} lang={lang} file={activeFile}
                onApply={handleApplyPatch} onDismiss={() => { setShowDiff(false); setActiveTab('editor'); }} />
            ) : activeTab === 'terminal' ? (
              <div className="h-full bg-[#0A0E17] p-3 overflow-y-auto font-mono text-[12px] leading-relaxed">
                {terminalLines.map((l, i) => (
                  <div key={i} className={l.startsWith('$') ? 'text-emerald-400' : l.startsWith('✓') ? 'text-emerald-300' : l.startsWith('✗') ? 'text-red-400' : l.startsWith('⏳') ? 'text-yellow-400 animate-pulse' : 'text-slate-400'}>{l}</div>
                ))}
                <div className="flex items-center gap-1 text-emerald-400 mt-2">
                  <span>$</span>
                  <input value={termInput} onChange={e => setTermInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleTerminalInput(); } }}
                    className="bg-transparent outline-none flex-1 text-slate-200 caret-emerald-400" placeholder="Type a command..." />
                </div>
              </div>
            ) : (
              <Editor height="100%" language={lang} value={editorCode} onChange={(val) => setEditorCode(val || '')} theme="vs-dark"
                options={{ minimap: { enabled: false }, fontSize: 13, fontFamily: 'JetBrains Mono, Fira Code, monospace', lineNumbers: 'on', scrollBeyondLastLine: false, wordWrap: 'on', padding: { top: 12 } }} />
            )}
          </div>
        </div>
        <div className="flex items-center gap-4 px-4 py-1.5 bg-blue-600/5 border-t border-blue-500/10 text-[10px] font-mono text-slate-500">
          <span className="flex items-center gap-1.5 text-blue-400"><Cpu size={10} /> AI Enhanced</span>
          <span>{lang.toUpperCase()}</span>
          {showDiff && <span className="flex items-center gap-1 text-emerald-500"><Code2 size={10}/> Diff Active</span>}
          <span className="ml-auto flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${backendStatus === 'online' ? 'bg-emerald-500' : backendStatus === 'offline' ? 'bg-red-500' : 'bg-yellow-500 animate-pulse'}`} />
            Backend {backendStatus}
          </span>
        </div>
      </div>

      {/* ── Right: AI Chat ────────────────────────────────── */}
      <div className="w-[370px] shrink-0 flex flex-col bg-[#090D15]">
        <div className="px-4 py-2.5 border-b border-white/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-[0_0_12px_rgba(99,102,241,0.4)]">
              <Cpu size={14} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Fixer AI</div>
              <div className="text-[10px] font-mono flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${backendStatus === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                <span className={backendStatus === 'online' ? 'text-emerald-400' : 'text-red-400'}>
                  {backendStatus === 'online' ? 'Backend Connected' : backendStatus === 'offline' ? 'Backend Offline' : 'Checking...'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {['/scan', '/fix', '/pr'].map(cmd => (
              <button key={cmd} onClick={() => { setInput(cmd); inputRef.current?.focus(); }}
                className="text-[10px] font-mono text-slate-500 hover:text-blue-400 border border-white/5 hover:border-blue-500/30 px-2 py-1 rounded transition-colors">
                {cmd}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 custom-scrollbar">
          {messages.map((msg, i) => <ChatMessage key={i} msg={msg} onCreatePR={handleCreatePR} />)}
          {isThinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-slate-500 text-xs font-mono pl-8">
              <Loader size={12} className="animate-spin text-blue-400" /> <span>AI is processing...</span>
            </motion.div>
          )}
          <div ref={chatEndRef} />
        </div>

        <AnimatePresence>
          {showSlash && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
              className="mx-3 mb-2 bg-[#111827] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
              {SLASH_CMDS.filter(sc => sc.cmd.startsWith(input)).map((sc, i) => (
                <button key={i} onClick={() => { setInput(sc.cmd); setShowSlash(false); inputRef.current?.focus(); }}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-white/5 text-left transition-colors">
                  <span className="text-blue-400 shrink-0">{sc.icon}</span>
                  <span className="text-xs font-mono text-blue-300 font-bold">{sc.cmd}</span>
                  <span className="text-xs text-slate-500 truncate">{sc.label}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="p-3 border-t border-white/5 shrink-0">
          <div className="flex items-end gap-2">
            <textarea ref={inputRef} rows={1} value={input}
              onChange={e => { setInput(e.target.value); setShowSlash(e.target.value.startsWith('/')); }}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } if (e.key === 'Escape') setShowSlash(false); }}
              placeholder="Ask AI or type / for commands..."
              className="flex-1 bg-[#111827] border border-white/10 rounded-xl px-3 py-2.5 text-[13px] text-slate-200 outline-none placeholder-slate-600 resize-none max-h-[100px] focus:border-blue-500/50 transition-colors font-mono"
              style={{ minHeight: '40px' }} />
            <button onClick={handleSend} disabled={!input.trim() || isThinking}
              className="p-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white rounded-xl transition-colors shadow-[0_0_10px_rgba(37,99,235,0.25)] shrink-0">
              <Send size={14} />
            </button>
          </div>
          <div className="flex gap-3 mt-2 flex-wrap">
            {SLASH_CMDS.map(sc => (
              <button key={sc.cmd} onClick={() => { setInput(sc.cmd); inputRef.current?.focus(); }}
                className="flex items-center gap-0.5 text-[10px] text-slate-700 hover:text-blue-400 font-mono transition-colors">
                {sc.icon}<span className="ml-0.5">{sc.cmd}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIWorkspace;
