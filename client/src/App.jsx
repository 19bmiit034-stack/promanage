import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Auth Components
import Login from './features/auth/Login';
import Register from './features/auth/Register';

// Layouts
import MainLayout from './layouts/MainLayout';

// Pages
import Dashboard from './features/dashboard/Dashboard';
import ProjectBoard from './features/boards/ProjectBoard';
import Notifications from './features/notifications/Notifications';
import AdminUsers from './features/admin/AdminUsers';
import RepoExplorer from './features/repos/RepoExplorer';
import Settings from './features/settings/Settings';
import RepoRedirect from './features/repos/RepoRedirect';
import Pipelines from './features/pipelines/Pipelines';


// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { token, loading } = useAuth();

  // Show nothing (or a spinner) while checking auth status
  if (loading) return null;

  // If not authenticated, redirect to Login
  if (!token) return <Navigate to="/login" replace />;

  return children;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* --- Public Routes --- */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* --- Protected Routes (Wrapped in MainLayout) --- */}
            <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
              {/* Dashboard is the Home */}
              <Route path="/" element={<Dashboard />} />

              {/* Dynamic Project Board */}
              <Route path="/projects/:id" element={<ProjectBoard />} />
              <Route path="/projects/:id/repos" element={<RepoRedirect />} />
              <Route path="/projects/:id/repos/:repoId" element={<RepoExplorer />} />
              <Route path="/projects/:id/pipelines" element={<Pipelines />} />
              
              {/* User & Admin Pages */}
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/admin/users" element={<AdminUsers />} />

              {/* Features */}
              <Route path="/settings" element={<Settings />} />
            </Route>

            {/* --- Catch-all Redirect --- */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;