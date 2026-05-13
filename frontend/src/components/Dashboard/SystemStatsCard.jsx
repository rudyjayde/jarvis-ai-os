import { motion } from 'framer-motion'
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip } from 'recharts'
import { useSystemStore } from '../../store/systemStore'
import { formatPercent, getStatusColor } from '../../utils/formatters'
import CornerBrackets from '../HUD/CornerBrackets'

function CircularGauge({ value, label, color }) {
  const data = [{ value, fill: color }]
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-20 h-20">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            innerRadius="65%"
            outerRadius="100%"
            data={data}
            startAngle={225}
            endAngle={-45}
          >
            <RadialBar
              background={{ fill: 'rgba(255,255,255,0.05)' }}
              dataKey="value"
              cornerRadius={4}
              max={100}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold font-mono" style={{ color }}>
            {Math.round(value)}%
          </span>
        </div>
      </div>
      <span className="text-xs text-blue-400/50 tracking-wider mt-1">{label}</span>
    </div>
  )
}

export default function SystemStatsCard() {
  const stats = useSystemStore((s) => s.stats)

  const cpu = stats?.cpu?.percent || 0
  const ram = stats?.ram?.percent || 0
  const disk = stats?.disks?.[0]?.percent || 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel relative p-4"
    >
      <CornerBrackets />
      <div className="text-xs text-blue-400/50 tracking-widest mb-4">SYSTEM STATUS</div>

      <div className="flex justify-around">
        <CircularGauge value={cpu} label="CPU" color={getStatusColor(cpu)} />
        <CircularGauge value={ram} label="RAM" color={getStatusColor(ram)} />
        <CircularGauge value={disk} label="DISK" color={getStatusColor(disk)} />
      </div>

      {/* Detail row */}
      {stats && (
        <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
          <div className="text-center">
            <div className="text-blue-400/40">CORES</div>
            <div className="text-blue-100">{stats.cpu?.count_logical || '--'}</div>
          </div>
          <div className="text-center">
            <div className="text-blue-400/40">RAM USED</div>
            <div className="text-blue-100">{stats.ram?.used_gb?.toFixed(1) || '--'} GB</div>
          </div>
          <div className="text-center">
            <div className="text-blue-400/40">UPTIME</div>
            <div className="text-blue-100">
              {stats.uptime_seconds
                ? `${Math.floor(stats.uptime_seconds / 3600)}h`
                : '--'}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}
