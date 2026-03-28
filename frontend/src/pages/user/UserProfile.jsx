import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User, Shield, Bell, Key, CreditCard, LogOut, Camera,
  CheckCircle2, Edit3, Save, Github, Mail, Lock,
  BarChart2, Bug, Zap, Activity
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'integrations', label: 'Integrations', icon: Github },
];

const statsData = [
  { label: 'Repos Scanned', value: '24', icon: BarChart2, color: 'blue' },
  { label: 'Bugs Fixed', value: '187', icon: Bug, color: 'emerald' },
  { label: 'AI Fixes', value: '1,204', icon: Zap, color: 'purple' },
  { label: 'Uptime', value: '99.9%', icon: Activity, color: 'teal' },
];

const UserProfile = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('Alex Rivet');
  const [email, setEmail] = useState('alex.rivet@fixer.ai');
  const [bio, setBio] = useState('Security engineer and AI enthusiast. Building the future of autonomous bug fixing at Fixer AI.');
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) onLogout();
    navigate('/login');
  };

  const handleSave = () => {
    setEditing(false);
  };

  return (
    <div className="max-w-5xl mx-auto w-full pb-12 px-6 space-y-8">

      {/* Profile Hero */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-2xl p-6 border border-white/5 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="flex flex-wrap items-center gap-6 relative z-10">
          {/* Avatar */}
          <div className="relative group cursor-pointer">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-2xl font-black shadow-[0_0_30px_rgba(59,130,246,0.4)]">
              AR
            </div>
            <div className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera size={18} className="text-white" />
            </div>
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#111827] shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-white">{name}</h1>
            <p className="text-slate-400 text-sm font-mono mt-0.5">{email}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold">Pro Plan</span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400 text-xs font-bold">Member since Mar 2025</span>
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {editing ? (
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all"
              >
                <Save size={14} /> Save Changes
              </button>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-semibold text-sm transition-all"
              >
                <Edit3 size={14} /> Edit Profile
              </button>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-semibold text-sm transition-all"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 relative z-10">
          {statsData.map((stat, i) => (
            <div key={i} className={`p-4 rounded-xl bg-${stat.color}-500/5 border border-${stat.color}-500/10`}>
              <div className={`flex items-center gap-2 mb-1`}>
                <stat.icon size={14} className={`text-${stat.color}-400`} />
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{stat.label}</span>
              </div>
              <div className={`text-2xl font-black text-${stat.color}-400 font-mono tracking-tight`}>{stat.value}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Tabs + Content */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

        {/* Tab nav */}
        <div className="md:col-span-1 space-y-1">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all text-left ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all text-left mt-4"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
          className="md:col-span-3 space-y-5"
        >

          {activeTab === 'profile' && (
            <>
              <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-5">
                <h2 className="text-base font-bold text-white">Personal Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
                    <input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      disabled={!editing}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-blue-500/50 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                    <input
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      disabled={!editing}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-blue-500/50 disabled:opacity-60 disabled:cursor-not-allowed transition-all font-mono"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Bio</label>
                    <textarea
                      value={bio}
                      onChange={e => setBio(e.target.value)}
                      disabled={!editing}
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-blue-500/50 disabled:opacity-60 disabled:cursor-not-allowed transition-all resize-none"
                    />
                  </div>
                </div>
                {editing && (
                  <div className="flex justify-end gap-3 pt-2 border-t border-white/5">
                    <button onClick={() => setEditing(false)} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white text-sm font-semibold transition-colors">Cancel</button>
                    <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all">
                      <Save size={14} /> Save Changes
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'security' && (
            <>
              <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2"><Lock size={16} className="text-blue-400" /> Change Password</h2>
                {['Current Password', 'New Password', 'Confirm Password'].map(label => (
                  <div key={label} className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-blue-500/50 transition-all font-mono"
                    />
                  </div>
                ))}
                <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all mt-2">
                  <Key size={14} /> Update Password
                </button>
              </div>

              <div className="glass-panel rounded-2xl p-6 border border-white/5">
                <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4"><Shield size={16} className="text-emerald-400" /> Two-Factor Authentication</h2>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-300">Authenticator App</p>
                    <p className="text-xs text-slate-500 mt-0.5">Use Google Authenticator or Authy</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                    <CheckCircle2 size={13} /> Enabled
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'notifications' && (
            <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2"><Bell size={16} className="text-blue-400" /> Notification Preferences</h2>
              {[
                { label: 'Critical vulnerabilities detected', desc: 'Immediate alerts for critical risks', enabled: true },
                { label: 'AI Fix ready for review', desc: 'When an automated patch is ready', enabled: true },
                { label: 'Scan completed', desc: 'After every repository scan', enabled: false },
                { label: 'PR merged successfully', desc: 'When an AI-generated PR is merged', enabled: true },
                { label: 'Weekly security digest', desc: 'Summary of all activity', enabled: false },
              ].map((notif, i) => (
                <div key={i} className="flex items-start justify-between py-3 border-b border-white/5 last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-slate-200">{notif.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{notif.desc}</p>
                  </div>
                  <div className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${notif.enabled ? 'bg-blue-600' : 'bg-white/10'} relative shrink-0 ml-4 mt-0.5`}>
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${notif.enabled ? 'left-6' : 'left-1'}`} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2"><Github size={16} className="text-slate-400" /> Connected Services</h2>
              {[
                { name: 'GitHub', icon: Github, connected: true, username: 'alex-rivet' },
                { name: 'Slack', icon: Bell, connected: false },
                { name: 'Jira', icon: Activity, connected: false },
              ].map((service, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                      <service.icon size={18} className="text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-200">{service.name}</p>
                      {service.connected && <p className="text-xs text-slate-500 font-mono">@{service.username}</p>}
                    </div>
                  </div>
                  <button className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    service.connected
                      ? 'text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20'
                      : 'text-blue-400 bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20'
                  }`}>
                    {service.connected ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              ))}
            </div>
          )}

        </motion.div>
      </div>
    </div>
  );
};

export default UserProfile;
