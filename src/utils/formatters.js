import { format, parseISO } from 'date-fns'

// Convert UTC ISO time to IST display
export function toIST(isoString) {
  if (!isoString) return '--'
  try {
    // Open-Meteo returns local time already based on timezone=auto
    const d = new Date(isoString)
    return format(d, 'hh:mm a')
  } catch {
    return isoString
  }
}

export function celsiusToFahrenheit(c) {
  return Math.round((c * 9) / 5 + 32)
}

// Get weather icon based on WMO weather code
export function getWeatherIcon(code) {
  if (code === 0) return '☀️'
  if (code <= 2) return '⛅'
  if (code <= 3) return '☁️'
  if (code <= 49) return '🌫️'
  if (code <= 59) return '🌦️'
  if (code <= 69) return '🌧️'
  if (code <= 79) return '❄️'
  if (code <= 82) return '🌧️'
  if (code <= 84) return '🌨️'
  if (code <= 99) return '⛈️'
  return '🌡️'
}

export function getWeatherDescription(code) {
  if (code === 0) return 'Clear Sky'
  if (code <= 2) return 'Partly Cloudy'
  if (code <= 3) return 'Overcast'
  if (code <= 49) return 'Foggy'
  if (code <= 59) return 'Drizzle'
  if (code <= 69) return 'Rainy'
  if (code <= 79) return 'Snowy'
  if (code <= 82) return 'Rain Showers'
  if (code <= 84) return 'Snow Showers'
  if (code <= 99) return 'Thunderstorm'
  return 'Unknown'
}

export function getAQILabel(aqi) {
  if (aqi <= 20) return { label: 'Good', color: '#4ade80' }
  if (aqi <= 40) return { label: 'Fair', color: '#a3e635' }
  if (aqi <= 60) return { label: 'Moderate', color: '#facc15' }
  if (aqi <= 80) return { label: 'Poor', color: '#fb923c' }
  if (aqi <= 100) return { label: 'Very Poor', color: '#f87171' }
  return { label: 'Hazardous', color: '#c084fc' }
}

export function getWindDirection(deg) {
  if (deg == null) return 'N/A'
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round(deg / 45) % 8]
}

export function formatHours(times) {
  return times.map(t => {
    const h = parseInt(t.split('T')[1]?.split(':')[0] ?? '0')
    return h === 0 ? '12am' : h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`
  })
}

export function getCurrentHourIndex(times) {
  const now = new Date()
  const currentHour = now.getHours()
  return times.findIndex(t => {
    const h = parseInt(t.split('T')[1]?.split(':')[0] ?? '-1')
    return h === currentHour
  })
}