import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Wind,
  Gauge,
  CloudFog,
  Radio,
  Clock,
  ShieldAlert,
  MapPin,
  ArrowRight,
  Thermometer,
  Droplets,
  Info,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useAirAware } from '../context/AirAwareContext';
import { airAwareApi } from '../services/api';
import { AqiCategoryBadge, DataTypeBadge } from '../components/AqiBadge';
import { OverviewSkeleton, CardSkeleton } from '../components/SkeletonCards';
import { getAqiCategory, getFreshnessInfo, formatTimestamp } from '../utils/aqiUtils';

export default function DashboardPage() {
  const { selectedCity, currentAqi, recommendation, weather, loading, error, refreshData } =
    useAirAware();
  const [range, setRange] = useState('7d');
  const [history, setHistory] = useState([]);
  const [historyMeta, setHistoryMeta] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      setHistoryLoading(true);
      try {
        const res = await airAwareApi.getAqiHistory(selectedCity, range);
        if (active) {
          setHistory(res.data?.points || []);
          setHistoryMeta(res.data || null);
        }
      } catch {
        if (active) {
          setHistory([]);
          setHistoryMeta(null);
        }
      } finally {
        if (active) setHistoryLoading(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, [selectedCity, range]);

  if (error && !currentAqi) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Unable to Load Air Quality Data</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">{error}</p>
        <button
          type="button"
          onClick={refreshData}
          className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-teal-800 transition"
        >
          Retry Request
        </button>
      </div>
    );
  }

  const category = getAqiCategory(currentAqi?.aqi);
  const freshness = getFreshnessInfo(currentAqi?.timestamp);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      {loading && !currentAqi ? (
        <OverviewSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
              <span>Current AQI</span>
              <Gauge className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              {currentAqi?.aqi ?? 'N/A'}
            </p>
            <p className="text-xs text-slate-500 mt-1">Indian National AQI</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
              <span>AQI Category</span>
              <Wind className="w-4 h-4 text-primary" />
            </div>
            <div className="mt-1">
              <AqiCategoryBadge aqi={currentAqi?.aqi} size="md" />
            </div>
            <p className="text-xs text-slate-500 mt-2 truncate">{currentAqi?.source || 'AirAware'}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
              <span>PM2.5</span>
              <CloudFog className="w-4 h-4 text-accent" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              {currentAqi?.pm25 != null ? `${currentAqi.pm25}` : 'N/A'}
            </p>
            <p className="text-xs text-slate-500 mt-1">&micro;g/m&sup3; fine particulate</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
              <span>PM10</span>
              <CloudFog className="w-4 h-4 text-slate-500" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              {currentAqi?.pm10 != null ? `${currentAqi.pm10}` : 'N/A'}
            </p>
            <p className="text-xs text-slate-500 mt-1">&micro;g/m&sup3; coarse particulate</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
              <span>Nearby Stations</span>
              <Radio className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              {currentAqi?.stationCount ?? 0}
            </p>
            <p className="text-xs text-slate-500 mt-1">Active monitoring nodes</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
              <span>Data Freshness</span>
              <Clock className="w-4 h-4 text-primary" />
            </div>
            <span
              className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full border ${freshness.badgeClass}`}
            >
              {freshness.label}
            </span>
            <p className="text-xs text-slate-500 mt-2 truncate">
              {formatTimestamp(currentAqi?.timestamp)}
            </p>
          </div>
        </div>
      )}

      {/* AQI Status + Practice Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* AQI Status Section */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-slate-900">Current Air Quality Status</h2>
              <DataTypeBadge dataType={currentAqi?.dataType} />
            </div>

            <div className="flex items-center gap-5 py-3">
              <div
                className="w-24 h-24 rounded-2xl flex flex-col items-center justify-center text-white shadow-sm shrink-0"
                style={{ backgroundColor: category.color }}
              >
                <span className="text-3xl font-extrabold leading-none">
                  {currentAqi?.aqi ?? '--'}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider mt-1 opacity-90">
                  AQI
                </span>
              </div>
              <div className="space-y-1.5">
                <AqiCategoryBadge aqi={currentAqi?.aqi} size="lg" />
                <p className="text-sm text-slate-700 font-medium pt-1">{category.impact}</p>
              </div>
            </div>

            <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <ShieldAlert className="w-4 h-4 text-primary" />
                Outdoor Sports Advisory
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{category.advisory}</p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Station: {currentAqi?.stationName || 'City Reference Station'}</span>
            {weather && (
              <span className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-slate-400" />
                  {weather.temperature != null ? `${weather.temperature}°C` : 'N/A'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-slate-400" />
                  {weather.humidity != null ? `${weather.humidity}%` : 'N/A'}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Practice Recommendation Card */}
        {loading && !recommendation ? (
          <div className="lg:col-span-7">
            <CardSkeleton height="h-full" />
          </div>
        ) : (
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Intelligent Practice Planner
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">
                    Recommended Outdoor Activity Plan
                  </h2>
                </div>
                <Link
                  to="/compare"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Compare all grounds
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200">
                  <span className="text-xs font-medium text-teal-800">
                    Comparatively Better Location
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="w-4 h-4 text-primary shrink-0" />
                    <p className="text-base font-bold text-slate-900">
                      {recommendation?.recommendedLocation?.name || 'No ground data'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Station AQI: {recommendation?.recommendedLocation?.aqi ?? 'N/A'}
                    </span>
                    <AqiCategoryBadge aqi={recommendation?.recommendedLocation?.aqi} size="sm" />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-medium text-slate-500">
                    Practice Window Guidance
                  </span>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    {recommendation?.practiceWindow?.windowLabel ||
                      'Based on Current Readings Only'}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {recommendation?.practiceWindow?.message ||
                      'Future practice conditions cannot currently be verified. Please check updated readings before scheduling.'}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Why this recommendation?</span>
                  <span className="text-primary">
                    Confidence: {recommendation?.confidence || 'Moderate'}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {recommendation?.reason ||
                    'Evaluate current station readings, freshness, and proximity before starting strenuous activity.'}
                </p>
                {recommendation?.alternativeLocation && (
                  <p className="text-xs text-slate-500 pt-1">
                    Alternative option:{' '}
                    <span className="font-semibold text-slate-700">
                      {recommendation.alternativeLocation.name}
                    </span>{' '}
                    (Station AQI: {recommendation.alternativeLocation.aqi ?? 'N/A'},{' '}
                    {recommendation.alternativeLocation.distanceKm} km from station)
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>
                {recommendation?.disclaimer ||
                  'A comparatively lower AQI does not guarantee medical safety. Always follow official public-health advisories.'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* AQI Trends Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-slate-900">
                Historical AQI, PM2.5 &amp; PM10 Trends
              </h2>
              {historyMeta?.dataType && <DataTypeBadge dataType={historyMeta.dataType} />}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {historyMeta?.note ||
                'Review observed particulate patterns across selected time windows.'}
            </p>
          </div>

          <div className="inline-flex rounded-lg bg-slate-100 p-1 self-start">
            {[
              { id: '24h', label: 'Last 24 Hours' },
              { id: '7d', label: 'Last 7 Days' },
              { id: '30d', label: 'Last 30 Days' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                  range === item.id
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {historyLoading ? (
          <div className="h-72 flex items-center justify-center text-sm text-slate-400">
            Loading historical observations...
          </div>
        ) : history.length === 0 ? (
          <div className="h-72 flex flex-col items-center justify-center text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 p-6">
            <p className="text-sm font-semibold text-slate-700">No historical observations</p>
            <p className="text-xs text-slate-500 mt-1">
              Historical readings are not yet available for this location and range.
            </p>
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="aqi"
                  name="AQI"
                  stroke="#0F766E"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="pm25"
                  name="PM2.5 (µg/m³)"
                  stroke="#0EA5E9"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="pm10"
                  name="PM10 (µg/m³)"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
