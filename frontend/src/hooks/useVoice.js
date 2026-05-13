import { useState, useRef, useCallback } from 'react'
import { aiAPI } from '../services/api'

export function useVoice({ onTranscript } = {}) {
  const [isRecording, setIsRecording] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  const [transcript, setTranscript] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const analyserRef = useRef(null)
  const animationRef = useRef(null)
  const streamRef = useRef(null)

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const audioContext = new AudioContext()
      const source = audioContext.createMediaStreamSource(stream)
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      source.connect(analyser)
      analyserRef.current = analyser

      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        await processAudio(blob)
      }

      mediaRecorder.start(250)
      setIsRecording(true)
      setTranscript('')

      const updateLevel = () => {
        if (!analyserRef.current) return
        const data = new Uint8Array(analyserRef.current.frequencyBinCount)
        analyserRef.current.getByteFrequencyData(data)
        const avg = data.reduce((sum, val) => sum + val, 0) / data.length
        setAudioLevel(Math.round((avg / 255) * 100))
        animationRef.current = requestAnimationFrame(updateLevel)
      }
      updateLevel()
    } catch (err) {
      console.error('Microphone access denied:', err)
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
    setIsRecording(false)
    setAudioLevel(0)
  }, [])

  const processAudio = async (blob) => {
    setIsProcessing(true)
    try {
      const formData = new FormData()
      formData.append('file', blob, 'recording.webm')
      const response = await aiAPI.transcribe(formData)
      const text = response.data.text
      setTranscript(text)
      if (onTranscript) onTranscript(text, response.data.wake_word_detected)
    } catch (err) {
      console.error('Transcription failed:', err)
    } finally {
      setIsProcessing(false)
    }
  }

  return {
    isRecording,
    audioLevel,
    transcript,
    isProcessing,
    startRecording,
    stopRecording,
  }
}
