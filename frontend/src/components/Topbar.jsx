import React from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, ActivitySquare, User, Bell, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Topbar = ({ onLogout }) => {
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/repositories', label: 'Repositories' },
    { to: '/bugs', label: 'Threats' },
    { to: '/analytics', label: 'Analytics' },
    { to: '/code-fixer', label: 'Code Fixer' },
  ];

  const handleLogout = () => {
    setShowUserMenu(false);
    if (onLogout) onLogout();
    navigate('/login');
  };

  return (
    <header className="h-[60px] border-b border-white/[0.05] flex items-center justify-between px-6 bg-[#080C14]/90 backdrop-blur-xl sticky top-0 z-40 shadow-sm shrink-0">
      
      {/* Main Nav */}
      <nav className="hidden md:flex items-center gap-0.5 h-full">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative px-3.5 py-2 rounded-lg font-medium text-sm transition-colors
              ${isActive ? 'text-white bg-white/[0.06]' : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.04]'}`
            }
          >
            {({ isActive }) => (
              <>
                <span className="relative z-10">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="topbar-indicator"
                    className="absolute inset-0 rounded-lg bg-white/[0.06]"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Right section */}
      <div className="flex items-center gap-2 ml-auto">

        {/* Notifications */}
        <div className="relative">
          <button
            className="relative p-2 rounded-lg hover:bg-white/[0.05] text-slate-500 hover:text-white transition-colors"
            onClick={() => { setShowNotifications(v => !v); setShowUserMenu(false); }}
            aria-label="Notifications"
          >
            <Bell size={17} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_5px_rgba(239,68,68,0.8)]"></span>
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute top-11 right-0 w-80 bg-[#0F1420] border border-white/10 rounded-2xl shadow-2xl p-4 z-50 overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-[40px] pointer-events-none" />
                <h4 className="text-white font-bold mb-3 text-sm flex items-center gap-2 relative z-10">
                  <Bell size={13} className="text-slate-400" /> Recent Alerts
                </h4>
                <div className="space-y-3 relative z-10">
                  <div className="flex gap-3 items-start p-3 rounded-xl bg-red-500/[0.06] border border-red-500/20">
                    <ShieldAlert size={14} className="text-red-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-white mb-0.5">Critical vulnerability detected</p>
                      <p className="text-[10px] text-slate-400 font-mono">payment-service · just now</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start p-3 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20">
                    <ActivitySquare size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-white mb-0.5">AI Fix Merged Successfully</p>
                      <p className="text-[10px] text-slate-400 font-mono">auth-microservice · 2m ago</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start p-3 rounded-xl bg-blue-500/[0.06] border border-blue-500/20">
                    <Bell size={14} className="text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-white mb-0.5">Scan completed — 3 issues found</p>
                      <p className="text-[10px] text-slate-400 font-mono">core-backend · 15m ago</p>
                    </div>
                  </div>
                </div>
                <Link
                  to="/settings"
                  onClick={() => setShowNotifications(false)}
                  className="block mt-3 text-center text-xs text-slate-500 hover:text-blue-400 transition-colors py-2 border-t border-white/5"
                >
                  View all notifications
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User avatar + dropdown */}
        <div className="relative">
          <button
            onClick={() => { setShowUserMenu(v => !v); setShowNotifications(false); }}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-white/[0.05] transition-colors"
            aria-label="User menu"
          >
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-600 to-teal-400 flex items-center justify-center text-white text-[10px] font-black shadow-[0_0_10px_rgba(34,211,238,0.3)]">
              AR
            </div>
            <span className="text-sm font-semibold text-slate-300 hidden sm:block">Alex Rivet</span>
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute top-11 right-0 w-52 bg-[#0F1420] border border-white/10 rounded-2xl shadow-2xl p-2 z-50"
              >
                <div className="px-3 py-2.5 border-b border-white/5 mb-1">
                  <p className="text-sm font-bold text-white">Alex Rivet</p>
                  <p className="text-xs text-slate-500 font-mono truncate">alex.rivet@fixer.ai</p>
                </div>
                <Link
                  to="/profile"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors w-full text-left"
                >
                  <User size={15} /> My Profile
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors w-full text-left"
                >
                  <ActivitySquare size={15} /> Settings
                </Link>
                <div className="border-t border-white/5 mt-1 pt-1">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors w-full text-left"
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </header>
  );
};

export default Topbar;
