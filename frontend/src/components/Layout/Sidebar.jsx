import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, MessageSquare, Monitor, Terminal,
  Zap, FolderOpen, Settings, LogOut, ChevronLeft, ChevronRight
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useSystemStore } from '../../store/systemStore'
import GlowText from '../HUD/GlowText'

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/ai', icon: MessageSquare, label: 'AI Assistant' },
  { to: '/system', icon: Monitor, label: 'System' },
  { to: '/commands', icon: Terminal, label: 'Terminal' },
  { to: '/automation', icon: Zap, label: 'Automation' },
  { to: '/files', icon: FolderOpen, label: 'Files' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar({ collapsed, onToggle }) {
  const logout = useAuthStore((s) => s.logout)
  const isConnected = useSystemStore((s) => s.isConnected)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <motion.div
      className="flex flex-col shrink-0"
      animate={{ width: collapsed ? 60 : 220 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      style={{
        borderRight: '1px solid rgba(0,212,255,0.1)',
        background: 'rgba(5,10,15,0.95)',
        backdropFilter: 'blur(10px)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center justify-between px-3 py-4 shrink-0"
        style={{ borderBottom: '1px solid rgba(0,212,255,0.08)' }}
      >
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
            >
              <GlowText color="cyan" className="text-lg font-bold tracking-widest">
                JARVIS
              </GlowText>
              <div className="text-xs text-blue-400/30 tracking-wider">v2.0</div>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={onToggle}
          className="p-1 rounded hover:bg-white/5 text-blue-400/60 hover:text-blue-200 transition-colors"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm transition-all duration-150 ${
                isActive
                  ? 'text-jarvis-primary bg-jarvis-primary/10 border border-jarvis-primary/20'
                  : 'text-blue-300/50 hover:text-blue-200 hover:bg-white/5'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  size={16}
                  className="shrink-0"
                  style={isActive ? { filter: 'drop-shadow(0 0 6px #00d4ff)' } : {}}
                />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1 }}
                      className="whitespace-nowrap font-mono text-xs tracking-wider"
                    >
                      {item.label.toUpperCase()}
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom: Status + Logout */}
      <div className="shrink-0 p-3" style={{ borderTop: '1px solid rgba(0,212,255,0.08)' }}>
        {!collapsed && (
          <div className="flex items-center gap-2 mb-3 px-1">
            <span className={`status-dot ${isConnected ? 'online' : 'offline'}`} />
            <span className="text-xs text-blue-400/40 tracking-wider">
              {isConnected ? 'CONNECTED' : 'DISCONNECTED'}
            </span>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-400/10 transition-all text-xs"
        >
          <LogOut size={14} className="shrink-0" />
          {!collapsed && <span className="tracking-wider">LOGOUT</span>}
        </button>
      </div>
    </motion.div>
  )
}
