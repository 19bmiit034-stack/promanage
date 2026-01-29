import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

import Login from './pages/Login'
import Projects from './pages/Projects'
import Board from './pages/Board'
import ProjectMembers from './pages/ProjectMembers'
import Activity from './pages/Activity'
import Notifications from './pages/Notifications'
import AdminUsers from './pages/AdminUsers'
import Dashboard from './pages/Dashboard'

import AppLayout from './layout/AppLayout'

const ProtectedRoute = ({ children }) => {
  const user = useSelector(state => state.auth.user)
  return user ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC */}
        <Route path="/" element={<Login />} />

        {/* PROTECTED */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<Board />} />
          <Route path="projects/:id/members" element={<ProjectMembers />} />
          <Route path="projects/:id/activity" element={<Activity />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="users/create" element={<AdminUsers />} />
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  )
}
