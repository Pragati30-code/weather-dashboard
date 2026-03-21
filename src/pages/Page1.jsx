import { useState, useEffect, useCallback } from 'react'
import { format, isToday } from 'date-fns'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { Thermometer, Droplets, Wind, Eye, CalendarDays } from 'lucide-react'

import { useGeolocation } from '../hooks/useGeolocation.js'
import { fetchDayWeather, fetchAirQuality } from '../api/weather.js'
import { toIST, getWeatherIcon, getWeatherDescription, formatHours, getCurrentHourIndex } from '../utils/formatters.js'
import '../utils/chartSetup.js'
import { commonChartOptions, CHART_COLORS, makeGradient } from '../utils/chartSetup.js'

import StatCard from '../components/StatCard.jsx'
import HourlyChart from '../components/HourlyChart.jsx'
import AQIGauge from '../components/AQIGauge.jsx'
import LoadingScreen from '../components/LoadingScreen.jsx'
import ErrorBanner from '../components/ErrorBanner.jsx'

export default function Page1() {
  const { location, loading: gpsLoading } = useGeolocation()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [weather, setWeather] = useState(null)
  const [aq, setAQ] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [tempUnit, setTempUnit] = useState('C') // 'C' or 'F'

  const toTemp = useCallback((c) => {
    if (c == null) return null
    if (tempUnit === 'F') return Math.round((c * 9) / 5 + 32)
    return Math.round(c * 10) / 10
  }, [tempUnit])

  const tempSuffix = tempUnit === 'C' ? '°C' : '°F'

  useEffect(() => {
    if (!location) return
    loadData()
  }, [location, selectedDate])

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const [wData, aqData] = await Promise.all([
        fetchDayWeather(location.lat, location.lon, selectedDate),
        fetchAirQuality(location.lat, location.lon, selectedDate),
      ])
      setWeather(wData)
      setAQ(aqData)
    } catch (e) {
      setError('Failed to load weather data. Please try again.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (gpsLoading) return <LoadingScreen message="Getting your location..." />
  if (loading) return <LoadingScreen message="Loading weather data..." />

  const daily = weather?.daily
  const hourly = weather?.hourly
  const current = weather?.current_weather
  const aqHourly = aq?.hourly

  // Get current hour index (or noon for past dates)
  const nowHourIdx = isToday(selectedDate)
    ? getCurrentHourIndex(hourly?.time ?? [])
    : 12

  const currentTemp = isToday(selectedDate) && current
    ? toTemp(current.temperature)
    : toTemp(daily?.temperature_2m_max?.[0])

  const weatherCode = current?.weathercode ?? 0
  const hourLabels = formatHours(hourly?.time ?? [])

  // AQ current hour values
  const aqIdx = isToday(selectedDate) ? getCurrentHourIndex(aqHourly?.time ?? []) : 12
  const currentAQI = aqHourly?.european_aqi?.[aqIdx]
  const currentPM10 = aqHourly?.pm10?.[aqIdx]
  const currentPM25 = aqHourly?.pm2_5?.[aqIdx]
  const currentCO = aqHourly?.carbon_monoxide?.[aqIdx]
  const currentNO2 = aqHourly?.nitrogen_dioxide?.[aqIdx]
  const currentSO2 = aqHourly?.sulphur_dioxide?.[aqIdx]

  // Hourly chart builders
  function makeTemperatureChart(ctx) {
    const gradient = ctx ? makeGradient(ctx, 'rgba(56,232,255,0.3)', 'rgba(56,232,255,0.02)') : CHART_COLORS.cyan
    return {
      labels: hourLabels,
      datasets: [{
        label: `Temperature (${tempSuffix})`,
        data: (hourly?.temperature_2m ?? []).map(toTemp),
        borderColor: CHART_COLORS.cyan,
        backgroundColor: gradient,
        fill: true,
        tension: 0.4,
        pointRadius: 2,
        pointHoverRadius: 5,
      }],
    }
  }

  const humidityChartData = {
    labels: hourLabels,
    datasets: [{
      label: 'Relative Humidity (%)',
      data: hourly?.relativehumidity_2m ?? [],
      borderColor: CHART_COLORS.blue,
      backgroundColor: 'rgba(96,165,250,0.15)',
      fill: true,
      tension: 0.4,
      pointRadius: 2,
    }],
  }

  const precipChartData = {
    labels: hourLabels,
    datasets: [{
      label: 'Precipitation (mm)',
      data: hourly?.precipitation ?? [],
      backgroundColor: CHART_COLORS.teal + 'cc',
      borderColor: CHART_COLORS.teal,
      borderWidth: 1,
      borderRadius: 3,
    }],
  }

  const visibilityChartData = {
    labels: hourLabels,
    datasets: [{
      label: 'Visibility (m)',
      data: (hourly?.visibility ?? []).map(v => v ? Math.round(v / 1000 * 10) / 10 : null),
      borderColor: CHART_COLORS.purple,
      backgroundColor: 'rgba(192,132,252,0.12)',
      fill: true,
      tension: 0.4,
      pointRadius: 2,
    }],
  }

  const windspeedChartData = {
    labels: hourLabels,
    datasets: [{
      label: 'Wind Speed 10m (km/h)',
      data: hourly?.windspeed_10m ?? [],
      borderColor: CHART_COLORS.amber,
      backgroundColor: 'rgba(255,179,71,0.15)',
      fill: true,
      tension: 0.4,
      pointRadius: 2,
    }],
  }

  const pmChartData = {
    labels: formatHours(aqHourly?.time ?? []),
    datasets: [
      {
        label: 'PM10 (μg/m³)',
        data: aqHourly?.pm10 ?? [],
        borderColor: CHART_COLORS.rose,
        backgroundColor: 'rgba(255,107,107,0.12)',
        fill: true,
        tension: 0.4,
        pointRadius: 2,
      },
      {
        label: 'PM2.5 (μg/m³)',
        data: aqHourly?.pm2_5 ?? [],
        borderColor: CHART_COLORS.yellow,
        backgroundColor: 'rgba(251,191,36,0.10)',
        fill: true,
        tension: 0.4,
        pointRadius: 2,
      },
    ],
  }

  const baseOpts = commonChartOptions()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {error && <ErrorBanner message={error} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
            {isToday(selectedDate) ? 'Today' : format(selectedDate, 'MMMM d, yyyy')}
          </h1>
          <p className="text-white/40 font-mono text-sm mt-0.5">
            {getWeatherDescription(weatherCode)} {getWeatherIcon(weatherCode)}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Temp unit toggle */}
          <div className="flex items-center bg-white/5 border border-white/10 rounded-lg p-0.5">
            {['C', 'F'].map(u => (
              <button
                key={u}
                onClick={() => setTempUnit(u)}
                className={`px-3 py-1.5 rounded-md text-sm font-display font-semibold transition-all ${
                  tempUnit === u
                    ? 'bg-accent-cyan text-sky-950'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                °{u}
              </button>
            ))}
          </div>

          {/* Date picker */}
          <div className="relative">
            <DatePicker
              selected={selectedDate}
              onChange={(date) => setSelectedDate(date)}
              maxDate={new Date()}
              customInput={
                <button className="flex items-center gap-2 glass-card-hover px-3 py-2 text-sm font-display font-medium text-white/70 hover:text-white">
                  <CalendarDays className="w-4 h-4 text-accent-cyan" />
                  {format(selectedDate, 'MMM d, yyyy')}
                </button>
              }
            />
          </div>
        </div>
      </div>

      {/* Hero temperature card */}
      {daily && (
        <div className="glass-card p-6 bg-gradient-to-br from-accent-cyan/10 to-transparent border-accent-cyan/20 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="text-7xl">{getWeatherIcon(weatherCode)}</div>
            <div className="flex-1">
              <div className="flex items-baseline gap-2">
                <span className="font-display font-extrabold text-6xl text-accent-cyan">
                  {currentTemp}
                </span>
                <span className="font-display text-2xl text-white/50">{tempSuffix}</span>
              </div>
              <div className="flex gap-4 mt-2 text-sm font-mono text-white/50">
                <span>↑ {toTemp(daily.temperature_2m_max?.[0])}{tempSuffix}</span>
                <span>↓ {toTemp(daily.temperature_2m_min?.[0])}{tempSuffix}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-2 text-sm text-white/60 font-mono">
              <div>🌅 {toIST(daily.sunrise?.[0])}</div>
              <div>🌇 {toIST(daily.sunset?.[0])}</div>
              <div>💨 {daily.windspeed_10m_max?.[0]} km/h</div>
              <div>☔ {daily.precipitation_probability_max?.[0]}%</div>
            </div>
          </div>
        </div>
      )}

      {/* Weather stats grid */}
      {daily && (
        <div>
          <h2 className="section-label mb-3">Atmospheric Conditions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <StatCard icon="🌧️" label="Precipitation" value={daily.precipitation_sum?.[0]} unit="mm" color="blue" />
            <StatCard icon="💧" label="Humidity" value={hourly?.relativehumidity_2m?.[nowHourIdx]} unit="%" color="blue" />
            <StatCard icon="☀️" label="UV Index" value={daily.uv_index_max?.[0]} color="amber" />
            <StatCard icon="💨" label="Max Wind" value={daily.windspeed_10m_max?.[0]} unit="km/h" color="cyan" />
            <StatCard icon="🌅" label="Sunrise" value={toIST(daily.sunrise?.[0])} color="amber" />
            <StatCard icon="🌇" label="Sunset" value={toIST(daily.sunset?.[0])} color="rose" />
            <StatCard icon="☔" label="Precip. Prob." value={daily.precipitation_probability_max?.[0]} unit="%" color="blue" />
            <StatCard icon={getWeatherIcon(weatherCode)} label="Condition" value={getWeatherDescription(weatherCode)} color="cyan" />
          </div>
        </div>
      )}

      {/* Air quality */}
      {aqHourly && (
        <div>
          <h2 className="section-label mb-3">Air Quality</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <AQIGauge aqi={currentAQI} />
            <StatCard icon="🔴" label="PM10" value={currentPM10 != null ? Math.round(currentPM10 * 10) / 10 : null} unit="μg/m³" color="rose" />
            <StatCard icon="🟡" label="PM2.5" value={currentPM25 != null ? Math.round(currentPM25 * 10) / 10 : null} unit="μg/m³" color="amber" />
            <StatCard icon="💨" label="Carbon Monoxide" value={currentCO != null ? Math.round(currentCO) : null} unit="μg/m³" color="purple" />
            <StatCard icon="🟤" label="Nitrogen Dioxide" value={currentNO2 != null ? Math.round(currentNO2 * 10) / 10 : null} unit="μg/m³" color="amber" />
            <StatCard icon="🟠" label="Sulphur Dioxide" value={currentSO2 != null ? Math.round(currentSO2 * 10) / 10 : null} unit="μg/m³" color="rose" />
            <StatCard icon="🌿" label="CO₂ (approx)" value="~415" unit="ppm" sub="Global avg — not in API" color="green" />
          </div>
        </div>
      )}

      {/* Hourly charts */}
      {hourly && (
        <div>
          <h2 className="section-label mb-3">Hourly Breakdown</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <HourlyChart
              title={`Temperature (${tempSuffix})`}
              chartType="line"
              data={makeTemperatureChart(null)}
              options={baseOpts}
            />
            <HourlyChart
              title="Relative Humidity (%)"
              chartType="line"
              data={humidityChartData}
              options={baseOpts}
            />
            <HourlyChart
              title="Precipitation (mm)"
              chartType="bar"
              data={precipChartData}
              options={baseOpts}
            />
            <HourlyChart
              title="Visibility (km)"
              chartType="line"
              data={visibilityChartData}
              options={{
                ...baseOpts,
                scales: {
                  ...baseOpts.scales,
                  y: { ...baseOpts.scales.y, title: { display: true, text: 'km', color: 'rgba(255,255,255,0.3)', font: { size: 10 } } },
                },
              }}
            />
            <HourlyChart
              title="Wind Speed 10m (km/h)"
              chartType="line"
              data={windspeedChartData}
              options={baseOpts}
            />
            {aqHourly && (
              <HourlyChart
                title="PM10 & PM2.5 (μg/m³)"
                chartType="line"
                data={pmChartData}
                options={baseOpts}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}