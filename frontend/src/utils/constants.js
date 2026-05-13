export const API_URL = ''
// Use same host as the page so the Vite proxy forwards the WebSocket to the backend
export const WS_URL = import.meta.env.VITE_WS_URL ||
  `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}`

export const STORAGE_KEYS = {
  TOKEN: 'jarvis_token',
  USER: 'jarvis_user',
  THEME: 'jarvis_theme',
  SESSION_ID: 'jarvis_session_id',
}

export const AI_PROVIDERS = [
  { id: 'anthropic', name: 'Anthropic', icon: '🧠' },
  { id: 'openai', name: 'OpenAI', icon: '⚡' },
  { id: 'gemini', name: 'Google Gemini', icon: '💎' },
  { id: 'ollama', name: 'Ollama (Local)', icon: '🏠' },
]

export const COMMAND_TYPES = {
  APP: 'app',
  PROCESS: 'process',
  SHELL: 'shell',
  MEDIA: 'media',
  FILE: 'file',
  VOLUME: 'volume',
  URL: 'url',
}

export const MEDIA_ACTIONS = ['play_pause', 'next', 'prev', 'volume_up', 'volume_down', 'mute']

export const SEVERITY_THRESHOLDS = {
  low: 50,
  medium: 75,
  high: 90,
}
