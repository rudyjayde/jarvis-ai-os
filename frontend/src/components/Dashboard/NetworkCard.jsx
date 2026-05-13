import { motion } from 'framer-motion'
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts'
import { useSystemStore } from '../../store/systemStore'
import { formatBytes } from '../../utils/formatters'
import CornerBrackets from '../HUD/CornerBrackets'

export default function NetworkCard() {
  const { stats, netSentHistory, netRecvHistory } = useSystemStore()

  const chartData = netSentHistory.map((sent, i) => ({
    time: i,
    sent: sent.value,
    recv: netRecvHistory[i]?.value || 0,
  }))

  const sentSec = stats?.network?.bytes_sent_sec || 0
  const recvSec = stats?.network?.bytes_recv_sec || 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel relative p-4"
    >
      <CornerBrackets />
      <div className="text-xs text-blue-400/50 tracking-widest mb-3">NETWORK</div>

      <div className="flex gap-4 mb-3 text-xs">
        <div>
          <span className="text-blue-400/40">↑ </span>
          <span style={{ color: '#ff6b35' }}>{formatBytes(sentSec * 8)}/s</span>
        </div>
        <div>
          <span className="text-blue-400/40">↓ </span>
          <span style={{ color: '#00d4ff' }}>{formatBytes(recvSec * 8)}/s</span>
        </div>
      </div>

      <div className="h-24">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis dataKey="time" hide />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                background: 'rgba(10,22,40,0.9)',
                border: '1px solid rgba(0,212,255,0.2)',
                borderRadius: 6,
                fontSize: 11,
              }}
              formatter={(v) => formatBytes(v * 1024)}
              labelStyle={{ display: 'none' }}
            />
            <Line
              type="monotone"
              dataKey="sent"
              stroke="#ff6b35"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="recv"
              stroke="#00d4ff"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}
