import { useState, useRef } from 'react'
import { format, subYears, differenceInDays, parseISO } from 'date-fns'
import { Line, Bar } from 'react-chartjs-2'
import { RotateCcw, CalendarRange, TrendingUp, ArrowRight } from 'lucide-react'

import { useGeolocation } from '../hooks/useGeolocation.js'
import {
  fetchHistoricalWeather,
  fetchHistoricalAirQuality,
  computeDailyAQAverages,
} from '../api/weather.js'
import { getWindDirection } from '../utils/formatters.js'
import { commonChartOptions, CHART_COLORS } from '../utils/chartSetup.js'
import '../utils/chartSetup.js'

import LoadingScreen from '../components/LoadingScreen.jsx'
import ErrorBanner from '../components/ErrorBanner.jsx'

const MAX_DAYS = 365 * 2

// ─── Native date input — no library, no CSS conflicts ──────────────────────
function NativeDateInput({ label, value, onChange, min, max }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-white/40 font-mono">{label}</span>
      <input
        type="date"
        value={value}
        onChange={e => onChange(e.target.value)}
        min={min}
        max={max}
        style={{
          background: 'rgba(255,255,255,0.07)',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '10px',
          color: value ? '#38e8ff' : 'rgba(255,255,255,0.35)',
          padding: '8px 12px',
          fontSize: '13px',
          fontFamily: 'DM Mono, monospace',
          outline: 'none',
          cursor: 'pointer',
          colorScheme: 'dark',
          minWidth: '148px',
        }}
      />
    </div>
  )
}

// ─── Chart wrapper ─────────────────────────────────────────────────────────
function HistoricalChart({ title, chartType = 'line', data, options, height = 240 }) {
  const chartRef = useRef(null)
  const ChartComp = chartType === 'bar' ? Bar : Line

  return (
    <div className="glass-card p-4 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-semibold text-sm text-white/80">{title}</h3>
        <button
          onClick={() => chartRef.current?.resetZoom()}
          className="flex items-center gap-1 text-xs text-white/30 hover:text-accent-cyan transition-colors px-2 py-1 rounded-md hover:bg-white/5"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>
      <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div style={{ minWidth: `${Math.max(700, (data?.labels?.length ?? 0) * 4)}px`, height: `${height}px` }}>
          <ChartComp ref={chartRef} data={data} options={options} />
        </div>
      </div>
      <p className="text-xs text-white/20 mt-2 font-mono">Scroll · Pinch/wheel to zoom</p>
    </div>
  )
}

