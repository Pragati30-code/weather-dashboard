import { getAQILabel } from '../utils/formatters.js'

export default function AQIGauge({ aqi }) {
  const { label, color } = getAQILabel(aqi ?? 0)
  const pct = Math.min((aqi ?? 0) / 120, 1)

  return (
    <div className="glass-card p-4 animate-slide-up bg-white/5 border-white/10">
      <p className="section-label mb-3">Air Quality Index</p>
      <div className="flex items-center gap-4">
        {/* Circle */}
        <div className="relative w-16 h-16 flex-shrink-0">
          <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
            <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
            <circle
              cx="32" cy="32" r="26"
              fill="none"
              stroke={color}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 26}`}
              strokeDashoffset={`${2 * Math.PI * 26 * (1 - pct)}`}
              style={{ transition: 'stroke-dashoffset 0.8s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-display font-bold text-sm" style={{ color }}>{aqi ?? '--'}</span>
          </div>
        </div>
        {/* Label */}
        <div>
          <p className="font-display font-semibold text-base" style={{ color }}>{label}</p>
          <p className="text-xs text-white/40 mt-1 font-mono">EU AQI scale</p>
        </div>
      </div>
    </div>
  )
}