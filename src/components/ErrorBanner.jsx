import { AlertTriangle } from 'lucide-react'

export default function ErrorBanner({ message }) {
  return (
    <div className="flex items-center gap-3 glass-card border-accent-rose/30 bg-accent-rose/5 p-4 rounded-xl animate-fade-in">
      <AlertTriangle className="w-5 h-5 text-accent-rose flex-shrink-0" />
      <p className="text-sm text-white/70">{message}</p>
    </div>
  )
}