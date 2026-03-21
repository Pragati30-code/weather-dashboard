import { useState, useEffect } from 'react'

export function useGeolocation() {
  const [location, setLocation] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      setLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        })
        setLoading(false)
      },
      (err) => {
        console.warn('GPS error, falling back to Delhi:', err.message)
        // Fallback to Delhi
        setLocation({ lat: 28.6139, lon: 77.2090 })
        setLoading(false)
      },
      { timeout: 8000, enableHighAccuracy: false }
    )
  }, [])

  return { location, error, loading }
}