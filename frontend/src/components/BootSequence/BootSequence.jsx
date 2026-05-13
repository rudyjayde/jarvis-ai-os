import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const BOOT_LINES = [
  { text: 'INITIALIZING JARVIS v2.0...', delay: 0, color: '#00d4ff' },
  { text: 'LOADING NEURAL NETWORKS...', delay: 400, status: 'OK', color: '#c8dff0' },
  { text: 'SYSTEM DIAGNOSTICS...', delay: 800, status: 'OK', color: '#c8dff0' },
  { text: 'CONNECTING TO AI CORE...', delay: 1200, status: 'OK', color: '#c8dff0' },
  { text: 'LOADING VOICE MODULES...', delay: 1500, status: 'OK', color: '#c8dff0' },
  { text: 'ESTABLISHING SECURE CHANNELS...', delay: 1800, status: 'OK', color: '#c8dff0' },
  { text: 'ALL SYSTEMS NOMINAL.', delay: 2100, color: '#00ff88' },
]

export default function BootSequence({ ownerName = 'Sir', onComplete }) {
  const [visibleLines, setVisibleLines] = useState([])
  const [progress, setProgress] = useState(0)
  const [showGreeting, setShowGreeting] = useState(false)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const timers = []
    // Reset lines on re-mount (StrictMode) so there's no duplication
    setVisibleLines([])
    setProgress(0)
    setShowGreeting(false)
    setExiting(false)

    BOOT_LINES.forEach((line, i) => {
      timers.push(setTimeout(() => {
        setVisibleLines((prev) => {
          // Prevent duplicate lines on StrictMode double-invoke
          if (prev.some((l) => l.text === line.text && l.delay === line.delay)) return prev
          return [...prev, line]
        })
        setProgress(((i + 1) / BOOT_LINES.length) * 100)
      }, line.delay))
    })

    timers.push(setTimeout(() => setShowGreeting(true), 2500))
    timers.push(setTimeout(() => {
      setExiting(true)
      setTimeout(onComplete, 600)
    }, 3500))

    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center"
          style={{ background: '#050a0f' }}
        >
          {/* Animated grid background */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `
                linear-gradient(rgba(0,212,255,0.3) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0,212,255,0.3) 1px, transparent 1px)
              `,
              backgroundSize: '50px 50px',
            }}
          />

          {/* Scan line */}
          <motion.div
            className="absolute left-0 right-0 h-0.5 pointer-events-none"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.8), transparent)' }}
            animate={{ top: ['0%', '100%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          />

          {/* Center content */}
          <div className="relative z-10 text-center max-w-lg w-full px-8">
            {/* Logo */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, type: 'spring' }}
              className="mb-8"
            >
              <div
                className="text-6xl font-bold tracking-widest"
                style={{
                  color: '#00d4ff',
                  textShadow: '0 0 20px #00d4ff, 0 0 60px rgba(0,212,255,0.5)',
                  fontFamily: 'JetBrains Mono, monospace',
                  letterSpacing: '0.3em',
                }}
              >
                JARVIS
              </div>
              <div className="text-xs text-blue-400/60 tracking-widest mt-1">
                JUST A RATHER VERY INTELLIGENT SYSTEM
              </div>
            </motion.div>

            {/* Boot console */}
            <div
              className="text-left mb-6 p-4 rounded-lg"
              style={{
                background: 'rgba(0,212,255,0.03)',
                border: '1px solid rgba(0,212,255,0.1)',
                minHeight: '180px',
              }}
            >
              {visibleLines.map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex justify-between items-center text-xs mb-1"
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                >
                  <span style={{ color: line.color }}>{line.text}</span>
                  {line.status && (
                    <span className="ml-4 text-green-400 font-bold">[{line.status}]</span>
                  )}
                </motion.div>
              ))}
              {visibleLines.length > 0 && visibleLines.length < BOOT_LINES.length && (
                <span className="text-xs text-jarvis-primary animate-pulse">_</span>
              )}
            </div>

            {/* Progress bar */}
            <div className="w-full h-0.5 bg-white/5 rounded-full mb-6">
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, #00d4ff, #ff6b35)' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            {/* Greeting */}
            <AnimatePresence>
              {showGreeting && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-2xl font-light"
                  style={{
                    color: '#00ff88',
                    textShadow: '0 0 15px #00ff88',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                >
                  WELCOME, {ownerName.toUpperCase()}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Corner decorations */}
          {[
            'top-4 left-4 border-t border-l',
            'top-4 right-4 border-t border-r',
            'bottom-4 left-4 border-b border-l',
            'bottom-4 right-4 border-b border-r',
          ].map((pos, i) => (
            <motion.div
              key={i}
              className={`absolute w-8 h-8 ${pos}`}
              style={{ borderColor: 'rgba(0,212,255,0.5)' }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
