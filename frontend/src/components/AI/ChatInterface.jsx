import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Copy, Check, Plus, Volume2, VolumeX } from 'lucide-react'
import { useChatStore } from '../../store/chatStore'
import { aiAPI } from '../../services/api'
import { AI_PROVIDERS } from '../../utils/constants'
import VoiceButton from './VoiceButton'
import toast from 'react-hot-toast'
import { formatTime } from '../../utils/formatters'
import { speak, stopSpeaking } from '../../utils/speech'
const uuidv4 = () => crypto.randomUUID()

function Message({ message }) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div className={`max-w-[80%] relative group ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isUser && (
          <div className="text-xs text-blue-400/40 mb-1 tracking-wider">
            JARVIS{message.model ? ` · ${message.model}` : ''}
          </div>
        )}

        <div
          className="px-4 py-3 rounded-lg text-sm relative"
          style={
            isUser
              ? {
                  background: 'rgba(0,212,255,0.1)',
                  border: '1px solid rgba(0,212,255,0.2)',
                  color: '#c8dff0',
                }
              : {
                  background: 'rgba(10,22,40,0.8)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  color: '#b8d0e8',
                  boxShadow: '0 0 20px rgba(0,0,0,0.3)',
                }
          }
        >
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">{message.content}</pre>

          {/* Copy button */}
          <button
            onClick={handleCopy}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 text-blue-400/40 hover:text-blue-200"
          >
            {copied ? <Check size={10} className="text-green-400" /> : <Copy size={10} />}
          </button>
        </div>

        {message.created_at && (
          <div className="text-xs text-blue-400/20 mt-1">
            {formatTime(message.created_at)}
          </div>
        )}
      </div>
    </motion.div>
  )
}

function ThinkingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex justify-start mb-4"
    >
      <div
        className="px-4 py-3 rounded-lg flex items-center gap-2"
        style={{ background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(255,255,255,0.07)' }}
      >
        <div className="text-xs text-blue-400/40 tracking-wider">JARVIS THINKING</div>
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1 h-1 rounded-full bg-jarvis-primary"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export default function ChatInterface() {
  const [input, setInput] = useState('')
  const [voiceEnabled, setVoiceEnabled] = useState(
    () => localStorage.getItem('jarvis_voice_responses') !== 'false'
  )
  const scrollRef = useRef(null)
  const inputRef = useRef(null)

  const {
    messages, isThinking, selectedProvider, selectedModel,
    currentSession, addMessage, setThinking, setProvider, setCurrentSession,
  } = useChatStore()

  const toggleVoice = () => {
    setVoiceEnabled((v) => {
      localStorage.setItem('jarvis_voice_responses', String(!v))
      return !v
    })
  }

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isThinking])

  const sendMessage = async (text) => {
    const content = (text || input).trim()
    if (!content || isThinking) return

    setInput('')
    const sessionId = currentSession || uuidv4()
    if (!currentSession) setCurrentSession(sessionId)

    addMessage({ role: 'user', content, created_at: new Date().toISOString() })
    setThinking(true)

    try {
      const res = await aiAPI.chat(content, sessionId, selectedProvider, selectedModel)
      const reply = res.data.response
      addMessage({
        role: 'assistant',
        content: reply,
        model: res.data.model,
        created_at: new Date().toISOString(),
      })
      if (voiceEnabled) speak(reply)
    } catch (err) {
      addMessage({
        role: 'assistant',
        content: 'I encountered a connection error. Please check the backend is running and your API keys are configured.',
        created_at: new Date().toISOString(),
      })
      toast.error('Connection error')
    } finally {
      setThinking(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const newSession = () => {
    setCurrentSession(uuidv4())
  }

  return (
    <div className="flex flex-col h-full">
      {/* Provider selector */}
      <div className="flex items-center gap-3 px-4 py-2 shrink-0" style={{ borderBottom: '1px solid rgba(0,212,255,0.08)' }}>
        <div className="flex gap-2">
          {AI_PROVIDERS.map((p) => (
            <button
              key={p.id}
              onClick={() => setProvider(p.id)}
              className="px-3 py-1 rounded text-xs transition-all"
              style={
                selectedProvider === p.id
                  ? { background: 'rgba(0,212,255,0.15)', border: '1px solid rgba(0,212,255,0.3)', color: '#00d4ff' }
                  : { background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(200,223,240,0.4)' }
              }
            >
              {p.icon} {p.name}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <button
          onClick={toggleVoice}
          className="flex items-center gap-1 text-xs transition-colors mr-3"
          style={{ color: voiceEnabled ? '#00d4ff' : 'rgba(200,223,240,0.3)' }}
          title={voiceEnabled ? 'Voice ON — click to mute' : 'Voice OFF — click to enable'}
        >
          {voiceEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
          {voiceEnabled ? 'Voice ON' : 'Voice OFF'}
        </button>
        <button onClick={newSession} className="flex items-center gap-1 text-xs text-blue-400/40 hover:text-blue-200 transition-colors">
          <Plus size={12} /> New session
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div
              className="text-4xl font-bold tracking-widest mb-2"
              style={{ color: '#00d4ff', textShadow: '0 0 20px rgba(0,212,255,0.5)' }}
            >
              JARVIS
            </div>
            <div className="text-xs text-blue-400/40 tracking-widest">AI ASSISTANT READY</div>
            <div className="text-xs text-blue-400/20 mt-4">Type a message or use voice input</div>
          </div>
        )}

        {messages.map((msg) => (
          <Message key={msg.id} message={msg} />
        ))}

        {isThinking && <ThinkingIndicator />}
      </div>

      {/* Input */}
      <div className="shrink-0 px-4 py-4" style={{ borderTop: '1px solid rgba(0,212,255,0.08)' }}>
        <div
          className="flex items-end gap-3 rounded-lg p-3"
          style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.15)' }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message JARVIS..."
            rows={1}
            className="flex-1 bg-transparent text-sm text-blue-100 placeholder-blue-400/30 resize-none outline-none font-mono"
            style={{ maxHeight: 120, overflowY: 'auto' }}
          />
          <div className="flex items-center gap-2 shrink-0">
            <VoiceButton onTranscript={(text) => sendMessage(text)} />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isThinking}
              className="p-2 rounded-lg transition-all"
              style={{
                background: input.trim() ? 'rgba(0,212,255,0.2)' : 'rgba(0,212,255,0.05)',
                border: `1px solid ${input.trim() ? 'rgba(0,212,255,0.4)' : 'rgba(0,212,255,0.1)'}`,
                color: input.trim() ? '#00d4ff' : 'rgba(0,212,255,0.3)',
              }}
            >
              <Send size={14} />
            </button>
          </div>
        </div>
        <div className="mt-1 text-xs text-blue-400/20 text-right">Enter to send · Shift+Enter for newline</div>
      </div>
    </div>
  )
}
