import { motion } from 'framer-motion'

export default function ScanLine({ color = 'rgba(0,212,255,0.3)', duration = 4 }) {
  return (
    <motion.div
      className="absolute left-0 right-0 pointer-events-none z-10"
      style={{
        height: '1px',
        background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
      }}
      animate={{ top: ['0%', '100%'] }}
      transition={{ duration, repeat: Infinity, ease: 'linear' }}
    />
  )
}
