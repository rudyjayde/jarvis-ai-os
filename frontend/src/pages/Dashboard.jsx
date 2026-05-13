import { motion } from 'framer-motion'
import ClockWidget from '../components/Dashboard/ClockWidget'
import SystemStatsCard from '../components/Dashboard/SystemStatsCard'
import NetworkCard from '../components/Dashboard/NetworkCard'
import BatteryCard from '../components/Dashboard/BatteryCard'
import WeatherWidget from '../components/Dashboard/WeatherWidget'
import ProcessList from '../components/Dashboard/ProcessList'
import QuickActions from '../components/Dashboard/QuickActions'
import GlowText from '../components/HUD/GlowText'
import { useSystemStore } from '../store/systemStore'

function DashboardHeader() {
  const isConnected = useSystemStore((s) => s.isConnected)
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <GlowText color="cyan" className="text-sm font-mono tracking-widest font-semibold">
          COMMAND CENTER
        </GlowText>
        <div className="text-xs text-blue-400/30 tracking-wider mt-0.5">ALL SYSTEMS OPERATIONAL</div>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <span className={`status-dot ${isConnected ? 'online' : 'offline'}`} />
        <span className="text-blue-400/40 tracking-wider">
          {isConnected ? 'LIVE DATA' : 'OFFLINE'}
        </span>
      </div>
    </div>
  )
}

export default function Dashboard() {
  return (
    <div className="h-full flex flex-col gap-4">
      <DashboardHeader />

      {/* Row 1 */}
      <div className="grid grid-cols-4 gap-4">
        <ClockWidget />
        <div className="col-span-2">
          <SystemStatsCard />
        </div>
        <WeatherWidget />
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-4 gap-4">
        <div className="col-span-2">
          <NetworkCard />
        </div>
        <BatteryCard />
        <QuickActions />
      </div>

      {/* Row 3 */}
      <div className="flex-1 grid grid-cols-4 gap-4 min-h-0">
        <div className="col-span-3">
          <ProcessList />
        </div>
        <div className="panel p-4">
          <div className="text-xs text-blue-400/50 tracking-widest mb-3">SYSTEM INFO</div>
          <SystemInfoPanel />
        </div>
      </div>
    </div>
  )
}

function SystemInfoPanel() {
  const stats = useSystemStore((s) => s.stats)
  if (!stats) return <div className="text-xs text-blue-400/30">Loading...</div>

  const items = [
    { label: 'CPU FREQ', value: stats.cpu?.frequency_mhz ? `${Math.round(stats.cpu.frequency_mhz)} MHz` : '--' },
    { label: 'CPU CORES', value: `${stats.cpu?.count || '--'} / ${stats.cpu?.count_logical || '--'}` },
    { label: 'RAM TOTAL', value: `${stats.ram?.total_gb?.toFixed(1) || '--'} GB` },
    { label: 'PLATFORM', value: stats.platform || '--' },
    { label: 'HOST', value: stats.hostname || '--' },
    { label: 'GPU', value: stats.gpu?.[0]?.name || 'N/A' },
  ]

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.label} className="flex justify-between text-xs">
          <span className="text-blue-400/40">{item.label}</span>
          <span className="text-blue-200/70 font-mono truncate max-w-24" title={item.value}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  )
}
