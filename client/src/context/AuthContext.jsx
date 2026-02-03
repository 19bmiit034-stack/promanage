import React, { createContext, useState, useContext } from 'react';
import api from '../api/axios';

// 1. Create the Context
const AuthContext = createContext(null);

// 2. Create the Provider Component
export const AuthProvider = ({ children }) => {
  // 🟢 FIX: Initialize state directly from localStorage (Lazy Initialization)
  // This prevents the "null" state on refresh that causes redirects
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || null;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🔴 REMOVED: The useEffect hook is no longer needed because we initialized state above.

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, token } = response.data;

      // Save to storage
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      // Update State
      setUser(user);
      setToken(token);
      setLoading(false);
      return true; // Success
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Login failed');
      setLoading(false);
      return false; // Failed
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Custom Hook for easy access
export const useAuth = () => useContext(AuthContext);