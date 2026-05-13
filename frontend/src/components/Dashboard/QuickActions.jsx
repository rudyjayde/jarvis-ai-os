import { useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, Lock, Volume2, VolumeX, SkipBack, Play, SkipForward, Volume1 } from 'lucide-react'
import { commandAPI, systemAPI } from '../../services/api'
import toast from 'react-hot-toast'
import CornerBrackets from '../HUD/CornerBrackets'

const ACTIONS = [
  { id: 'screenshot', icon: Camera, label: 'Screenshot', fn: () => systemAPI.screenshot() },
  { id: 'lock', icon: Lock, label: 'Lock', fn: () => systemAPI.power('lock') },
  { id: 'mute', icon: VolumeX, label: 'Mute', fn: () => commandAPI.media('mute') },
  { id: 'prev', icon: SkipBack, label: 'Prev', fn: () => commandAPI.media('prev') },
  { id: 'play', icon: Play, label: 'Play', fn: () => commandAPI.media('play_pause') },
  { id: 'next', icon: SkipForward, label: 'Next', fn: () => commandAPI.media('next') },
  { id: 'vol_up', icon: Volume2, label: 'Vol +', fn: () => commandAPI.media('volume_up') },
  { id: 'vol_down', icon: Volume1, label: 'Vol -', fn: () => commandAPI.media('volume_down') },
]

export default function QuickActions() {
  const [loading, setLoading] = useState(null)

  const handleAction = async (action) => {
    setLoading(action.id)
    try {
      const res = await action.fn()
      if (action.id === 'screenshot' && res.data?.image) {
        const link = document.createElement('a')
        link.href = `data:image/png;base64,${res.data.image}`
        link.download = `screenshot_${Date.now()}.png`
        link.click()
        toast.success('Screenshot saved')
      } else {
        toast.success(`${action.label} executed`)
      }
    } catch (err) {
      toast.error(`Failed: ${action.label}`)
    } finally {
      setLoading(null)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel relative p-4"
    >
      <CornerBrackets />
      <div className="text-xs text-blue-400/50 tracking-widest mb-3">QUICK ACTIONS</div>

      <div className="grid grid-cols-4 gap-2">
        {ACTIONS.map((action) => (
          <button
            key={action.id}
            onClick={() => handleAction(action)}
            disabled={loading === action.id}
            className="flex flex-col items-center gap-1 p-2 rounded-lg text-xs transition-all duration-150"
            style={{
              background: 'rgba(0,212,255,0.05)',
              border: '1px solid rgba(0,212,255,0.1)',
              color: loading === action.id ? '#00d4ff' : 'rgba(200,223,240,0.6)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(0,212,255,0.1)'
              e.currentTarget.style.boxShadow = '0 0 10px rgba(0,212,255,0.15)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(0,212,255,0.05)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            {loading === action.id ? (
              <div className="spinner" style={{ width: 14, height: 14 }} />
            ) : (
              <action.icon size={14} />
            )}
            <span className="text-xs opacity-60">{action.label}</span>
          </button>
        ))}
      </div>
    </motion.div>
  )
}
