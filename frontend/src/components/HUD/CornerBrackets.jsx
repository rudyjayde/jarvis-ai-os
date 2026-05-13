import { motion } from 'framer-motion'

export default function CornerBrackets({ size = 12, color = 'rgba(0,212,255,0.5)', animated = true }) {
  const corners = [
    { style: { top: 0, left: 0 }, borders: { borderTop: `1px solid ${color}`, borderLeft: `1px solid ${color}` } },
    { style: { top: 0, right: 0 }, borders: { borderTop: `1px solid ${color}`, borderRight: `1px solid ${color}` } },
    { style: { bottom: 0, left: 0 }, borders: { borderBottom: `1px solid ${color}`, borderLeft: `1px solid ${color}` } },
    { style: { bottom: 0, right: 0 }, borders: { borderBottom: `1px solid ${color}`, borderRight: `1px solid ${color}` } },
  ]

  return (
    <>
      {corners.map((corner, i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none"
          style={{ ...corner.style, ...corner.borders, width: size, height: size }}
          initial={animated ? { opacity: 0, scale: 0.5 } : undefined}
          animate={animated ? { opacity: 1, scale: 1 } : undefined}
          transition={{ delay: i * 0.05, duration: 0.2 }}
        />
      ))}
    </>
  )
}
