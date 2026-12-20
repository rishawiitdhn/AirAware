import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPinned,
  BellRing,
  Wind,
  RefreshCw,
  Menu,
  X,
  Home,
  AlertTriangle,
  Clock,
  LocateFixed,
} from 'lucide-react';
import { useAirAware, AVAILABLE_CITIES } from '../context/AirAwareContext';
import CitySearchBar from '../components/CitySearchBar';
import { DataTypeBadge } from '../components/AqiBadge';
import { formatTimestamp } from '../utils/aqiUtils';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/compare', label: 'Compare Grounds', icon: MapPinned },
  { to: '/alerts', label: 'Alerts & Thresholds', icon: BellRing },
];

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    selectedCity,
    currentAqi,
    loading,
    gpsLoading,
    useCurrentGpsLocation,
    refreshData,
    lastRefreshed,
    activeTriggeredAlerts,
    isDemoMode,
  } = useAirAware();

  const cityObj = AVAILABLE_CITIES.find((c) => c.id === selectedCity);
  const displayCity = currentAqi?.cityName || cityObj?.name || selectedCity;
  const displayState = currentAqi?.state || cityObj?.state || 'India';

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-slate-200 fixed inset-y-0 left-0 z-30">
        <div className="p-5 border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shadow-sm">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900 block leading-none">
                AirAware
              </span>
              <span className="text-[11px] font-medium text-primary">
                Breathe Better. Play Smarter.
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-teal-50 text-primary border border-teal-100'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                {label}
              </span>
              {to === '/alerts' && activeTriggeredAlerts.length > 0 && (
                <span className="px-2 py-0.5 text-[11px] font-bold bg-red-100 text-red-700 rounded-full">
                  {activeTriggeredAlerts.length}
                </span>
              )}
            </NavLink>
          ))}

          <div className="pt-4 mt-4 border-t border-slate-100">
            <Link
              to="/"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition"
            >
              <Home className="w-4 h-4" />
              Landing Page
            </Link>
          </div>
        </nav>

        <div className="p-4 m-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Data Transparency</span>
            <DataTypeBadge dataType={currentAqi?.dataType || 'unavailable'} />
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Station readings are shown with distance and timestamps. Never interpreted as exact
            ground-level measurements.
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 bg-white shadow-xl flex flex-col z-50">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
                  <Wind className="w-4 h-4" />
                </div>
                <span className="font-bold text-slate-900">AirAware</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-4 space-y-1.5 flex-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive ? 'bg-teal-50 text-primary' : 'text-slate-600 hover:bg-slate-50'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {label}
                  </span>
                  {to === '/alerts' && activeTriggeredAlerts.length > 0 && (
                    <span className="px-2 py-0.5 text-xs font-bold bg-red-100 text-red-700 rounded-full">
                      {activeTriggeredAlerts.length}
                    </span>
                  )}
                </NavLink>
              ))}
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:bg-slate-50"
              >
                <Home className="w-4 h-4" />
                Landing Page
              </Link>
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3.5">
          <div className="max-w-7xl mx-auto flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  aria-label="Open navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-base sm:text-lg font-bold text-slate-900">
                      {displayCity}, {displayState}
                    </h1>
                    {!currentAqi && !loading && (
                      <span className="px-2 py-0.5 text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200 rounded-full">
                        Unable to Fetch
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3 h-3" />
                    Last updated: {formatTimestamp(currentAqi?.timestamp || lastRefreshed)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <CitySearchBar />
              <button
                type="button"
                onClick={useCurrentGpsLocation}
                disabled={gpsLoading || loading}
                title="Use my current GPS location"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-primary disabled:opacity-60 transition shadow-sm shrink-0"
              >
                <LocateFixed className={`w-4 h-4 text-primary ${gpsLoading ? 'animate-pulse' : ''}`} />
                <span className="hidden md:inline">{gpsLoading ? 'Locating...' : 'My Location'}</span>
              </button>
              <button
                type="button"
                onClick={refreshData}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg bg-primary text-white hover:bg-teal-800 disabled:opacity-60 transition shadow-sm shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>

          {/* Active In-App Alert Banner */}
          {activeTriggeredAlerts.length > 0 && (
            <div className="max-w-7xl mx-auto mt-3 px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 flex items-center justify-between gap-2 text-xs text-red-800">
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>
                  {activeTriggeredAlerts.length} active AQI threshold alert
                  {activeTriggeredAlerts.length > 1 ? 's' : ''} triggered for current readings.
                </span>
              </div>
              <Link
                to="/alerts"
                className="font-semibold underline hover:text-red-950 shrink-0"
              >
                Manage Alerts
              </Link>
            </div>
          )}
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
