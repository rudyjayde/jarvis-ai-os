import { create } from 'zustand'
import { STORAGE_KEYS } from '../utils/constants'

const getStoredSession = () =>
  localStorage.getItem(STORAGE_KEYS.SESSION_ID) || null

export const useChatStore = create((set, get) => ({
  messages: [],
  sessions: [],
  currentSession: getStoredSession(),
  isThinking: false,
  selectedProvider: 'anthropic',
  selectedModel: null,

  setCurrentSession: (sessionId) => {
    localStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId || '')
    set({ currentSession: sessionId, messages: [] })
  },

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, { ...message, id: Date.now() }],
    })),

  setThinking: (isThinking) => set({ isThinking }),

  setSessions: (sessions) => set({ sessions }),

  setHistory: (messages) => set({ messages }),

  setProvider: (provider) => set({ selectedProvider: provider }),

  setModel: (model) => set({ selectedModel: model }),

  clearMessages: () => set({ messages: [] }),
}))
