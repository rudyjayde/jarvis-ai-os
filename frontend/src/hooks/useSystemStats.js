import { useEffect } from 'react'
import { useSystemStore } from '../store/systemStore'
import { systemAPI } from '../services/api'

export function useSystemStats() {
  const { stats, updateStats, cpuHistory, ramHistory, netSentHistory, netRecvHistory } = useSystemStore()

  // Seed initial data via HTTP if no WebSocket stats yet
  useEffect(() => {
    if (!stats) {
      systemAPI.getStats()
        .then((r) => updateStats(r.data))
        .catch(() => {})
    }
  }, [])

  return { stats, cpuHistory, ramHistory, netSentHistory, netRecvHistory }
}
