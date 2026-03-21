import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { Cloud, BarChart2 } from 'lucide-react'
import Page1 from './pages/Page1.jsx'
import Page2 from './pages/Page2.jsx'

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 glass-card rounded-none border-x-0 border-t-0 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent-cyan/20 flex items-center justify-center">
            <Cloud className="w-4 h-4 text-accent-cyan" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight">Nimbus</span>
        </div>

        {/* Nav links */}
        <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-display font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-accent-cyan text-sky-950'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Cloud className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Daily</span>
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-display font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-accent-cyan text-sky-950'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">History</span>
          </NavLink>
        </div>
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Page1 />} />
            <Route path="/history" element={<Page2 />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}