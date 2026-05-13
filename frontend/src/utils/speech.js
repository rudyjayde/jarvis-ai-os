// Browser-native TTS — works offline, no autoplay restrictions
export function speak(text, options = {}) {
  return new Promise((resolve) => {
    if (!window.speechSynthesis) { resolve(); return }
    window.speechSynthesis.cancel()

    const utter = new SpeechSynthesisUtterance(text)
    utter.rate  = options.rate  ?? 0.92
    utter.pitch = options.pitch ?? 0.85
    utter.volume = options.volume ?? 1

    // Pick best available voice
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices()
      if (!voices.length) return

      const lang = localStorage.getItem('jarvis_language') || 'en-US'
      const voiceId = localStorage.getItem('jarvis_voice_id') || ''

      // Try to match saved voice name
      const named = voices.find(v =>
        voiceId && v.name.toLowerCase().includes(voiceId.split('-').pop()?.toLowerCase() || '')
      )
      // Fall back to matching language
      const byLang = voices.find(v => v.lang === lang)
      // Last resort: first English voice
      const english = voices.find(v => v.lang.startsWith('en'))

      utter.voice = named || byLang || english || voices[0]
    }

    // Voices may not be loaded yet
    if (window.speechSynthesis.getVoices().length) {
      pickVoice()
    } else {
      window.speechSynthesis.addEventListener('voiceschanged', pickVoice, { once: true })
    }

    utter.onend   = resolve
    utter.onerror = resolve
    setTimeout(resolve, 20000) // safety fallback

    window.speechSynthesis.speak(utter)
  })
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel()
}
