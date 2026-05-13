import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { aiAPI } from '../../services/api'
import { speak } from '../../utils/speech'

export default function GreetingManager({ onDone }) {
  const [text, setText] = useState('')
  const [visible, setVisible] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const ran = useRef(false)
  const finishTimer = useRef(null)

  const finish = useCallback(() => {
    clearTimeout(finishTimer.current)
    window.speechSynthesis?.cancel()
    setVisible(false)
    setTimeout(onDone, 500)
  }, [onDone])

  const activateVoice = useCallback(async (msg) => {
    setSpeaking(true)
    await speak(msg)
    setSpeaking(false)
    finish()
  }, [finish])

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    const greet = async () => {
      try {
        const voiceId = localStorage.getItem('jarvis_voice_id') || undefined
        const res = await aiAPI.greet(voiceId)
        const { text: msg } = res.data
        const isError = !msg || msg.toLowerCase().includes('encountered an error') ||
                        msg.toLowerCase().includes('api key')
        if (isError) { onDone(); return }

        setText(msg)
        setVisible(true)

        // Try speaking immediately — works if there was prior interaction
        // (e.g. user clicked login button)
        await speak(msg)
        // After speaking, wait 1 s then move on
        finishTimer.current = setTimeout(finish, 1000)
      } catch {
        onDone()
      }
    }

    greet()
    return () => clearTimeout(finishTimer.current)
  }, [onDone, finish])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="greeting"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-50 flex items-center justify-center cursor-pointer select-none"
          style={{ background: 'rgba(5,10,15,0.95)', backdropFilter: 'blur(12px)' }}
          onClick={() => activateVoice(text)}
        >
          <div className="max-w-xl text-center px-8">
            {/* Arc reactor */}
            <motion.div
              className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center"
              style={{ border: '2px solid rgba(0,212,255,0.6)', boxShadow: '0 0 30px rgba(0,212,255,0.4)' }}
              animate={{ boxShadow: speaking
                ? ['0 0 20px rgba(0,212,255,0.6)', '0 0 60px rgba(0,212,255,1)', '0 0 20px rgba(0,212,255,0.6)']
                : ['0 0 20px rgba(0,212,255,0.2)', '0 0 40px rgba(0,212,255,0.5)', '0 0 20px rgba(0,212,255,0.2)']
              }}
              transition={{ duration: speaking ? 0.6 : 2, repeat: Infinity }}
            >
              <motion.div
                className="w-6 h-6 rounded-full"
                style={{ background: 'rgba(0,212,255,0.8)' }}
                animate={{ opacity: [0.5, 1, 0.5], scale: speaking ? [1, 1.3, 1] : 1 }}
                transition={{ duration: speaking ? 0.5 : 1.5, repeat: Infinity }}
              />
            </motion.div>

            <div className="text-xs tracking-[0.3em] mb-4 uppercase"
              style={{ color: 'rgba(0,212,255,0.5)' }}>
              JARVIS ONLINE
            </div>

            <motion.p
              className="text-base leading-relaxed font-mono"
              style={{ color: '#c8dff0', textShadow: '0 0 10px rgba(0,212,255,0.2)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              {text}
            </motion.p>

            {/* Speaking bars */}
            <div className="flex justify-center gap-1 mt-5">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.div key={i} className="w-1 rounded-full"
                  style={{ background: speaking ? '#00d4ff' : 'rgba(0,212,255,0.4)' }}
                  animate={{ height: speaking ? ['4px', '18px', '4px'] : ['4px', '8px', '4px'] }}
                  transition={{ duration: speaking ? 0.5 : 1.2, repeat: Infinity, delay: i * 0.1 }}
                />
              ))}
            </div>

            <motion.div
              className="mt-6 text-xs tracking-widest uppercase"
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ color: 'rgba(0,212,255,0.4)' }}
            >
              {speaking ? '— SPEAKING —' : '[ CLICK TO HEAR AGAIN ]'}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
