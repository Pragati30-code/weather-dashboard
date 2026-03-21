# 🌤️ Nimbus — Weather Dashboard

A responsive weather dashboard built with **React + Vite**, integrating the **Open-Meteo API** for real-time and historical weather data.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/weather-dashboard.git
cd weather-dashboard

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + Vite |
| Styling | Tailwind CSS |
| Charts | Chart.js + react-chartjs-2 |
| Zoom/Pan | chartjs-plugin-zoom + hammerjs |
| Routing | React Router v6 |
| Date Picker | react-datepicker |
| Date Utils | date-fns |
| Icons | lucide-react |
| Weather API | Open-Meteo (free, no API key) |
| Air Quality | Open-Meteo Air Quality API |

---

## 📁 Project Structure

```
src/
├── api/
│   └── weather.js          # All Open-Meteo API calls
├── components/
│   ├── AQIGauge.jsx         # SVG air quality ring gauge
│   ├── ErrorBanner.jsx      # Error display
│   ├── HourlyChart.jsx      # Scrollable/zoomable chart wrapper
│   ├── LoadingScreen.jsx    # Animated loading state
│   └── StatCard.jsx         # Individual metric card
├── hooks/
│   └── useGeolocation.js   # Browser GPS hook with fallback
├── pages/
│   ├── Page1.jsx            # Daily weather + hourly charts
│   └── Page2.jsx            # Historical date-range charts
├── utils/
│   ├── chartSetup.js        # Chart.js registration + defaults
│   └── formatters.js        # Time, temp, wind formatters
├── App.jsx                  # Router + Navbar
├── index.css                # Tailwind + custom styles
└── main.jsx                 # Entry point
```

---

## ✨ Features

### Page 1 — Daily Weather
- 📍 Auto-detects location via browser GPS (fallback: Delhi)
- 📅 Calendar date picker for any past date
- 🌡️ Temperature (Min / Max / Current) with °C / °F toggle
- 🌅 Sunrise & Sunset times
- 💨 Max wind speed, UV Index, Precipitation, Humidity
- 🌫️ Air Quality: AQI gauge, PM10, PM2.5, CO, NO₂, SO₂
- 📊 **6 Hourly Charts** (scrollable + zoom):
  - Temperature (line)
  - Relative Humidity (line)
  - Precipitation (bar)
  - Visibility (line)
  - Wind Speed 10m (line)
  - PM10 & PM2.5 combined (line)

### Page 2 — Historical Trends (up to 2 years)
- 📆 Range date picker (max 2 years enforced)
- 📈 **5 Historical Charts** (scrollable + zoom):
  - Temperature Max / Mean / Min (line)
  - Sunrise & Sunset in IST (line)
  - Precipitation sum (bar)
  - Max Wind Speed (line)
  - PM10 & PM2.5 daily averages (line)
- 🧭 Dominant wind direction table

### Chart Features (all charts)
- ↔️ Horizontal scrolling for dense datasets
- 🔍 Zoom in/out via mouse wheel or pinch gesture
- 🔄 Reset zoom button
- 📱 Mobile responsive

---

## 🌐 API Usage

No API key required. Uses:
- `https://api.open-meteo.com/v1/forecast` — current & forecast
- `https://archive-api.open-meteo.com/v1/archive` — historical weather
- `https://air-quality-api.open-meteo.com/v1/air-quality` — air quality

> **Note:** CO₂ is not available in the Open-Meteo API. A global average placeholder (~415 ppm) is shown as a static value.

---

## 📱 Mobile Support

All layouts use responsive Tailwind grid classes. Charts have a `minWidth` set for readability and are wrapped in a horizontally scrollable container — fully functional on mobile.

---

## ⚡ Performance

- All API calls for Page 1 are made in **parallel** using `Promise.all`
- Chart animations are set to 300ms
- GPS timeout is 8 seconds with an instant Delhi fallback
- No heavy dependencies — bundle is kept lean

---

## 🚢 Deployment

You can deploy the `dist/` folder to:
- **Vercel**: `vercel --prod`
- **Netlify**: drag & drop `dist/`
- **GitHub Pages**: use `vite-plugin-gh-pages`

---

## 📝 Notes

- The browser will ask for location permission on first load
- If GPS is denied, Delhi (28.6139°N, 77.2090°E) is used as fallback
- Historical data before ~5 days ago uses the Archive API automatically