import { useEffect, useRef, useState } from 'react'
import { wsService } from '../services/websocket'
import { useSystemStore } from '../store/systemStore'
import { useAuthStore } from '../store/authStore'

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false)
  const { updateStats, setConnected } = useSystemStore()
  const token = useAuthStore((s) => s.token)
  const cleanupRef = useRef([])

  useEffect(() => {
    if (!token) return

    wsService.connect('/api/v1/system/ws/system', token)

    const unsubConnected = wsService.on('connected', () => {
      setIsConnected(true)
      setConnected(true)
    })

    const unsubDisconnected = wsService.on('disconnected', () => {
      setIsConnected(false)
      setConnected(false)
    })

    const unsubStats = wsService.on('system_stats', (message) => {
      if (message.data) {
        updateStats(message.data)
      }
    })

    cleanupRef.current = [unsubConnected, unsubDisconnected, unsubStats]

    return () => {
      cleanupRef.current.forEach((fn) => fn && fn())
      wsService.disconnect()
    }
  }, [token])

  return { isConnected, send: wsService.send.bind(wsService) }
}
