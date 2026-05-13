import { WS_URL } from '../utils/constants'

class JarvisWebSocket {
  constructor() {
    this.ws = null
    this.listeners = {}
    this.reconnectDelay = 1000
    this.maxReconnectDelay = 30000
    this.reconnectAttempts = 0
    this.shouldReconnect = false
    this.url = null
  }

  connect(path = '/api/v1/system/ws/system', token = null) {
    const wsUrl = `${WS_URL}${path}${token ? `?token=${token}` : ''}`
    this.url = wsUrl
    this.shouldReconnect = true
    this._connect(wsUrl)
  }

  _connect(url) {
    try {
      this.ws = new WebSocket(url)

      this.ws.onopen = () => {
        this.reconnectDelay = 1000
        this.reconnectAttempts = 0
        this._emit('connected', { url })
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this._emit('message', data)
          if (data.type) {
            this._emit(data.type, data)
          }
        } catch {
          this._emit('raw', event.data)
        }
      }

      this.ws.onclose = (event) => {
        this._emit('disconnected', { code: event.code })
        if (this.shouldReconnect && event.code !== 1000) {
          this._scheduleReconnect()
        }
      }

      this.ws.onerror = (error) => {
        this._emit('error', error)
      }
    } catch (e) {
      this._emit('error', e)
      this._scheduleReconnect()
    }
  }

  _scheduleReconnect() {
    this.reconnectAttempts++
    const delay = Math.min(this.reconnectDelay * this.reconnectAttempts, this.maxReconnectDelay)
    setTimeout(() => {
      if (this.shouldReconnect && this.url) {
        this._connect(this.url)
      }
    }, delay)
  }

  disconnect() {
    this.shouldReconnect = false
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect')
      this.ws = null
    }
  }

  send(data) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
      return true
    }
    return false
  }

  on(event, handler) {
    if (!this.listeners[event]) this.listeners[event] = []
    this.listeners[event].push(handler)
    return () => this.off(event, handler)
  }

  off(event, handler) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter((h) => h !== handler)
    }
  }

  _emit(event, data) {
    const handlers = this.listeners[event] || []
    handlers.forEach((h) => {
      try { h(data) } catch {}
    })
  }

  get isConnected() {
    return this.ws?.readyState === WebSocket.OPEN
  }
}

export const wsService = new JarvisWebSocket()
export default wsService
