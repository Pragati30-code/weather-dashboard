import { format } from 'date-fns'

const BASE_URL = 'https://api.open-meteo.com/v1'
const AQ_URL = 'https://air-quality-api.open-meteo.com/v1'

// Fetch daily + hourly weather for a single date
export async function fetchDayWeather(lat, lon, date) {
  const dateStr = format(date, 'yyyy-MM-dd')

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'precipitation_sum',
      'windspeed_10m_max',
      'precipitation_probability_max',
      'uv_index_max',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relativehumidity_2m',
      'precipitation',
      'visibility',
      'windspeed_10m',
      'weathercode',
    ].join(','),
    current_weather: true,
    start_date: dateStr,
    end_date: dateStr,
    timezone: 'auto',
    temperature_unit: 'celsius',
    windspeed_unit: 'kmh',
    precipitation_unit: 'mm',
  })

  const res = await fetch(`${BASE_URL}/forecast?${params}`)
  if (!res.ok) throw new Error('Weather API error')
  return res.json()
}

// Fetch current relative humidity from hourly (no direct current endpoint)
export async function fetchCurrentHumidity(lat, lon) {
  const today = format(new Date(), 'yyyy-MM-dd')
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: 'relativehumidity_2m',
    start_date: today,
    end_date: today,
    timezone: 'auto',
  })
  const res = await fetch(`${BASE_URL}/forecast?${params}`)
  if (!res.ok) throw new Error('Humidity fetch error')
  const data = await res.json()
  const hour = new Date().getHours()
  return data.hourly.relativehumidity_2m[hour] ?? null
}

// Fetch air quality for a single date
export async function fetchAirQuality(lat, lon, date) {
  const dateStr = format(date, 'yyyy-MM-dd')

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: [
      'pm10',
      'pm2_5',
      'carbon_monoxide',
      'nitrogen_dioxide',
      'sulphur_dioxide',
      'european_aqi',
    ].join(','),
    start_date: dateStr,
    end_date: dateStr,
    timezone: 'auto',
  })

  const res = await fetch(`${AQ_URL}/air-quality?${params}`)
  if (!res.ok) throw new Error('Air quality API error')
  return res.json()
}

// Fetch historical range data (Page 2) - max 2 years
export async function fetchHistoricalWeather(lat, lon, startDate, endDate) {
  const startStr = format(startDate, 'yyyy-MM-dd')
  const endStr = format(endDate, 'yyyy-MM-dd')

  // Decide: use forecast or archive API based on dates
  const today = new Date()
  const useArchive = startDate < new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000)

  const endpoint = useArchive
    ? 'https://archive-api.open-meteo.com/v1/archive'
    : `${BASE_URL}/forecast`

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'temperature_2m_mean',
      'sunrise',
      'sunset',
      'precipitation_sum',
      'windspeed_10m_max',
      'winddirection_10m_dominant',
    ].join(','),
    start_date: startStr,
    end_date: endStr,
    timezone: 'auto',
    temperature_unit: 'celsius',
    windspeed_unit: 'kmh',
    precipitation_unit: 'mm',
  })

  const res = await fetch(`${endpoint}?${params}`)
  if (!res.ok) throw new Error('Historical weather API error')
  return res.json()
}

// Fetch historical air quality range
export async function fetchHistoricalAirQuality(lat, lon, startDate, endDate) {
  const startStr = format(startDate, 'yyyy-MM-dd')
  const endStr = format(endDate, 'yyyy-MM-dd')

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: ['pm10', 'pm2_5'].join(','),
    start_date: startStr,
    end_date: endStr,
    timezone: 'auto',
  })

  const res = await fetch(`${AQ_URL}/air-quality?${params}`)
  if (!res.ok) throw new Error('Historical AQ API error')
  return res.json()
}

// Compute daily AQ averages from hourly data
export function computeDailyAQAverages(aqData) {
  const { time, pm10, pm2_5 } = aqData.hourly
  const dailyMap = {}

  time.forEach((t, i) => {
    const day = t.split('T')[0]
    if (!dailyMap[day]) dailyMap[day] = { pm10: [], pm2_5: [] }
    if (pm10[i] != null) dailyMap[day].pm10.push(pm10[i])
    if (pm2_5[i] != null) dailyMap[day].pm2_5.push(pm2_5[i])
  })

  const dates = Object.keys(dailyMap).sort()
  return {
    dates,
    pm10: dates.map(d => avg(dailyMap[d].pm10)),
    pm2_5: dates.map(d => avg(dailyMap[d].pm2_5)),
  }
}

function avg(arr) {
  if (!arr.length) return null
  return Math.round(arr.reduce((a, b) => a + b, 0) / arr.length * 10) / 10
}