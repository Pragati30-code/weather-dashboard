import { useRef } from 'react'
import { Line, Bar } from 'react-chartjs-2'
import { RotateCcw } from 'lucide-react'
import '../utils/chartSetup.js'

export default function HourlyChart({ title, chartType = 'line', data, options, height = 220 }) {
  const chartRef = useRef(null)
  const ChartComponent = chartType === 'bar' ? Bar : Line

  const handleResetZoom = () => {
    if (chartRef.current) {
      chartRef.current.resetZoom()
    }
  }

  return (
    <div className="glass-card p-4 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-semibold text-sm text-white/80">{title}</h3>
        <button
          onClick={handleResetZoom}
          className="flex items-center gap-1 text-xs text-white/30 hover:text-accent-cyan transition-colors px-2 py-1 rounded-md hover:bg-white/5"
          title="Reset zoom"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>
      <div className="chart-scroll-container">
        <div style={{ minWidth: '600px', height: `${height}px` }}>
          <ChartComponent ref={chartRef} data={data} options={options} />
        </div>
      </div>
      <p className="text-xs text-white/20 mt-2 font-mono">
        Scroll to pan · Pinch or scroll wheel to zoom
      </p>
    </div>
  )
}