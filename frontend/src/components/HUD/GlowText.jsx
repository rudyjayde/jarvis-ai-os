import { motion } from 'framer-motion'

const COLORS = {
  cyan: '#00d4ff',
  orange: '#ff6b35',
  green: '#00ff88',
  red: '#ff3860',
  yellow: '#ffb800',
  white: '#ffffff',
}

export default function GlowText({
  children,
  color = 'cyan',
  intensity = 1,
  className = '',
  as: Tag = 'span',
  animate = false,
}) {
  const hex = COLORS[color] || color
  const shadow = `0 0 ${8 * intensity}px ${hex}, 0 0 ${20 * intensity}px ${hex}40`

  const props = {
    style: { color: hex, textShadow: shadow },
    className,
  }

  if (animate) {
    return (
      <motion.span
        {...props}
        animate={{ textShadow: [shadow, `0 0 ${16 * intensity}px ${hex}, 0 0 ${40 * intensity}px ${hex}40`, shadow] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        {children}
      </motion.span>
    )
  }

  return <Tag {...props}>{children}</Tag>
}
