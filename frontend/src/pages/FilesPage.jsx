import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Folder, File, ArrowLeft, Upload, Download, Trash2, RefreshCw, Grid, List } from 'lucide-react'
import { filesAPI } from '../services/api'
import { formatBytes } from '../utils/formatters'
import toast from 'react-hot-toast'
import GlowText from '../components/HUD/GlowText'
import CornerBrackets from '../components/HUD/CornerBrackets'

const FILE_ICONS = { '.mp4': '🎬', '.mp3': '🎵', '.jpg': '🖼️', '.png': '🖼️', '.pdf': '📄', '.zip': '📦', '.exe': '⚙️', '.txt': '📝', '.js': '🟨', '.py': '🐍', '.json': '📋' }

function getFileIcon(item) {
  if (item.is_dir) return '📁'
  return FILE_ICONS[item.extension] || '📄'
}

export default function FilesPage() {
  const [currentPath, setCurrentPath] = useState(null)
  const [view, setView] = useState('list')
  const [selected, setSelected] = useState(null)
  const fileInputRef = useRef(null)
  const qc = useQueryClient()

  const { data: browser, isLoading } = useQuery({
    queryKey: ['files', currentPath],
    queryFn: () => filesAPI.browse(currentPath).then((r) => r.data),
    keepPreviousData: true,
  })

  const uploadMutation = useMutation({
    mutationFn: (file) => filesAPI.upload(file, currentPath),
    onSuccess: () => { qc.invalidateQueries(['files', currentPath]); toast.success('File uploaded') },
    onError: () => toast.error('Upload failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: filesAPI.delete,
    onSuccess: () => { qc.invalidateQueries(['files', currentPath]); setSelected(null); toast.success('Deleted') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Delete failed'),
  })

  const handleUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) uploadMutation.mutate(file)
    e.target.value = ''
  }

  const handleDownload = async (item) => {
    try {
      const res = await filesAPI.download(item.path)
      const url = URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = item.name
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('Download failed')
    }
  }

  const pathParts = browser?.path?.split(/[/\\]/).filter(Boolean) || []

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <GlowText color="cyan" className="text-sm font-mono tracking-widest font-semibold">FILE EXPLORER</GlowText>
        <div className="flex gap-2">
          <button onClick={() => setView(view === 'list' ? 'grid' : 'list')} className="p-1.5 text-blue-400/50 hover:text-blue-200 transition-colors">
            {view === 'list' ? <Grid size={14} /> : <List size={14} />}
          </button>
          <button onClick={() => fileInputRef.current?.click()} className="btn-primary flex items-center gap-1 text-xs">
            <Upload size={12} /> Upload
          </button>
          <input ref={fileInputRef} type="file" className="hidden" onChange={handleUpload} />
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-xs text-blue-400/50 mb-3 overflow-x-auto">
        <button onClick={() => setCurrentPath(null)} className="hover:text-blue-200 transition-colors">~</button>
        {pathParts.map((part, i) => (
          <span key={i} className="flex items-center gap-1">
            <span>/</span>
            <span className="text-blue-300/60">{part}</span>
          </span>
        ))}
      </div>

      {/* File list */}
      <div className="flex-1 panel relative overflow-y-auto p-2">
        <CornerBrackets />
        {isLoading ? (
          <div className="flex items-center justify-center h-32"><div className="spinner" /></div>
        ) : (
          <div className={view === 'grid' ? 'grid grid-cols-4 gap-2 p-2' : 'space-y-0.5'}>
            {/* Back button */}
            {browser?.parent && browser.parent !== browser.path && (
              <div
                onClick={() => setCurrentPath(browser.parent)}
                className="flex items-center gap-3 px-3 py-2 rounded text-xs text-blue-400/60 hover:bg-white/5 hover:text-blue-200 cursor-pointer transition-colors"
              >
                <ArrowLeft size={12} /> ..
              </div>
            )}

            <AnimatePresence>
              {browser?.items?.map((item) => (
                <motion.div
                  key={item.path}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => {
                    if (item.is_dir) setCurrentPath(item.path)
                    else setSelected(selected?.path === item.path ? null : item)
                  }}
                  className={`flex items-center gap-3 px-3 py-2 rounded text-xs cursor-pointer transition-all ${
                    selected?.path === item.path ? 'bg-jarvis-primary/10 border border-jarvis-primary/20' : 'hover:bg-white/5'
                  }`}
                >
                  <span className="text-base">{getFileIcon(item)}</span>
                  <span className={`flex-1 truncate ${item.is_dir ? 'text-blue-200/80' : 'text-blue-200/60'}`}>
                    {item.name}
                  </span>
                  {!item.is_dir && (
                    <span className="text-blue-400/30 shrink-0">{formatBytes(item.size)}</span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Action bar for selected file */}
      {selected && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 panel p-3 flex items-center gap-3"
        >
          <span className="text-xs text-blue-300/60 flex-1 truncate">{selected.name}</span>
          <button onClick={() => handleDownload(selected)} className="btn-primary flex items-center gap-1 text-xs">
            <Download size={10} /> Download
          </button>
          <button onClick={() => deleteMutation.mutate(selected.path)} className="btn-danger flex items-center gap-1 text-xs">
            <Trash2 size={10} /> Delete
          </button>
        </motion.div>
      )}
    </div>
  )
}
