import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import zoomPlugin from 'chartjs-plugin-zoom'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  zoomPlugin
)

export const CHART_COLORS = {
  cyan: '#38e8ff',
  amber: '#ffb347',
  rose: '#ff6b6b',
  green: '#4ade80',
  purple: '#c084fc',
  blue: '#60a5fa',
  yellow: '#fbbf24',
  teal: '#2dd4bf',
}

export const commonChartOptions = (extraOptions = {}) => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 300 },
  plugins: {
    legend: {
      labels: {
        color: 'rgba(255,255,255,0.7)',
        font: { family: 'DM Sans', size: 11 },
        boxWidth: 10,
        padding: 12,
      },
    },
    tooltip: {
      backgroundColor: 'rgba(10, 22, 40, 0.95)',
      borderColor: 'rgba(56, 232, 255, 0.3)',
      borderWidth: 1,
      titleColor: '#38e8ff',
      bodyColor: 'rgba(255,255,255,0.8)',
      padding: 10,
      cornerRadius: 8,
      titleFont: { family: 'Syne', size: 12 },
      bodyFont: { family: 'DM Sans', size: 11 },
    },
    zoom: {
      pan: { enabled: true, mode: 'x' },
      zoom: {
        wheel: { enabled: true },
        pinch: { enabled: true },
        mode: 'x',
      },
    },
    ...extraOptions.plugins,
  },
  scales: {
    x: {
      grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
      ticks: {
        color: 'rgba(255,255,255,0.5)',
        font: { family: 'DM Mono', size: 10 },
        maxRotation: 0,
      },
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
      ticks: {
        color: 'rgba(255,255,255,0.5)',
        font: { family: 'DM Mono', size: 10 },
      },
    },
    ...extraOptions.scales,
  },
  ...extraOptions,
})

export function makeGradient(ctx, colorTop, colorBottom) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 300)
  gradient.addColorStop(0, colorTop)
  gradient.addColorStop(1, colorBottom)
  return gradient
}