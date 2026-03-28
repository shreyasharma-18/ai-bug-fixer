import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Database,
  Bug,
  FileText,
  Settings,
  LogOut,
  ActivitySquare,
  BarChart2,
  PackageSearch,
  BrainCircuit,
  Wrench,
  User,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

const Sidebar = ({ onLogout }) => {
  const navigate = useNavigate();

  const navGroups = [
    {
      label: 'AI Tools',
      items: [
        { to: '/workspace', label: 'AI Workspace', icon: BrainCircuit, highlight: true, badge: 'AI' },
        { to: '/code-fixer', label: 'Code Fixer', icon: Wrench, badge: 'LIVE' },
      ]
    },
    {
      label: 'Monitoring',
      items: [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/repositories', label: 'Repositories', icon: Database },
        { to: '/bugs', label: 'Threats', icon: Bug },
        { to: '/analytics', label: 'Analytics', icon: BarChart2 },
      ]
    },
    {
      label: 'Actions',
      items: [
        { to: '/pull-requests', label: 'Auto-Fix PRs', icon: FileText },
        { to: '/dependencies', label: 'Dependencies', icon: PackageSearch },
        { to: '/scan', label: 'Run Scan', icon: ShieldCheck },
      ]
    },
    {
      label: 'Account',
      items: [
        { to: '/settings', label: 'Settings', icon: Settings },
        { to: '/profile', label: 'My Profile', icon: User },
      ]
    }
  ];

  const handleLogout = () => {
    if (onLogout) onLogout();
    navigate('/login');
  };

  return (
    <aside className="w-[240px] bg-[#080C14] flex flex-col min-h-screen border-r border-white/[0.04] shrink-0">
      
      {/* Logo */}
      <div className="p-5 flex items-center gap-3 border-b border-white/[0.04]">
        <div className="h-9 w-9 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-[0_0_15px_rgba(59,130,246,0.4)]">
          <ActivitySquare size={18} />
        </div>
        <div>
          <h1 className="font-bold text-base leading-tight text-white">Fixer AI</h1>
          <p className="text-[10px] font-bold text-slate-500 mt-0.5 flex items-center gap-1.5 uppercase tracking-widest">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Online
          </p>
        </div>
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 py-4 overflow-y-auto custom-scrollbar">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-4">
            <p className="px-4 mb-1.5 text-[9px] font-black text-slate-600 uppercase tracking-[0.15em]">
              {group.label}
            </p>
            <div className="px-2 space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/dashboard'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all font-medium text-sm relative group
                    ${
                      isActive
                        ? item.highlight
                          ? 'bg-blue-600/90 text-white shadow-[0_0_15px_rgba(37,99,235,0.35)]'
                          : 'bg-white/[0.06] text-white'
                        : item.highlight
                        ? 'text-blue-400 hover:bg-blue-900/20 hover:text-blue-300'
                        : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.05]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && !item.highlight && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-blue-500 rounded-r-full" />
                      )}
                      <item.icon size={16} strokeWidth={isActive ? 2.5 : 2} />
                      <span>{item.label}</span>
                      {item.badge === 'AI' && (
                        <span className="ml-auto text-[9px] font-black bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded-full uppercase tracking-widest">AI</span>
                      )}
                      {item.badge === 'LIVE' && (
                        <span className="ml-auto text-[9px] font-black bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-full uppercase tracking-widest flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />LIVE
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-white/[0.04]">
        <div className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.04] transition-colors group cursor-pointer mb-1">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center text-white text-xs font-black shadow-[0_0_10px_rgba(34,211,238,0.3)] shrink-0">
            AR
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-200 truncate leading-tight">Alex Rivet</p>
            <p className="text-[10px] text-slate-600 font-mono truncate">Pro Plan</p>
          </div>
          <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors shrink-0" />
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
