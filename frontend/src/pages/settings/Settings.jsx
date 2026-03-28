import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, ShieldCheck, Github, Zap, CheckCircle2, ChevronRight, HardDrive, Bell, Loader } from 'lucide-react';
import { settingsApi } from '../../api';

const Settings = () => {
  const [githubConnected, setGithubConnected] = useState(false);
  const [gitlabConnected, setGitlabConnected] = useState(false);
  const [gitlabToken, setGitlabToken] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load initial settings
    settingsApi.getSettings().then(res => {
        setGithubConnected(res.data.github_connected);
        setGitlabConnected(res.data.gitlab_connected);
        setGitlabToken(res.data.gitlab_token);
        setIsLoading(false);
    }).catch(err => {
        console.error("Failed to load settings from db", err);
        setIsLoading(false);
    });
  }, []);

  const handleUpdateGithub = async () => {
     const newState = !githubConnected;
     setGithubConnected(newState);
     await settingsApi.updateSettings({ github_connected: newState });
  };

  const handleUpdateGitlab = async () => {
     const newState = !gitlabConnected;
     setGitlabConnected(newState);
     await settingsApi.updateSettings({ gitlab_connected: newState, gitlab_token: gitlabToken });
  };

  const handleTokenChange = async (e) => {
     setGitlabToken(e.target.value);
  };

  const saveToken = async () => {
     await settingsApi.updateSettings({ gitlab_token: gitlabToken });
     alert("GitLab token saved to database!");
  };

  const handleDeleteWorkspace = async () => {
     if(window.confirm('Are you sure you want to permanently destory this workspace and database records?')) {
        await settingsApi.resetWorkspace();
        setGithubConnected(false);
        setGitlabConnected(false);
        setGitlabToken('');
        alert("Workspace reset successfully.");
     }
  };
  
  return (
    <div className="max-w-4xl mx-auto w-full pb-10 space-y-8">
      <div>
         <h2 className="text-3xl font-bold font-[Space_Grotesk] tracking-tight text-white mb-1">Platform Settings</h2>
         <p className="text-slate-400 font-medium text-sm">Configure your AI defense parameters and integrations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 block">
         {/* Settings Sidebar Nav */}
         <div className="md:col-span-1 space-y-1 block">
           {[
             { name: 'Integrations', icon: <Github size={16}/>, active: true },
             { name: 'Defense Engine', icon: <ShieldCheck size={16}/>, active: false },
             { name: 'Billing Plan', icon: <Zap size={16}/>, active: false },
             { name: 'Notifications', icon: <Bell size={16}/>, active: false },
             { name: 'Data Storage', icon: <HardDrive size={16}/>, active: false },
           ].map((tab, i) => (
             <button key={i} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-default ${tab.active ? 'bg-blue-600 font-bold text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                {tab.icon} {tab.name}
             </button>
           ))}
         </div>

         {/* Configuration Panel */}
         <div className="md:col-span-3 space-y-6">
            
            {/* Github Connect */}
            <motion.div 
               initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
               className="glass-panel p-6 rounded-2xl border border-white/5 bg-[#111827]"
            >
               <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2 tracking-tight"><Github size={20} /> GitHub Workspace</h3>
                    <p className="text-sm text-slate-400 mt-1 max-w-sm">Connect your GitHub organization to automatically sync repositories for AI scanning.</p>
                  </div>
                  <button 
                     disabled={isLoading}
                     onClick={handleUpdateGithub}
                     className={`px-4 py-2 rounded-lg font-bold text-sm transition-all shadow-sm ${githubConnected ? 'bg-zinc-800 text-zinc-400 cursor-default' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]'}`}
                  >
                    {isLoading ? <Loader size={16} className="animate-spin" /> : githubConnected ? <span className="flex items-center gap-2"><CheckCircle2 size={16}/> Connected</span> : 'Connect Provider'}
                  </button>
               </div>
               {githubConnected && (
                 <div className="mt-4 p-4 rounded-xl bg-black border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <img src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png" className="w-8 h-8 filter invert rounded-full opacity-80" alt="gh"/>
                       <div>
                         <p className="text-sm font-bold text-white tracking-widest">fixer-ai-engine</p>
                         <p className="text-xs font-mono text-emerald-400">Sync Active • 4 Repositories</p>
                       </div>
                    </div>
                    <button className="text-xs text-red-500 font-bold hover:text-red-400 bg-red-500/10 px-3 py-1.5 rounded disabled:pointer-events-none" onClick={handleUpdateGithub}>Disconnect</button>
                 </div>
               )}
            </motion.div>

            {/* Gitlab Connect */}
            <motion.div 
               initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
               className="glass-panel p-6 rounded-2xl border border-white/5 bg-[#111827]"
            >
               <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-tight">GitLab Self-Hosted</h3>
                    <p className="text-sm text-slate-400 mt-1 max-w-sm">Configure webhooks and API tokens for private GitLab instances.</p>
                  </div>
                  <button 
                     disabled={isLoading}
                     onClick={handleUpdateGitlab}
                     className={`px-4 py-2 rounded-lg font-bold text-sm transition-all shadow-sm ${gitlabConnected ? 'bg-zinc-800 text-zinc-400 cursor-default' : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white'}`}
                  >
                    {isLoading ? <Loader size={16} className="animate-spin" /> : gitlabConnected ? <span className="flex items-center gap-2"><CheckCircle2 size={16}/> Verified</span> : 'Configure Tokens'}
                  </button>
               </div>
               
               {gitlabConnected && (
                 <div className="mt-6 flex items-center gap-4 text-xs font-mono">
                    <input type="text" value={gitlabToken} onChange={handleTokenChange} placeholder="glpat-xxxxxxxxxxxxxxxxxxxx" className="w-full bg-black/50 border border-white/10 rounded px-3 py-2 text-slate-500" />
                    <button onClick={saveToken} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded">Save</button>
                 </div>
               )}
            </motion.div>

            {/* Danger Zone */}
            <motion.div 
               initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
               className="glass-panel p-6 rounded-2xl border border-red-500/20 bg-red-500/5 mt-10"
            >
               <h3 className="text-lg font-bold text-red-400 tracking-tight">Danger Zone</h3>
               <p className="text-sm text-slate-400 mt-1">Permanently destruct all synced repository data and AI models associated with your workspace.</p>
               <button onClick={handleDeleteWorkspace} className="mt-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold px-4 py-2 rounded-lg text-sm transition-all tracking-widest uppercase shadow-[0_0_15px_rgba(239,68,68,0.2)]">Delete Workspace</button>
            </motion.div>

         </div>
      </div>

    </div>
  );
};

export default Settings;