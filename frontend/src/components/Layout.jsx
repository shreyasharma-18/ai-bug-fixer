import React from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import AIAssistantWidget from './AIAssistantWidget';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

const Layout = ({ onLogout }) => {
  const location = useLocation();

  return (
    <div className="bg-[#0B0F19] text-slate-300 min-h-screen flex font-sans selection:bg-blue-500/30 selection:text-white overflow-hidden relative">
      
      {/* Subtle grid overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-0">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Sidebar */}
      <Sidebar onLogout={onLogout} />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0 relative z-10">
        <Topbar onLogout={onLogout} />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-6 relative">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Global floating AI assistant */}
      <AIAssistantWidget />
    </div>
  );
};

export default Layout;
