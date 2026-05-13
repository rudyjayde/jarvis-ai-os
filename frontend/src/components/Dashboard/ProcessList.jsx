import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, RefreshCw } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { systemAPI } from '../../services/api'
import { formatPercent, getStatusColor } from '../../utils/formatters'
import toast from 'react-hot-toast'
import CornerBrackets from '../HUD/CornerBrackets'

export default function ProcessList() {
  const qc = useQueryClient()
  const [confirmKill, setConfirmKill] = useState(null)

  const { data: processes = [], isLoading, refetch } = useQuery({
    queryKey: ['processes'],
    queryFn: () => systemAPI.getProcesses(15).then((r) => r.data),
    refetchInterval: 5000,
  })

  const killMutation = useMutation({
    mutationFn: (pid) => systemAPI.killProcess(pid),
    onSuccess: (_, pid) => {
      toast.success(`Process ${pid} terminated`)
      qc.invalidateQueries(['processes'])
      setConfirmKill(null)
    },
    onError: () => toast.error('Failed to kill process'),
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel relative p-4 h-full"
    >
      <CornerBrackets />
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs text-blue-400/50 tracking-widest">ACTIVE PROCESSES</div>
        <button
          onClick={() => refetch()}
          className="p-1 text-blue-400/40 hover:text-blue-200 transition-colors"
        >
          <RefreshCw size={12} />
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <div className="spinner" />
        </div>
      ) : (
        <div className="overflow-y-auto max-h-64 space-y-1">
          {/* Header */}
          <div className="grid grid-cols-12 gap-2 text-xs text-blue-400/30 pb-1 border-b border-white/5">
            <span className="col-span-5">PROCESS</span>
            <span className="col-span-3 text-right">CPU</span>
            <span className="col-span-3 text-right">MEM</span>
            <span className="col-span-1" />
          </div>

          <AnimatePresence>
            {processes.map((proc) => (
              <motion.div
                key={proc.pid}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-12 gap-2 text-xs py-1 items-center hover:bg-white/3 rounded transition-colors"
              >
                <span className="col-span-5 text-blue-200/70 truncate" title={proc.name}>
                  {proc.name}
                </span>
                <span
                  className="col-span-3 text-right font-mono"
                  style={{ color: getStatusColor(proc.cpu_percent) }}
                >
                  {formatPercent(proc.cpu_percent)}
                </span>
                <span
                  className="col-span-3 text-right font-mono"
                  style={{ color: getStatusColor(proc.memory_percent) }}
                >
                  {formatPercent(proc.memory_percent)}
                </span>
                <div className="col-span-1 flex justify-end">
                  {confirmKill === proc.pid ? (
                    <button
                      onClick={() => killMutation.mutate(proc.pid)}
                      className="text-red-400 text-xs"
                    >
                      <X size={10} />
                    </button>
                  ) : (
                    <button
                      onClick={() => setConfirmKill(proc.pid)}
                      className="text-blue-400/20 hover:text-red-400 transition-colors"
                    >
                      <X size={10} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  )
}