// ─── Page ──────────────────────────────────────────────────────────────────
export default function Page2() {
  const { location, loading: gpsLoading } = useGeolocation()

  // Store dates as 'yyyy-MM-dd' strings — native input format
  const [startStr, setStartStr] = useState('')
  const [endStr,   setEndStr]   = useState('')

  const [weatherData, setWeatherData] = useState(null)
  const [aqData,      setAQData]      = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState(null)
  const [fetched,     setFetched]     = useState(false)

  const todayStr    = format(new Date(), 'yyyy-MM-dd')
  const minStartStr = format(subYears(new Date(), 2), 'yyyy-MM-dd')

  function handleStartChange(val) {
    setStartStr(val)
    setFetched(false)
    // Reset end if it's now before start or out of range
    if (endStr && val && endStr <= val) setEndStr('')
  }

  function handleEndChange(val) {
    setEndStr(val)
    setFetched(false)
  }

  // Validation feedback
  const daysDiff = startStr && endStr
    ? differenceInDays(parseISO(endStr), parseISO(startStr))
    : null

  const rangeValid = daysDiff !== null && daysDiff >= 1 && daysDiff <= MAX_DAYS

  async function handleFetch() {
    if (!rangeValid || !location) return
    setLoading(true)
    setError(null)
    try {
      const start = parseISO(startStr)
      const end   = parseISO(endStr)
      const [wData, aqRaw] = await Promise.all([
        fetchHistoricalWeather(location.lat, location.lon, start, end),
        fetchHistoricalAirQuality(location.lat, location.lon, start, end),
      ])
      setWeatherData(wData)
      setAQData(computeDailyAQAverages(aqRaw))
      setFetched(true)
    } catch (e) {
      setError('Failed to load historical data. Please try again.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (gpsLoading) return <LoadingScreen message="Getting your location..." />
  if (loading)    return <LoadingScreen message="Loading historical data..." />

  // ── Chart setup ──────────────────────────────────────────────────────────
  const daily  = weatherData?.daily
  const labels = daily?.time ?? []

  const tickEvery = labels.length > 365 ? 30 : labels.length > 90 ? 14 : labels.length > 30 ? 7 : 1
  const sparseL   = labels.map((d, i) => (i % tickEvery === 0 ? d : ''))

  const baseOpts = {
    ...commonChartOptions(),
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: {
          color: 'rgba(255,255,255,0.4)',
          font: { family: 'DM Mono', size: 9 },
          maxRotation: 45,
          autoSkip: false,
        },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: 'rgba(255,255,255,0.4)', font: { family: 'DM Mono', size: 10 } },
      },
    },
  }

  const tempChartData = {
    labels: sparseL,
    datasets: [
      { label: 'Max (°C)',  data: daily?.temperature_2m_max  ?? [], borderColor: CHART_COLORS.rose,   backgroundColor: 'rgba(255,107,107,0.08)', tension: 0.3, pointRadius: 0, fill: false },
      { label: 'Mean (°C)', data: daily?.temperature_2m_mean ?? [], borderColor: CHART_COLORS.cyan,   backgroundColor: 'rgba(56,232,255,0.08)',  tension: 0.3, pointRadius: 0, fill: false },
      { label: 'Min (°C)',  data: daily?.temperature_2m_min  ?? [], borderColor: CHART_COLORS.blue,   backgroundColor: 'rgba(96,165,250,0.08)',  tension: 0.3, pointRadius: 0, fill: false },
    ],
  }

  function timeToDecimalHour(iso) {
    if (!iso) return null
    const t = iso.includes('T') ? iso.split('T')[1] : iso
    const [h, m] = t.split(':').map(Number)
    return h + m / 60
  }

  const sunChartData = {
    labels: sparseL,
    datasets: [
      { label: 'Sunrise', data: (daily?.sunrise ?? []).map(timeToDecimalHour), borderColor: CHART_COLORS.amber, tension: 0.4, pointRadius: 0, fill: false },
      { label: 'Sunset',  data: (daily?.sunset  ?? []).map(timeToDecimalHour), borderColor: CHART_COLORS.rose,  tension: 0.4, pointRadius: 0, fill: '+1', backgroundColor: 'rgba(255,107,107,0.06)' },
    ],
  }

  const sunOpts = {
    ...baseOpts,
    scales: {
      ...baseOpts.scales,
      y: {
        ...baseOpts.scales.y,
        ticks: {
          ...baseOpts.scales.y.ticks,
          callback: (v) => {
            const h = Math.floor(v), m = Math.round((v - h) * 60)
            return `${h % 12 || 12}:${m.toString().padStart(2,'0')}${h < 12 ? 'am':'pm'}`
          },
        },
      },
    },
  }

  const precipChartData = {
    labels: sparseL,
    datasets: [{ label: 'Precipitation (mm)', data: daily?.precipitation_sum ?? [], backgroundColor: 'rgba(45,212,191,0.6)', borderColor: CHART_COLORS.teal, borderWidth: 1, borderRadius: 2 }],
  }

  const windChartData = {
    labels: sparseL,
    datasets: [{ label: 'Max Wind (km/h)', data: daily?.windspeed_10m_max ?? [], borderColor: CHART_COLORS.amber, backgroundColor: 'rgba(255,179,71,0.08)', tension: 0.3, pointRadius: 0, fill: true }],
  }

  const pmLabels = (aqData?.dates ?? []).map((d, i) => (i % tickEvery === 0 ? d : ''))
  const pmChartData = {
    labels: pmLabels,
    datasets: [
      { label: 'PM10 (μg/m³)',  data: aqData?.pm10  ?? [], borderColor: CHART_COLORS.rose,   backgroundColor: 'rgba(255,107,107,0.08)', tension: 0.3, pointRadius: 0, fill: false },
      { label: 'PM2.5 (μg/m³)', data: aqData?.pm2_5 ?? [], borderColor: CHART_COLORS.yellow, backgroundColor: 'rgba(251,191,36,0.08)',  tension: 0.3, pointRadius: 0, fill: false },
    ],
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">

      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white flex items-center gap-3">
          <TrendingUp className="w-7 h-7 text-accent-cyan" />
          Historical Trends
        </h1>
        <p className="text-white/40 font-mono text-sm mt-1">Select up to 2 years of data</p>
      </div>

      {error && <ErrorBanner message={error} />}

      {/* ── Date range card ── */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <CalendarRange className="w-4 h-4 text-accent-cyan" />
          <p className="section-label">Date Range</p>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <NativeDateInput
            label="From"
            value={startStr}
            onChange={handleStartChange}
            min={minStartStr}
            max={todayStr}
          />

          <ArrowRight className="w-4 h-4 text-white/20 mb-2 hidden sm:block" />

          <NativeDateInput
            label="To"
            value={endStr}
            onChange={handleEndChange}
            min={startStr || minStartStr}
            max={todayStr}
          />

          <button
            onClick={handleFetch}
            disabled={!rangeValid}
            className="mb-0.5 px-5 py-2 bg-accent-cyan text-sky-950 font-display font-bold text-sm rounded-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white transition-all duration-200"
          >
            Load Data
          </button>
        </div>

        {/* Range feedback */}
        {startStr && endStr && (
          <p className="text-xs font-mono mt-3">
            {daysDiff < 1 ? (
              <span className="text-accent-rose">⚠ End date must be after start date</span>
            ) : daysDiff > MAX_DAYS ? (
              <span className="text-accent-rose">⚠ Range exceeds 2-year maximum ({daysDiff} days)</span>
            ) : (
              <span className="text-white/30">{daysDiff} days selected</span>
            )}
          </p>
        )}
      </div>

      {/* ── Charts ── */}
      {fetched && daily && (
        <div className="space-y-4 animate-fade-in">
          <HistoricalChart title="Temperature — Max, Mean & Min (°C)" chartType="line" data={tempChartData} options={baseOpts} />
          <HistoricalChart title="Sunrise & Sunset (IST)"             chartType="line" data={sunChartData}   options={sunOpts}  />
          <HistoricalChart title="Precipitation Sum (mm)"             chartType="bar"  data={precipChartData} options={baseOpts} />
          <HistoricalChart title="Max Wind Speed (km/h)"             chartType="line" data={windChartData}   options={baseOpts} />
          {aqData && (
            <HistoricalChart title="PM10 & PM2.5 Daily Average (μg/m³)" chartType="line" data={pmChartData} options={baseOpts} />
          )}

          {/* Wind direction table */}
          {daily.winddirection_10m_dominant && (
            <div className="glass-card p-4">
              <h3 className="section-label mb-3">Dominant Wind Direction (sampled)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono text-white/60 min-w-[400px]">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-2 pr-4 text-white/40">Date</th>
                      <th className="text-left py-2 pr-4 text-white/40">Direction</th>
                      <th className="text-left py-2 text-white/40">Max Wind</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daily.time
                      .filter((_, i) => i % Math.max(1, Math.floor(daily.time.length / 20)) === 0)
                      .map((date, idx) => {
                        const origIdx = idx * Math.max(1, Math.floor(daily.time.length / 20))
                        return (
                          <tr key={date} className="border-b border-white/5 hover:bg-white/5">
                            <td className="py-1.5 pr-4">{date}</td>
                            <td className="py-1.5 pr-4 text-accent-cyan">
                              {getWindDirection(daily.winddirection_10m_dominant[origIdx])}
                              <span className="text-white/30 ml-1">({daily.winddirection_10m_dominant[origIdx]}°)</span>
                            </td>
                            <td className="py-1.5">{daily.windspeed_10m_max[origIdx]} km/h</td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!fetched && !loading && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
            <TrendingUp className="w-8 h-8 text-white/20" />
          </div>
          <p className="text-white/40 font-display font-semibold">No data loaded yet</p>
          <p className="text-white/20 font-mono text-xs">Pick a date range above and click Load Data</p>
        </div>
      )}
    </div>
  )
}