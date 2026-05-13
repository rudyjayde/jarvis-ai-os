import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { LineChart, Line, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts'
import { useSystemStore } from '../store/systemStore'
import { systemAPI } from '../services/api'
import { formatBytes, getStatusColor, formatPercent } from '../utils/formatters'
import CornerBrackets from '../components/HUD/CornerBrackets'
import GlowText from '../components/HUD/GlowText'

function ChartPanel({ title, data, dataKey, color, unit = '%' }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="panel relative p-4">
      <CornerBrackets />
      <div className="text-xs text-blue-400/50 tracking-widest mb-3">{title}</div>
      <div className="h-32">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <XAxis dataKey="time" hide />
            <YAxis domain={[0, 100]} hide />
            <Tooltip
              contentStyle={{ background: 'rgba(10,22,40,0.9)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 6, fontSize: 11 }}
              formatter={(v) => [`${v.toFixed(1)}${unit}`, title]}
              labelStyle={{ display: 'none' }}
            />
            <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={1.5} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-1 text-right text-xs font-mono" style={{ color }}>
        {data[data.length - 1]?.[dataKey]?.toFixed(1)}{unit}
      </div>
    </motion.div>
  )
}

export default function SystemPage() {
  const { stats, cpuHistory, ramHistory, netSentHistory, netRecvHistory } = useSystemStore()

  const { data: gpuInfo } = useQuery({
    queryKey: ['gpu'],
    queryFn: () => systemAPI.getStats().then((r) => r.data?.gpu),
    refetchInterval: 5000,
  })

  const diskData = stats?.disks?.map((d) => ({
    name: d.mountpoint,
    value: d.percent,
    used: d.used_gb,
    total: d.total_gb,
  })) || []

  return (
    <div className="h-full overflow-y-auto space-y-4">
      <div className="mb-1">
        <GlowText color="cyan" className="text-sm font-mono tracking-widest font-semibold">
          SYSTEM MONITOR
        </GlowText>
      </div>

      {/* CPU & RAM charts */}
      <div className="grid grid-cols-2 gap-4">
        <ChartPanel
          title="CPU USAGE"
          data={cpuHistory.map((d, i) => ({ time: i, value: d.value }))}
          dataKey="value"
          color="#00d4ff"
        />
        <ChartPanel
          title="MEMORY USAGE"
          data={ramHistory.map((d, i) => ({ time: i, value: d.value }))}
          dataKey="value"
          color="#ff6b35"
        />
      </div>

      {/* Network charts */}
      <div className="grid grid-cols-2 gap-4">
        <ChartPanel
          title="UPLOAD SPEED (KB/s)"
          data={netSentHistory.map((d, i) => ({ time: i, value: d.value }))}
          dataKey="value"
          color="#ff6b35"
          unit=" KB/s"
        />
        <ChartPanel
          title="DOWNLOAD SPEED (KB/s)"
          data={netRecvHistory.map((d, i) => ({ time: i, value: d.value }))}
          dataKey="value"
          color="#00d4ff"
          unit=" KB/s"
        />
      </div>

      {/* Disk usage */}
      {diskData.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="panel relative p-4">
          <CornerBrackets />
          <div className="text-xs text-blue-400/50 tracking-widest mb-3">DISK USAGE</div>
          <div className="space-y-3">
            {diskData.map((disk) => (
              <div key={disk.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-blue-300/60">{disk.name}</span>
                  <span style={{ color: getStatusColor(disk.value) }}>
                    {disk.used?.toFixed(1)} / {disk.total?.toFixed(1)} GB ({formatPercent(disk.value)})
                  </span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: getStatusColor(disk.value), width: `${disk.value}%` }}
                    animate={{ width: `${disk.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* GPU info */}
      {gpuInfo && gpuInfo.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="panel relative p-4">
          <CornerBrackets />
          <div className="text-xs text-blue-400/50 tracking-widest mb-3">GPU</div>
          {gpuInfo.map((gpu, i) => (
            <div key={i} className="space-y-2">
              <div className="text-xs text-blue-200">{gpu.name}</div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <div className="text-blue-400/40">VRAM USED</div>
                  <div className="text-blue-100">{gpu.memory_used_mb?.toFixed(0)} MB</div>
                </div>
                <div>
                  <div className="text-blue-400/40">VRAM %</div>
                  <div style={{ color: getStatusColor(gpu.memory_percent) }}>
                    {formatPercent(gpu.memory_percent)}
                  </div>
                </div>
                <div>
                  <div className="text-blue-400/40">TEMP</div>
                  <div className="text-blue-100">{gpu.temperature ? `${gpu.temperature}°C` : 'N/A'}</div>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  )
}
