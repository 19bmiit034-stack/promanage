import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth Components
import Login from './features/auth/Login';
import Register from './pages/Register'; // Ensure this file exists in src/pages/

// Layouts
import MainLayout from './layouts/MainLayout';

// Pages
import Dashboard from './pages/Dashboard';
import ProjectBoard from './pages/ProjectBoard';
import Notifications from './pages/Notifications';
import AdminUsers from './pages/AdminUsers';
import Profile from './pages/Profile'; // Ensure this file exists in src/pages/

// Placeholder for Repos
const Repos = () => <h2>Source Repositories</h2>;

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
            
            {/* User & Admin Pages */}
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            
            {/* Features */}
            <Route path="/repos" element={<Repos />} />
          </Route>

          {/* --- Catch-all Redirect --- */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;