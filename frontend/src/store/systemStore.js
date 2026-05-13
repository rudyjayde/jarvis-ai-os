import { create } from 'zustand'

const HISTORY_SIZE = 60

export const useSystemStore = create((set, get) => ({
  stats: null,
  processes: [],
  isConnected: false,
  cpuHistory: [],
  ramHistory: [],
  netSentHistory: [],
  netRecvHistory: [],
  alerts: [],

  updateStats: (stats) => {
    const prev = get()
    const now = Date.now()

    const addToHistory = (arr, value) => {
      const updated = [...arr, { time: now, value }]
      return updated.length > HISTORY_SIZE ? updated.slice(-HISTORY_SIZE) : updated
    }

    set({
      stats,
      cpuHistory: addToHistory(prev.cpuHistory, stats?.cpu?.percent || 0),
      ramHistory: addToHistory(prev.ramHistory, stats?.ram?.percent || 0),
      netSentHistory: addToHistory(prev.netSentHistory, (stats?.network?.bytes_sent_sec || 0) / 1024),
      netRecvHistory: addToHistory(prev.netRecvHistory, (stats?.network?.bytes_recv_sec || 0) / 1024),
    })
  },

  setProcesses: (processes) => set({ processes }),

  setConnected: (isConnected) => set({ isConnected }),

  addAlert: (alert) =>
    set((state) => ({
      alerts: [alert, ...state.alerts].slice(0, 50),
    })),

  clearAlerts: () => set({ alerts: [] }),
}))
