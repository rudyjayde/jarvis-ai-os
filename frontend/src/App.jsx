import { useState, useEffect, useCallback } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import BootSequence from './components/BootSequence/BootSequence'
import GreetingManager from './components/AI/GreetingManager'
import DashboardLayout from './components/Layout/DashboardLayout'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import AIChatPage from './pages/AIChatPage'
import SystemPage from './pages/SystemPage'
import CommandsPage from './pages/CommandsPage'
import AutomationPage from './pages/AutomationPage'
import FilesPage from './pages/FilesPage'
import SettingsPage from './pages/SettingsPage'

function ProtectedRoute({ children }) {
  const token = useAuthStore((s) => s.token)
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const [booting, setBooting] = useState(true)
  const [greeting, setGreeting] = useState(false)
  const [ready, setReady] = useState(false)
  const token = useAuthStore((s) => s.token)

  useEffect(() => {
    if (!token) {
      setBooting(false)
      setReady(true)
    }
  }, [token])

  const ownerName = localStorage.getItem('jarvis_owner_name') || 'Sir'

  const handleBootDone = useCallback(() => {
    setBooting(false)
    setGreeting(true)
  }, [])

  // Step 1: boot animation
  if (booting && token && !ready) {
    return (
      <BootSequence
        ownerName={ownerName}
        onComplete={handleBootDone}
      />
    )
  }

  // Step 2: voice greeting overlay
  if (greeting) {
    return <GreetingManager onDone={() => { setGreeting(false); setReady(true) }} />
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="ai" element={<AIChatPage />} />
        <Route path="system" element={<SystemPage />} />
        <Route path="commands" element={<CommandsPage />} />
        <Route path="automation" element={<AutomationPage />} />
        <Route path="files" element={<FilesPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
