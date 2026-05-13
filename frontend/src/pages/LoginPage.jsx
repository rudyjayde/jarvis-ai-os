import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Lock, User, Eye, EyeOff } from 'lucide-react'
import { authAPI } from '../services/api'
import { useAuthStore } from '../store/authStore'
import ScanLine from '../components/HUD/ScanLine'
import CornerBrackets from '../components/HUD/CornerBrackets'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username || !password) {
      setError('Credentials required')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const tokenRes = await authAPI.login(username, password)
      const token = tokenRes.data.access_token

      // Store token first so the request interceptor can attach it to getMe()
      login(token, null)
      const userRes = await authAPI.getMe()
      login(token, userRes.data)
      navigate('/')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Authentication failed'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: '#050a0f' }}
    >
      {/* Animated grid */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,212,255,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,212,255,0.5) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(0,212,255,0.04) 0%, transparent 70%)' }}
      />

      <ScanLine />

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="relative w-full max-w-sm mx-4"
      >
        <div
          className="relative rounded-xl p-8"
          style={{
            background: 'rgba(10,22,40,0.9)',
            border: '1px solid rgba(0,212,255,0.15)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 0 60px rgba(0,212,255,0.1), 0 20px 60px rgba(0,0,0,0.5)',
          }}
        >
          <CornerBrackets size={16} />

          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="text-4xl font-bold tracking-widest mb-2"
              style={{
                color: '#00d4ff',
                textShadow: '0 0 20px rgba(0,212,255,0.7)',
                fontFamily: 'JetBrains Mono, monospace',
              }}
            >
              JARVIS
            </motion.div>
            <div className="text-xs text-blue-400/40 tracking-widest uppercase">
              Authentication Required
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/40" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="w-full pl-9 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm text-blue-100 placeholder-blue-400/30 outline-none font-mono transition-colors"
                style={{ letterSpacing: '0.05em' }}
                onFocus={(e) => e.target.style.borderColor = 'rgba(0,212,255,0.4)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                autoFocus
              />
            </div>

            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/40" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-9 pr-10 py-3 bg-white/5 border border-white/10 rounded-lg text-sm text-blue-100 placeholder-blue-400/30 outline-none font-mono transition-colors"
                style={{ letterSpacing: showPassword ? '0.05em' : '0.2em' }}
                onFocus={(e) => e.target.style.borderColor = 'rgba(0,212,255,0.4)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-400/40 hover:text-blue-200 transition-colors"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-red-400 text-center py-2 px-3 rounded"
                style={{ background: 'rgba(255,56,96,0.1)', border: '1px solid rgba(255,56,96,0.2)' }}
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-lg text-sm font-medium tracking-widest transition-all duration-200 relative overflow-hidden"
              style={{
                background: isLoading ? 'rgba(0,212,255,0.1)' : 'rgba(0,212,255,0.15)',
                border: '1px solid rgba(0,212,255,0.3)',
                color: '#00d4ff',
                boxShadow: isLoading ? 'none' : '0 0 20px rgba(0,212,255,0.15)',
              }}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="spinner" style={{ width: 14, height: 14 }} />
                  <span>AUTHENTICATING...</span>
                </div>
              ) : (
                'ACCESS GRANTED'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center text-xs text-blue-400/20 tracking-wider">
            JARVIS v2.0 · SECURE ACCESS
          </div>
        </div>
      </motion.div>
    </div>
  )
}
