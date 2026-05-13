import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, Loader } from 'lucide-react'
import { useVoice } from '../../hooks/useVoice'

export default function VoiceButton({ onTranscript }) {
  const { isRecording, audioLevel, isProcessing, startRecording, stopRecording } = useVoice({
    onTranscript: (text) => {
      if (text && onTranscript) onTranscript(text)
    },
  })

  const handleClick = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={isProcessing}
      className="relative p-2 rounded-lg transition-all"
      style={{
        background: isRecording ? 'rgba(255,56,96,0.2)' : 'rgba(0,212,255,0.05)',
        border: `1px solid ${isRecording ? 'rgba(255,56,96,0.4)' : 'rgba(0,212,255,0.1)'}`,
        color: isRecording ? '#ff3860' : 'rgba(0,212,255,0.5)',
      }}
    >
      {isProcessing ? (
        <Loader size={14} className="animate-spin" />
      ) : isRecording ? (
        <>
          <MicOff size={14} />
          {/* Level ring */}
          <motion.div
            className="absolute inset-0 rounded-lg border border-red-400"
            animate={{ scale: [1, 1 + audioLevel / 200] }}
            transition={{ duration: 0.1 }}
            style={{ opacity: 0.6 }}
          />
        </>
      ) : (
        <Mic size={14} />
      )}
    </button>
  )
}
