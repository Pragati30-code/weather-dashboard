export default function StatCard({ icon, label, value, unit, sub, color = 'cyan', size = 'normal' }) {
  const colorMap = {
    cyan: 'text-accent-cyan',
    amber: 'text-accent-amber',
    rose: 'text-accent-rose',
    green: 'text-accent-green',
    purple: 'text-purple-400',
    blue: 'text-blue-400',
  }

  const bgMap = {
    cyan: 'bg-accent-cyan/10 border-accent-cyan/20',
    amber: 'bg-accent-amber/10 border-accent-amber/20',
    rose: 'bg-accent-rose/10 border-accent-rose/20',
    green: 'bg-accent-green/10 border-accent-green/20',
    purple: 'bg-purple-400/10 border-purple-400/20',
    blue: 'bg-blue-400/10 border-blue-400/20',
  }

  return (
    <div className={`glass-card-hover p-4 animate-slide-up ${bgMap[color]}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="section-label mb-2 truncate">{label}</p>
          <div className="flex items-baseline gap-1">
            <span className={`stat-value ${size === 'large' ? 'text-3xl' : 'text-xl'} ${colorMap[color]}`}>
              {value ?? '--'}
            </span>
            {unit && (
              <span className="text-xs text-white/40 font-mono">{unit}</span>
            )}
          </div>
          {sub && <p className="text-xs text-white/40 mt-1 truncate">{sub}</p>}
        </div>
        {icon && (
          <span className="text-2xl flex-shrink-0">{icon}</span>
        )}
      </div>
    </div>
  )
}