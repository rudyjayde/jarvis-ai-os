import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export default function ClockWidget() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const h = now.getHours().toString().padStart(2, '0')
  const m = now.getMinutes().toString().padStart(2, '0')
  const s = now.getSeconds().toString().padStart(2, '0')

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="panel relative p-6 flex flex-col items-center justify-center"
    >
      {/* Time */}
      <div
        className="text-5xl font-mono font-bold tracking-widest tabular-nums"
        style={{
          color: '#00d4ff',
          textShadow: '0 0 15px rgba(0,212,255,0.7)',
        }}
      >
        {h}
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 1, repeat: Infinity, ease: 'steps(1)' }}
        >
          :
        </motion.span>
        {m}
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 1, repeat: Infinity, ease: 'steps(1)' }}
        >
          :
        </motion.span>
        {s}
      </div>

      {/* Date */}
      <div className="mt-3 text-xs text-blue-300/50 tracking-widest uppercase">
        {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
      </div>

      {/* Timezone */}
      <div className="mt-1 text-xs text-blue-400/30 tracking-wider">
        {Intl.DateTimeFormat().resolvedOptions().timeZone}
      </div>

      {/* Bottom decoration */}
      <div
        className="absolute bottom-0 left-1/4 right-1/4 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.4), transparent)' }}
      />
    </motion.div>
  )
}
