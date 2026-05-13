import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Play, Trash2, Power } from 'lucide-react'
import { automationAPI } from '../services/api'
import toast from 'react-hot-toast'
import GlowText from '../components/HUD/GlowText'
import CornerBrackets from '../components/HUD/CornerBrackets'

function CreateModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    name: '', description: '', trigger_type: 'manual', trigger_value: '', actions: '[]',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    try {
      const actions = JSON.parse(form.actions)
      onCreate({ ...form, actions })
    } catch {
      toast.error('Actions must be valid JSON array')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.8)' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="panel relative w-full max-w-md mx-4 p-6"
      >
        <CornerBrackets />
        <div className="text-sm text-blue-200 tracking-wider mb-4">NEW AUTOMATION</div>
        <form onSubmit={handleSubmit} className="space-y-3">
          {[
            { key: 'name', placeholder: 'Automation name', required: true },
            { key: 'description', placeholder: 'Description (optional)' },
            { key: 'trigger_value', placeholder: 'Trigger value (cron: "0 9 * * 1-5", keyword: "good morning")' },
          ].map(({ key, placeholder, required }) => (
            <input
              key={key}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              placeholder={placeholder}
              required={required}
              className="jarvis-input"
            />
          ))}

          <select
            value={form.trigger_type}
            onChange={(e) => setForm({ ...form, trigger_type: e.target.value })}
            className="jarvis-input"
            style={{ background: 'rgba(255,255,255,0.05)' }}
          >
            <option value="manual">Manual</option>
            <option value="schedule">Schedule (Cron)</option>
            <option value="keyword">Keyword</option>
            <option value="event">System Event</option>
          </select>

          <textarea
            value={form.actions}
            onChange={(e) => setForm({ ...form, actions: e.target.value })}
            placeholder={'Actions JSON: [{"type":"shell","command":"echo hello"}]'}
            rows={4}
            className="jarvis-input resize-none text-xs"
          />

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 btn-danger">Cancel</button>
            <button type="submit" className="flex-1 btn-primary">Create</button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function AutomationPage() {
  const [showCreate, setShowCreate] = useState(false)
  const qc = useQueryClient()

  const { data: automations = [] } = useQuery({
    queryKey: ['automations'],
    queryFn: () => automationAPI.list().then((r) => r.data),
  })

  const createMutation = useMutation({
    mutationFn: automationAPI.create,
    onSuccess: () => { qc.invalidateQueries(['automations']); setShowCreate(false); toast.success('Automation created') },
    onError: () => toast.error('Failed to create automation'),
  })

  const runMutation = useMutation({
    mutationFn: (id) => automationAPI.run(id),
    onSuccess: () => toast.success('Automation executed'),
    onError: () => toast.error('Execution failed'),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => automationAPI.toggle(id, isActive),
    onSuccess: () => qc.invalidateQueries(['automations']),
  })

  const deleteMutation = useMutation({
    mutationFn: automationAPI.delete,
    onSuccess: () => { qc.invalidateQueries(['automations']); toast.success('Deleted') },
  })

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <GlowText color="cyan" className="text-sm font-mono tracking-widest font-semibold">AUTOMATIONS</GlowText>
          <div className="text-xs text-blue-400/30 mt-0.5">Scheduled tasks and smart triggers</div>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus size={12} /> New
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        {automations.length === 0 && (
          <div className="panel p-8 text-center text-xs text-blue-400/30">
            No automations yet. Create one to get started.
          </div>
        )}

        <AnimatePresence>
          {automations.map((auto) => (
            <motion.div
              key={auto.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="panel relative p-4"
            >
              <CornerBrackets />
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-blue-200 font-medium">{auto.name}</div>
                  {auto.description && <div className="text-xs text-blue-400/50 mt-0.5">{auto.description}</div>}
                  <div className="flex gap-4 mt-2 text-xs">
                    <span className="text-blue-400/40">TRIGGER: <span className="text-blue-300/60">{auto.trigger_type}</span></span>
                    {auto.trigger_value && <span className="text-blue-400/40">VALUE: <span className="text-blue-300/60 font-mono">{auto.trigger_value}</span></span>}
                    <span className="text-blue-400/40">RUNS: <span className="text-blue-300/60">{auto.run_count || 0}</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => toggleMutation.mutate({ id: auto.id, isActive: !auto.is_active })}
                    className="p-1.5 rounded transition-colors"
                    style={{ color: auto.is_active ? '#00ff88' : 'rgba(200,223,240,0.2)' }}
                  >
                    <Power size={14} />
                  </button>
                  <button onClick={() => runMutation.mutate(auto.id)} className="p-1.5 rounded text-blue-400/60 hover:text-blue-200 transition-colors">
                    <Play size={14} />
                  </button>
                  <button onClick={() => deleteMutation.mutate(auto.id)} className="p-1.5 rounded text-red-400/40 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {showCreate && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onCreate={(data) => createMutation.mutate(data)}
        />
      )}
    </div>
  )
}
