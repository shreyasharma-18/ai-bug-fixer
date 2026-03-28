import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/dashboard/Dashboard';
import BugReports from './pages/bug-reports/BugReports';
import BugDetails from './pages/bugs/BugDetails';
import Repositories from './pages/repositories/Repositories';
import PullRequests from './pages/pull-requests/PullRequests';
import Settings from './pages/settings/Settings';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Dependencies from './pages/dependencies/Dependencies';
import Analytics from './pages/analytics/Analytics';
import ScanProgress from './pages/scan/ScanProgress';
import AIWorkspace from './pages/workspace/AIWorkspace';
import CodeFixer from './pages/code-fixer/CodeFixer';
import UserProfile from './pages/user/UserProfile';

// Simple 404 page
const NotFound = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
    <div className="text-7xl font-black text-white/10">404</div>
    <h1 className="text-2xl font-bold text-white">Page Not Found</h1>
    <p className="text-slate-400 text-sm">The route you're looking for doesn't exist.</p>
    <a href="/dashboard" className="mt-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all">
      Back to Dashboard
    </a>
  </div>
);

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem('fixer_ai_auth') === 'true'
  );

  const handleLogin = () => {
    localStorage.setItem('fixer_ai_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('fixer_ai_auth');
    setIsAuthenticated(false);
  };

  // ProtectedRoute wrapper
  const ProtectedRoute = ({ children }) => {
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return children;
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Public auth routes */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />}
        />
        <Route
          path="/signup"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Signup onLogin={handleLogin} />}
        />

        {/* Public landing page */}
        <Route
          path="/"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />}
        />

        {/* Protected app routes — all under Layout with sidebar */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout onLogout={handleLogout} />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="repositories" element={<Repositories />} />
          <Route path="bugs" element={<BugReports />} />
          <Route path="bugs/:id" element={<BugDetails />} />
          <Route path="pull-requests" element={<PullRequests />} />
          <Route path="dependencies" element={<Dependencies />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="scan" element={<ScanProgress />} />
          <Route path="settings" element={<Settings />} />
          <Route path="workspace" element={<AIWorkspace />} />
          <Route path="code-fixer" element={<CodeFixer />} />
          <Route path="profile" element={<UserProfile onLogout={handleLogout} />} />
        </Route>

        {/* Catch-all → redirect */}
        <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
