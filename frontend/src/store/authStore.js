import { create } from 'zustand'
import { STORAGE_KEYS } from '../utils/constants'

const loadFromStorage = () => {
  try {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN)
    const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || 'null')
    return { token, user }
  } catch {
    return { token: null, user: null }
  }
}

export const useAuthStore = create((set, get) => ({
  ...loadFromStorage(),

  isAuthenticated: () => !!get().token,

  login: (token, user) => {
    localStorage.setItem(STORAGE_KEYS.TOKEN, token)
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))
    set({ token, user })
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN)
    localStorage.removeItem(STORAGE_KEYS.USER)
    set({ token: null, user: null })
  },

  getToken: () => get().token,
}))
