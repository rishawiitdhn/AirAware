import { useState, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Marker } from 'react-leaflet';
import L from 'leaflet';
import {
  Search,
  ArrowUpDown,
  MapPin,
  Radio,
  Clock,
  Award,
  Info,
  Filter,
} from 'lucide-react';
import { useAirAware } from '../context/AirAwareContext';
import { AqiCategoryBadge, DataTypeBadge } from '../components/AqiBadge';
import { AQI_CATEGORIES, getAqiCategory, getFreshnessInfo, formatTimestamp } from '../utils/aqiUtils';

// Clean custom icon for monitoring stations
const stationIcon = L.divIcon({
  className: 'custom-station-icon',
  html: `<div style="width:14px;height:14px;background:#0F172A;border:2px solid #fff;border-radius:3px;box-shadow:0 1px 4px rgba(0,0,0,0.35);"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export default function CompareGroundsPage() {
  const { comparisonData, loading } = useAirAware();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('aqi');

  const grounds = comparisonData?.grounds || [];
  const stations = comparisonData?.stations || [];
  const bestGroundId = comparisonData?.bestGroundId;

  const filteredGrounds = useMemo(() => {
    return grounds
      .filter((g) => {
        const matchesSearch =
          g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          g.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (g.stationName || '').toLowerCase().includes(searchTerm.toLowerCase());
        const cat = getAqiCategory(g.aqi).key;
        const matchesCategory = categoryFilter === 'all' || cat === categoryFilter;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === 'distance') {
          return (a.distanceKm ?? 999) - (b.distanceKm ?? 999);
        }
        return (a.aqi ?? 9999) - (b.aqi ?? 9999);
      });
  }, [grounds, searchTerm, categoryFilter, sortBy]);

  const mapCenter = useMemo(() => {
    if (grounds.length > 0) {
      return [grounds[0].latitude, grounds[0].longitude];
    }
    return [23.7957, 86.4304]; // Dhanbad default
  }, [grounds]);

  return (
    <div className="space-y-6">
      {/* Page Header & Transparency Notice */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-bold text-slate-900">Compare Outdoor Grounds</h2>
            <DataTypeBadge dataType={comparisonData?.dataType} />
          </div>
          <p className="text-xs text-slate-600 mt-1 flex items-start gap-1.5">
            <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            Monitoring station readings reflect nearby station observations and do not represent
            exact ground-level air quality. Distance is computed using the Haversine formula.
          </p>
        </div>
      </div>

      {/* Interactive Map */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h3 className="text-sm font-bold text-slate-900">
            Interactive Ground &amp; Monitoring Station Map
          </h3>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-primary inline-block" />
              Outdoor Ground (AQI-colored)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-slate-900 inline-block" />
              Monitoring Station
            </span>
          </div>
        </div>

        <div className="h-80 sm:h-96 w-full rounded-xl overflow-hidden border border-slate-200">
          <MapContainer
            key={`${mapCenter[0]}-${mapCenter[1]}`}
            center={mapCenter}
            zoom={12}
            scrollWheelZoom={false}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {grounds.map((ground) => {
              const cat = getAqiCategory(ground.aqi);
              return (
                <CircleMarker
                  key={ground.locationId}
                  center={[ground.latitude, ground.longitude]}
                  radius={12}
                  pathOptions={{
                    color: '#ffffff',
                    weight: 2,
                    fillColor: cat.color,
                    fillOpacity: 0.9,
                  }}
                >
                  <Popup>
                    <div className="space-y-1 text-xs min-w-[190px]">
                      <p className="font-bold text-slate-900 text-sm">{ground.name}</p>
                      <p className="text-slate-600">
                        Station AQI: <strong className="text-slate-900">{ground.aqi ?? 'N/A'}</strong> ({cat.label})
                      </p>
                      <p className="text-slate-600">
                        PM2.5: {ground.pm25 ?? 'N/A'} &micro;g/m&sup3; | PM10: {ground.pm10 ?? 'N/A'} &micro;g/m&sup3;
                      </p>
                      <p className="text-slate-500 pt-1 border-t border-slate-100">
                        Nearest Station: {ground.stationName} ({ground.distanceKm} km away)
                      </p>
                      <p className="text-slate-400">{formatTimestamp(ground.timestamp)}</p>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}

            {stations.map((station) => (
              <Marker
                key={station.stationId}
                position={[station.latitude, station.longitude]}
                icon={stationIcon}
              >
                <Popup>
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-slate-900">{station.name}</p>
                    <p className="text-slate-600">Monitoring Station ({station.source})</p>
                    <p className="text-slate-600">
                      Reported AQI: <strong>{station.aqi ?? 'N/A'}</strong>
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search grounds or stations..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
            >
              <option value="all">All AQI Categories</option>
              {AQI_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label} ({c.min}-{c.max})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setSortBy(sortBy === 'aqi' ? 'distance' : 'aqi')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            Sort: {sortBy === 'aqi' ? 'Lowest AQI' : 'Nearest Station'}
          </button>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Ground &amp; Coordinates</th>
                <th className="py-3.5 px-4">Monitoring Station</th>
                <th className="py-3.5 px-4">Station AQI</th>
                <th className="py-3.5 px-4">PM2.5 / PM10</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Freshness &amp; Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading && grounds.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading ground comparison data...
                  </td>
                </tr>
              ) : filteredGrounds.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No grounds match your search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredGrounds.map((ground) => {
                  const isBest = ground.locationId === bestGroundId;
                  const freshness = getFreshnessInfo(ground.timestamp);
                  return (
                    <tr
                      key={ground.locationId}
                      className={isBest ? 'bg-teal-50/40' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">{ground.name}</span>
                              {isBest && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-100 text-primary">
                                  <Award className="w-3 h-3" />
                                  Comparatively Better
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">
                              {ground.city} &bull; {ground.latitude.toFixed(4)},{' '}
                              {ground.longitude.toFixed(4)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-medium text-slate-800">{ground.stationName}</p>
                        <p className="text-xs text-slate-500">{ground.distanceKm} km away</p>
                      </td>
                      <td className="py-4 px-4 font-extrabold text-slate-900 text-base">
                        {ground.aqi ?? 'N/A'}
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-600">
                        <div>PM2.5: {ground.pm25 != null ? `${ground.pm25} µg/m³` : 'N/A'}</div>
                        <div>PM10: {ground.pm10 != null ? `${ground.pm10} µg/m³` : 'N/A'}</div>
                      </td>
                      <td className="py-4 px-4">
                        <AqiCategoryBadge aqi={ground.aqi} size="sm" />
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full border ${freshness.badgeClass}`}
                        >
                          {freshness.label}
                        </span>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {formatTimestamp(ground.timestamp)}
                        </p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredGrounds.map((ground) => {
          const isBest = ground.locationId === bestGroundId;
          const freshness = getFreshnessInfo(ground.timestamp);
          return (
            <div
              key={ground.locationId}
              className={`bg-white rounded-2xl border p-4 shadow-sm space-y-3 ${
                isBest ? 'border-primary ring-1 ring-primary/20' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  {isBest && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-100 text-primary mb-1.5">
                      <Award className="w-3 h-3" />
                      Comparatively Better Option
                    </span>
                  )}
                  <h3 className="font-bold text-slate-900">{ground.name}</h3>
                  <p className="text-xs text-slate-500">
                    {ground.city} ({ground.latitude.toFixed(4)}, {ground.longitude.toFixed(4)})
                  </p>
                </div>
                <AqiCategoryBadge aqi={ground.aqi} size="sm" />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-2.5">
                <div>
                  <span className="text-[11px] text-slate-500 block">Station AQI</span>
                  <span className="font-extrabold text-slate-900">{ground.aqi ?? 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">PM2.5</span>
                  <span className="font-bold text-slate-800">{ground.pm25 ?? 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">PM10</span>
                  <span className="font-bold text-slate-800">{ground.pm10 ?? 'N/A'}</span>
                </div>
              </div>

              <div className="text-xs text-slate-600 space-y-1">
                <p className="flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-slate-400" />
                  {ground.stationName} ({ground.distanceKm} km away)
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {freshness.label} &bull; {formatTimestamp(ground.timestamp)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
