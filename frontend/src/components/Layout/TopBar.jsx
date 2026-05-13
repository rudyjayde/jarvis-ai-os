import { useState, useEffect } from 'react'
import { Bell, Wifi, WifiOff, User } from 'lucide-react'
import { motion } from 'framer-motion'
import { useSystemStore } from '../../store/systemStore'
import { useAuthStore } from '../../store/authStore'
import { formatPercent } from '../../utils/formatters'

export default function TopBar({ isConnected }) {
  const [time, setTime] = useState(new Date())
  const stats = useSystemStore((s) => s.stats)
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const cpu = stats?.cpu?.percent || 0
  const ram = stats?.ram?.percent || 0

  return (
    <div
      className="flex items-center justify-between px-4 py-2 shrink-0"
      style={{
        borderBottom: '1px solid rgba(0,212,255,0.1)',
        background: 'rgba(5,10,15,0.8)',
        backdropFilter: 'blur(10px)',
      }}
    >
      {/* Left: System mini-stats */}
      <div className="flex items-center gap-4 text-xs text-blue-300/60">
        <StatBadge label="CPU" value={cpu} />
        <StatBadge label="RAM" value={ram} />
      </div>

      {/* Center: Time */}
      <div className="text-center">
        <div
          className="text-sm font-mono font-medium"
          style={{ color: '#00d4ff', letterSpacing: '0.1em' }}
        >
          {time.toLocaleTimeString('en-US', { hour12: false })}
        </div>
        <div className="text-xs text-blue-400/40 tracking-widest">
          {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()}
        </div>
      </div>

      {/* Right: Status + user */}
      <div className="flex items-center gap-3">
        {/* Connection status */}
        <motion.div
          className="flex items-center gap-1.5 text-xs"
          animate={{ opacity: isConnected ? 1 : 0.5 }}
        >
          {isConnected ? (
            <Wifi size={12} className="text-green-400" />
          ) : (
            <WifiOff size={12} className="text-red-400" />
          )}
          <span className={isConnected ? 'text-green-400' : 'text-red-400'}>
            {isConnected ? 'ONLINE' : 'OFFLINE'}
          </span>
        </motion.div>

        {/* Notification bell */}
        <button className="p-1.5 rounded hover:bg-white/5 transition-colors text-blue-300/60 hover:text-blue-200">
          <Bell size={14} />
        </button>

        {/* User */}
        <div className="flex items-center gap-1.5 text-xs text-blue-300/60">
          <div className="w-6 h-6 rounded-full bg-jarvis-primary/20 border border-jarvis-primary/30 flex items-center justify-center">
            <User size={10} className="text-jarvis-primary" />
          </div>
          <span className="text-blue-200/60 uppercase text-xs tracking-wider">
            {user?.username || 'admin'}
          </span>
        </div>
      </div>
    </div>
  )
}

function StatBadge({ label, value }) {
  const color = value >= 90 ? '#ff3860' : value >= 75 ? '#ffb800' : '#00ff88'
  return (
    <div className="flex items-center gap-1">
      <span className="text-blue-400/40">{label}</span>
      <span style={{ color }}>{formatPercent(value, 0)}</span>
    </div>
  )
}
