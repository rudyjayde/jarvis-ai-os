import { useState } from 'react'
import { motion } from 'framer-motion'
import { Save } from 'lucide-react'
import toast from 'react-hot-toast'
import GlowText from '../components/HUD/GlowText'
import CornerBrackets from '../components/HUD/CornerBrackets'
import { AI_PROVIDERS } from '../utils/constants'

const VOICES_BY_LANGUAGE = {
  'en-US': [
    { value: 'en-US-GuyNeural',   label: 'Guy (Neural)' },
    { value: 'en-US-DavisNeural', label: 'Davis (Neural)' },
    { value: 'en-US-JennyNeural', label: 'Jenny (Neural)' },
    { value: 'en-US-AriaNeural',  label: 'Aria (Neural)' },
  ],
  'en-GB': [
    { value: 'en-GB-RyanNeural',  label: 'Ryan UK (Neural)' },
    { value: 'en-GB-SoniaNeural', label: 'Sonia UK (Neural)' },
  ],
  'es-ES': [
    { value: 'es-ES-AlvaroNeural',  label: 'Álvaro (Neural)' },
    { value: 'es-ES-ElviraNeural',  label: 'Elvira (Neural)' },
  ],
  'es-MX': [
    { value: 'es-MX-JorgeNeural',   label: 'Jorge MX (Neural)' },
    { value: 'es-MX-DaliaNeural',   label: 'Dalia MX (Neural)' },
  ],
  'fr-FR': [
    { value: 'fr-FR-HenriNeural',   label: 'Henri (Neural)' },
    { value: 'fr-FR-DeniseNeural',  label: 'Denise (Neural)' },
  ],
  'de-DE': [
    { value: 'de-DE-ConradNeural',  label: 'Conrad (Neural)' },
    { value: 'de-DE-KatjaNeural',   label: 'Katja (Neural)' },
  ],
  'pt-BR': [
    { value: 'pt-BR-AntonioNeural', label: 'Antonio BR (Neural)' },
    { value: 'pt-BR-FranciscaNeural', label: 'Francisca BR (Neural)' },
  ],
  'ja-JP': [
    { value: 'ja-JP-KeitaNeural',   label: 'Keita (Neural)' },
    { value: 'ja-JP-NanamiNeural',  label: 'Nanami (Neural)' },
  ],
}

const LANGUAGES = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'es-ES', label: 'Español (España)' },
  { value: 'es-MX', label: 'Español (México)' },
  { value: 'fr-FR', label: 'Français' },
  { value: 'de-DE', label: 'Deutsch' },
  { value: 'pt-BR', label: 'Português (BR)' },
  { value: 'ja-JP', label: '日本語' },
]

function loadSettings() {
  return {
    ownerName:       localStorage.getItem('jarvis_owner_name')        || 'Tony Stark',
    assistantName:   localStorage.getItem('jarvis_assistant_name')    || 'JARVIS',
    language:        localStorage.getItem('jarvis_language')          || 'en-US',
    voiceId:         localStorage.getItem('jarvis_voice_id')          || 'en-US-GuyNeural',
    defaultProvider: localStorage.getItem('jarvis_default_provider')  || 'anthropic',
    notifications:   localStorage.getItem('jarvis_notifications')     !== 'false',
    soundEffects:    localStorage.getItem('jarvis_sound_effects')     === 'true',
    compactMode:     localStorage.getItem('jarvis_compact_mode')      === 'true',
  }
}

function Section({ title, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="panel relative p-5">
      <CornerBrackets />
      <div className="text-xs text-blue-400/50 tracking-widest mb-4">{title}</div>
      <div className="space-y-3">{children}</div>
    </motion.div>
  )
}

