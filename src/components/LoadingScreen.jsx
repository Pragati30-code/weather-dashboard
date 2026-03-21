import { Cloud } from 'lucide-react'

export default function LoadingScreen({ message = 'Fetching weather data...' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 animate-fade-in">
      <div className="relative">
        <div className="w-16 h-16 rounded-2xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center">
          <Cloud className="w-8 h-8 text-accent-cyan animate-pulse-slow" />
        </div>
        <div className="absolute inset-0 rounded-2xl border border-accent-cyan/30 animate-ping opacity-20" />
      </div>
      <p className="text-white/40 font-mono text-sm">{message}</p>
    </div>
  )
}