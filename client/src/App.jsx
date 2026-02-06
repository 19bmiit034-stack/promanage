import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Auth Components
import Login from './features/auth/Login';
import Register from './pages/Register';

// Layouts
import MainLayout from './layouts/MainLayout';

// Pages
import Dashboard from './pages/Dashboard';
import ProjectBoard from './pages/ProjectBoard';
import Notifications from './pages/Notifications';
import AdminUsers from './pages/AdminUsers';
import Profile from './pages/Profile';
import RepoExplorer from './pages/RepoExplorer';
import Settings from './pages/Settings';
import RepoRedirect from './pages/RepoRedirect';
import Pipelines from './pages/Pipelines';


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
              <Route path="/profile" element={<Profile />} />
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