function SettingRow({ label, description, children }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="text-xs text-blue-200/70">{label}</div>
        {description && <div className="text-xs text-blue-400/30 mt-0.5">{description}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export default function SettingsPage() {
  const [settings, setSettings] = useState(loadSettings)

  const update = (key, value) => setSettings((s) => ({ ...s, [key]: value }))

  const handleLanguageChange = (lang) => {
    const voices = VOICES_BY_LANGUAGE[lang] || []
    const defaultVoice = voices[0]?.value || ''
    setSettings((s) => ({ ...s, language: lang, voiceId: defaultVoice }))
  }

  const save = () => {
    localStorage.setItem('jarvis_owner_name',       settings.ownerName)
    localStorage.setItem('jarvis_assistant_name',   settings.assistantName)
    localStorage.setItem('jarvis_language',         settings.language)
    localStorage.setItem('jarvis_voice_id',         settings.voiceId)
    localStorage.setItem('jarvis_default_provider', settings.defaultProvider)
    localStorage.setItem('jarvis_notifications',    String(settings.notifications))
    localStorage.setItem('jarvis_sound_effects',    String(settings.soundEffects))
    localStorage.setItem('jarvis_compact_mode',     String(settings.compactMode))
    toast.success('Settings saved')
  }

  const availableVoices = VOICES_BY_LANGUAGE[settings.language] || []

  return (
    <div className="h-full overflow-y-auto space-y-4">
      <div className="flex items-center justify-between mb-1">
        <div>
          <GlowText color="cyan" className="text-sm font-mono tracking-widest font-semibold">SETTINGS</GlowText>
          <div className="text-xs text-blue-400/30 mt-0.5">System configuration</div>
        </div>
        <button onClick={save} className="btn-primary flex items-center gap-2">
          <Save size={12} /> Save
        </button>
      </div>

      <Section title="IDENTITY">
        <SettingRow label="Owner Name" description="Your name used in greetings">
          <input
            value={settings.ownerName}
            onChange={(e) => update('ownerName', e.target.value)}
            className="jarvis-input w-48"
          />
        </SettingRow>
        <SettingRow label="Assistant Name" description="Name for your AI assistant">
          <input
            value={settings.assistantName}
            onChange={(e) => update('assistantName', e.target.value)}
            className="jarvis-input w-48"
          />
        </SettingRow>
      </Section>

      <Section title="AI PREFERENCES">
        <SettingRow label="Default Provider" description="Primary AI provider">
          <select
            value={settings.defaultProvider}
            onChange={(e) => update('defaultProvider', e.target.value)}
            className="jarvis-input w-48"
            style={{ background: 'rgba(255,255,255,0.05)' }}
          >
            {AI_PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </SettingRow>
      </Section>

      <Section title="VOICE">
        <SettingRow label="Language" description="Speech recognition language">
          <select
            value={settings.language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="jarvis-input w-48"
            style={{ background: 'rgba(255,255,255,0.05)' }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </SettingRow>
        <SettingRow label="Voice ID" description="Text-to-speech voice">
          <select
            value={settings.voiceId}
            onChange={(e) => update('voiceId', e.target.value)}
            className="jarvis-input w-48"
            style={{ background: 'rgba(255,255,255,0.05)' }}
          >
            {availableVoices.map((v) => (
              <option key={v.value} value={v.value}>{v.label}</option>
            ))}
          </select>
        </SettingRow>
        <div className="text-xs text-blue-400/30 pt-1">
          After saving, restart the backend for voice changes to apply.
        </div>
      </Section>

      <Section title="INTERFACE">
        {[
          { key: 'notifications', label: 'Notifications', desc: 'Show system notifications' },
          { key: 'soundEffects',  label: 'Sound Effects',  desc: 'UI sound feedback' },
          { key: 'compactMode',   label: 'Compact Mode',   desc: 'Reduce spacing and padding' },
        ].map(({ key, label, desc }) => (
          <SettingRow key={key} label={label} description={desc}>
            <button
              onClick={() => update(key, !settings[key])}
              className="relative w-10 h-5 rounded-full transition-all"
              style={{
                background: settings[key] ? 'rgba(0,212,255,0.3)' : 'rgba(255,255,255,0.1)',
                border: `1px solid ${settings[key] ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.1)'}`,
              }}
            >
              <div
                className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
                style={{
                  background: settings[key] ? '#00d4ff' : 'rgba(200,223,240,0.4)',
                  left: settings[key] ? 'calc(100% - 18px)' : '2px',
                }}
              />
            </button>
          </SettingRow>
        ))}
      </Section>

      <Section title="BACKEND">
        <div className="text-xs text-blue-400/40 leading-relaxed">
          Backend configuration is managed via the{' '}
          <span className="text-blue-300/60 font-mono">backend/.env</span> file.
          Restart the backend server after making changes.
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="panel p-2">
            <div className="text-blue-400/40">API</div>
            <div className="text-blue-200/60 font-mono">localhost:8000</div>
          </div>
          <div className="panel p-2">
            <div className="text-blue-400/40">DOCS</div>
            <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer" className="text-jarvis-primary hover:underline font-mono">
              /docs
            </a>
          </div>
        </div>
      </Section>
    </div>
  )
}
