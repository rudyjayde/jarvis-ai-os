import { motion } from 'framer-motion'
import { BatteryCharging, Battery } from 'lucide-react'
import { useSystemStore } from '../../store/systemStore'
import { getStatusColor } from '../../utils/formatters'

export default function BatteryCard() {
  const stats = useSystemStore((s) => s.stats)
  const battery = stats?.battery

  if (!battery) {
    return (
      <div className="panel relative p-4 flex flex-col items-center justify-center">
        <div className="text-xs text-blue-400/30 tracking-widest">NO BATTERY</div>
        <div className="text-xs text-blue-400/20 mt-1">DESKTOP SYSTEM</div>
      </div>
    )
  }

  const pct = battery.percent
  const color = getStatusColor(pct)

  const timeLeft = battery.time_left_seconds
  const timeStr = timeLeft
    ? `${Math.floor(timeLeft / 3600)}h ${Math.floor((timeLeft % 3600) / 60)}m`
    : battery.plugged ? 'CHARGING' : 'UNKNOWN'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel relative p-4"
    >
      <div className="text-xs text-blue-400/50 tracking-widest mb-3">BATTERY</div>

      <div className="flex items-center gap-3">
        {battery.plugged ? (
          <BatteryCharging size={28} style={{ color }} />
        ) : (
          <Battery size={28} style={{ color }} />
        )}
        <div>
          <div className="text-3xl font-mono font-bold" style={{ color }}>
            {Math.round(pct)}%
          </div>
          <div className="text-xs text-blue-400/40">{timeStr}</div>
        </div>
      </div>

      {/* Battery bar */}
      <div className="mt-3 h-2 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <div className="mt-2 text-xs text-blue-400/30">
        {battery.plugged ? '⚡ PLUGGED IN' : '🔋 ON BATTERY'}
      </div>
    </motion.div>
  )
}
