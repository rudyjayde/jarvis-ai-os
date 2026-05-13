import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { commandAPI } from '../../services/api'
import { formatTime } from '../../utils/formatters'
import CornerBrackets from '../HUD/CornerBrackets'

const COMMAND_HELP = `
JARVIS TERMINAL v2.0
──────────────────────────────
Commands:
  open <app>         Open an application
  close <process>    Close a process by name
  url <url>          Open URL in browser
  vol <0-100>        Set volume level
  media <action>     play_pause | next | prev | mute
  screenshot         Take a screenshot
  shell <command>    Run shell command (admin only)
  clear              Clear terminal
  help               Show this help

Type any command and press Enter.
──────────────────────────────
`.trim()

export default function CommandTerminal() {
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([
    { type: 'system', content: COMMAND_HELP, timestamp: new Date() },
  ])
  const [historyIdx, setHistoryIdx] = useState(-1)
  const [cmdHistory, setCmdHistory] = useState([])
  const [isExecuting, setIsExecuting] = useState(false)
  const inputRef = useRef(null)
  const outputRef = useRef(null)

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight, behavior: 'smooth' })
  }, [history])

  const append = (type, content) => {
    setHistory((h) => [...h, { type, content, timestamp: new Date() }])
  }

  const parseCommand = (raw) => {
    const parts = raw.trim().split(/\s+/)
    const cmd = parts[0].toLowerCase()
    const args = parts.slice(1).join(' ')
    return { cmd, args }
  }

  const execute = async () => {
    const raw = input.trim()
    if (!raw) return

    append('input', `> ${raw}`)
    setCmdHistory((h) => [raw, ...h.slice(0, 49)])
    setInput('')
    setHistoryIdx(-1)

    const { cmd, args } = parseCommand(raw)

    if (cmd === 'clear') {
      setHistory([])
      return
    }
    if (cmd === 'help') {
      append('system', COMMAND_HELP)
      return
    }

    setIsExecuting(true)
    try {
      let result

      if (cmd === 'open') {
        result = await commandAPI.execute('app', args)
      } else if (cmd === 'close') {
        result = await commandAPI.execute('process', args)
      } else if (cmd === 'url') {
        result = await commandAPI.execute('url', args)
      } else if (cmd === 'vol') {
        result = await commandAPI.setVolume(parseInt(args) || 50)
      } else if (cmd === 'media') {
        result = await commandAPI.media(args)
      } else if (cmd === 'screenshot') {
        result = await commandAPI.execute('system', 'screenshot')
      } else if (cmd === 'shell') {
        result = await commandAPI.shell(args)
      } else {
        // Try as shell command
        result = await commandAPI.shell(raw)
      }

      const output = result?.data?.result?.output || result?.data?.output || JSON.stringify(result?.data, null, 2)
      const status = result?.data?.result?.success !== false ? 'success' : 'error'
      append(status, output)
    } catch (err) {
      const msg = err.response?.data?.detail || err.message
      append('error', `Error: ${msg}`)
    } finally {
      setIsExecuting(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      execute()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const newIdx = Math.min(historyIdx + 1, cmdHistory.length - 1)
      setHistoryIdx(newIdx)
      if (cmdHistory[newIdx]) setInput(cmdHistory[newIdx])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const newIdx = Math.max(historyIdx - 1, -1)
      setHistoryIdx(newIdx)
      setInput(newIdx === -1 ? '' : cmdHistory[newIdx])
    }
  }

  const LINE_COLORS = {
    input: '#00d4ff',
    success: '#00ff88',
    error: '#ff3860',
    system: '#4a6080',
    warning: '#ffb800',
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="panel relative flex flex-col h-full"
      onClick={() => inputRef.current?.focus()}
    >
      <CornerBrackets />

      {/* Title bar */}
      <div
        className="px-4 py-2 flex items-center justify-between shrink-0"
        style={{ borderBottom: '1px solid rgba(0,212,255,0.1)' }}
      >
        <div className="text-xs text-blue-400/50 tracking-widest">JARVIS TERMINAL</div>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
        </div>
      </div>

      {/* Output */}
      <div
        ref={outputRef}
        className="flex-1 overflow-y-auto p-4 space-y-1"
        style={{ fontFamily: 'JetBrains Mono, monospace' }}
      >
        {history.map((line, i) => (
          <div key={i} className="text-xs leading-relaxed">
            <span className="text-blue-400/20 mr-2 select-none">{formatTime(line.timestamp)}</span>
            <span
              style={{ color: LINE_COLORS[line.type] || '#c8dff0' }}
              className="whitespace-pre-wrap"
            >
              {line.content}
            </span>
          </div>
        ))}
        {isExecuting && (
          <div className="text-xs text-blue-400/40 animate-pulse">executing...</div>
        )}
      </div>

      {/* Input */}
      <div
        className="flex items-center gap-2 px-4 py-3 shrink-0"
        style={{ borderTop: '1px solid rgba(0,212,255,0.08)' }}
      >
        <span className="text-xs font-mono" style={{ color: '#00d4ff' }}>
          jarvis@system $
        </span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent text-xs text-blue-100 outline-none font-mono"
          placeholder="type a command..."
          autoFocus
          disabled={isExecuting}
        />
        {isExecuting && <div className="spinner" style={{ width: 12, height: 12 }} />}
      </div>
    </motion.div>
  )
}
