import { computeIndianAqi, getIndianAqiCategory } from '../utils/aqiStandard.js';

/**
 * Normalizes a raw air-quality observation into AirAware's unified schema.
 */
export function normalizeReading(raw) {
  const pm25 =
    raw.pm25 !== undefined && raw.pm25 !== null && !Number.isNaN(Number(raw.pm25))
      ? Math.round(Number(raw.pm25) * 10) / 10
      : null;

  const pm10 =
    raw.pm10 !== undefined && raw.pm10 !== null && !Number.isNaN(Number(raw.pm10))
      ? Math.round(Number(raw.pm10) * 10) / 10
      : null;

  let aqi =
    raw.aqi !== undefined && raw.aqi !== null && !Number.isNaN(Number(raw.aqi))
      ? Math.round(Number(raw.aqi))
      : computeIndianAqi(pm25, pm10);

  if (aqi !== null) {
    aqi = Math.max(0, Math.min(500, aqi));
  }

  const category = getIndianAqiCategory(aqi);

  return {
    readingId: raw.readingId || `${raw.stationId || raw.locationId}-${Date.now()}`,
    locationId: raw.locationId || raw.stationId,
    stationId: raw.stationId || raw.locationId,
    cityId: (raw.cityId || 'dhanbad').toLowerCase(),
    aqi,
    category: category.key,
    advisory: category.advisory,
    pm25,
    pm10,
    latitude: raw.latitude != null ? Number(raw.latitude) : null,
    longitude: raw.longitude != null ? Number(raw.longitude) : null,
    timestamp: raw.timestamp || new Date().toISOString(),
    source: raw.source || 'Unknown Source',
    dataType: raw.dataType || 'demo',
  };
}
