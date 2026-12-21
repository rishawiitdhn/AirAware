import axios from 'axios';
import { config } from '../config/env.js';
import { CITIES, DEMO_LOCATIONS } from '../models/demoData.js';
import { normalizeReading } from './dataNormalizer.js';
import { dynamoRepository } from './dynamoRepository.js';
import { calculateHaversineKm } from '../utils/haversine.js';

// US-EPA AQI -> µg/m³ inverse breakpoints for WAQI iaqi sub-index values
const US_EPA_PM25_BREAKPOINTS = [
  [0, 50, 0.0, 12.0],
  [51, 100, 12.1, 35.4],
  [101, 150, 35.5, 55.4],
  [151, 200, 55.5, 150.4],
  [201, 300, 150.5, 250.4],
  [301, 400, 250.5, 350.4],
  [401, 500, 350.5, 500.4],
];

const US_EPA_PM10_BREAKPOINTS = [
  [0, 50, 0, 54],
  [51, 100, 55, 154],
  [101, 150, 155, 254],
  [151, 200, 255, 354],
  [201, 300, 355, 424],
  [301, 400, 425, 504],
  [401, 500, 505, 604],
];

function usEpaSubIndexToUgM3(subIndex, breakpoints) {
  if (subIndex === null || subIndex === undefined || Number.isNaN(Number(subIndex))) return null;
  const val = Math.max(0, Math.min(500, Number(subIndex)));
  for (const [iLow, iHigh, cLow, cHigh] of breakpoints) {
    if (val <= iHigh) {
      const conc = ((val - iLow) / (iHigh - iLow)) * (cHigh - cLow) + cLow;
      return Math.round(conc * 10) / 10;
    }
  }
  return breakpoints[breakpoints.length - 1][3];
}

/**
 * Fetches live observations from WAQI / AQICN (https://aqicn.org/api/) if a token is configured.
 * Converts WAQI US-EPA iaqi sub-indices to µg/m³ and computes Indian National AQI.
 */
async function fetchWaqiObservations(cityObj) {
  const token = config.waqiApiKey;
  if (!token) return null;

  try {
    const [geoRes, boundsRes] = await Promise.allSettled([
      axios.get(
        `https://api.waqi.info/feed/geo:${cityObj.latitude};${cityObj.longitude}/`,
        { params: { token }, timeout: 12000 }
      ),
      axios.get('https://api.waqi.info/map/bounds/', {
        params: {
          latlng: `${cityObj.latitude - 0.25},${cityObj.longitude - 0.25},${cityObj.latitude + 0.25},${cityObj.longitude + 0.25}`,
          token,
        },
        timeout: 12000,
      }),
    ]);

    const stations = [];

    if (geoRes.status === 'fulfilled' && geoRes.value.data?.status === 'ok') {
      const d = geoRes.value.data.data;
      const pm25 = usEpaSubIndexToUgM3(d.iaqi?.pm25?.v, US_EPA_PM25_BREAKPOINTS);
      const pm10 = usEpaSubIndexToUgM3(d.iaqi?.pm10?.v, US_EPA_PM10_BREAKPOINTS);
      const rawAqi = Number.isFinite(Number(d.aqi)) ? Number(d.aqi) : null;
      const normalized = normalizeReading({
        readingId: `waqi-${d.idx || cityObj.cityId}-${Date.now()}`,
        stationId: `waqi-${d.idx || cityObj.cityId}`,
        locationId: `waqi-${d.idx || cityObj.cityId}`,
        cityId: cityObj.cityId,
        aqi: pm25 == null && pm10 == null ? rawAqi : undefined,
        pm25,
        pm10,
        latitude: d.city?.geo?.[0] ?? cityObj.latitude,
        longitude: d.city?.geo?.[1] ?? cityObj.longitude,
        timestamp: d.time?.iso || new Date().toISOString(),
        source: 'WAQI / CPCB Station',
        dataType: 'live',
      });

      stations.push({
        stationId: normalized.stationId,
        name: d.city?.name || `${cityObj.cityName} Station`,
        latitude: normalized.latitude,
        longitude: normalized.longitude,
        aqi: normalized.aqi,
        pm25: normalized.pm25,
        pm10: normalized.pm10,
        timestamp: normalized.timestamp,
        source: normalized.source,
        dataType: 'live',
      });
    }

    if (boundsRes.status === 'fulfilled' && boundsRes.value.data?.status === 'ok') {
      const list = boundsRes.value.data.data || [];
      for (const item of list.slice(0, 5)) {
        const stnId = `waqi-${item.uid}`;
        if (stations.some((s) => s.stationId === stnId)) continue;
        const aqiVal = Number.isFinite(Number(item.aqi)) ? Number(item.aqi) : null;
        if (aqiVal === null) continue;
        stations.push({
          stationId: stnId,
          name: item.station?.name || `Station ${item.uid}`,
          latitude: item.lat,
          longitude: item.lon,
          aqi: aqiVal,
          pm25: null,
          pm10: null,
          timestamp: item.station?.time || new Date().toISOString(),
          source: 'WAQI / CPCB Station',
          dataType: 'live',
        });
      }
    }

    return stations.length > 0 ? stations : null;
  } catch (err) {
    console.warn(`[aqiProvider] WAQI lookup failed for ${cityObj.cityName}: ${err.message}`);
    return null;
  }
}

/**
 * Fetches live observations from OpenAQ v3 if an API key is configured.
 * Gracefully returns null if unconfigured or if the request fails.
 */
async function fetchOpenAqObservations(cityObj) {
  if (!config.openAqApiKey) return null;
  try {
    const response = await axios.get('https://api.openaq.org/v3/locations', {
      headers: { 'X-API-Key': config.openAqApiKey },
      params: {
        coordinates: `${cityObj.latitude},${cityObj.longitude}`,
        radius: 25000,
        limit: 10,
      },
      timeout: 12000,
    });

    const results = response.data?.results || [];
    if (results.length === 0) return null;

    const mapped = results
      .map((loc) => {
        const sensors = loc.sensors || [];
        const pm25Sensor = sensors.find((s) => s.parameter?.name === 'pm25');
        const pm10Sensor = sensors.find((s) => s.parameter?.name === 'pm10');
        const pm25 = pm25Sensor?.latest?.value ?? null;
        const pm10 = pm10Sensor?.latest?.value ?? null;
        const timestamp =
          pm25Sensor?.latest?.datetime?.utc ||
          pm10Sensor?.latest?.datetime?.utc ||
          new Date().toISOString();

        if (pm25 === null && pm10 === null) return null;

        return normalizeReading({
          readingId: `openaq-${loc.id}-${Date.now()}`,
          stationId: `openaq-${loc.id}`,
          locationId: `openaq-${loc.id}`,
          stationName: loc.name || `OpenAQ Station ${loc.id}`,
          cityId: cityObj.cityId,
          pm25,
          pm10,
          latitude: loc.coordinates?.latitude ?? cityObj.latitude,
          longitude: loc.coordinates?.longitude ?? cityObj.longitude,
          timestamp,
          source: 'OpenAQ v3',
          dataType: 'live',
        });
      })
      .filter(Boolean);

    return mapped.length > 0 ? mapped : null;
  } catch (err) {
    console.warn(`[aqiProvider] OpenAQ lookup failed for ${cityObj.cityName}: ${err.message}`);
    return null;
  }
}

/**
 * Fetches live PM2.5 and PM10 from Open-Meteo Air Quality API (free, no API key required).
 * Queries each reference station's coordinates in the city.
 */
async function fetchOpenMeteoAirQuality(cityObj, referenceStations) {
  const targets =
    referenceStations.length > 0
      ? referenceStations
      : [
          {
            locationId: `openmeteo-${cityObj.cityId}`,
            name: `${cityObj.cityName} Open-Meteo Grid`,
            latitude: cityObj.latitude,
            longitude: cityObj.longitude,
          },
        ];

  try {
    const res = await axios.get('https://air-quality-api.open-meteo.com/v1/air-quality', {
      params: {
        latitude: targets.map((t) => t.latitude).join(','),
        longitude: targets.map((t) => t.longitude).join(','),
        current: 'pm10,pm2_5',
      },
      timeout: 12000,
    });

    const payloads = Array.isArray(res.data) ? res.data : [res.data];

    const valid = targets
      .map((stn, idx) => {
        const current = payloads[idx]?.current;
        if (!current || (current.pm2_5 == null && current.pm10 == null)) return null;

        const normalized = normalizeReading({
          readingId: `openmeteo-${stn.locationId}-${Date.now()}`,
          stationId: stn.locationId,
          locationId: stn.locationId,
          cityId: cityObj.cityId,
          pm25: current.pm2_5,
          pm10: current.pm10,
          latitude: stn.latitude,
          longitude: stn.longitude,
          timestamp: current.time ? new Date(current.time).toISOString() : new Date().toISOString(),
          source: 'Open-Meteo Air Quality',
          dataType: 'live',
        });

        return {
          stationId: stn.locationId,
          name: stn.name.replace(' (Demo)', ''),
          latitude: stn.latitude,
          longitude: stn.longitude,
          aqi: normalized.aqi,
          pm25: normalized.pm25,
          pm10: normalized.pm10,
          timestamp: normalized.timestamp,
          source: normalized.source,
          dataType: 'live',
        };
      })
      .filter(Boolean);

    return valid.length > 0 ? valid : null;
  } catch (err) {
    console.warn(`[aqiProvider] Open-Meteo AQI lookup failed for ${cityObj.cityName}: ${err.message}`);
    return null;
  }
}

const geocodedCityCache = new Map();

export const aqiProvider = {
  async resolveCity(locationQuery = 'dhanbad') {
    const raw = String(locationQuery).trim();
    const key = raw.toLowerCase();

    // Handle GPS coordinates: geo:<lat>,<lon>
    if (key.startsWith('geo:')) {
      const parts = key.replace('geo:', '').split(',').map(Number);
      const [lat, lon] = parts;
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        const nearbyPreset = Object.values(CITIES).find(
          (c) => calculateHaversineKm(lat, lon, c.latitude, c.longitude) <= 30
        );
        if (nearbyPreset) {
          return {
            ...nearbyPreset,
            latitude: lat,
            longitude: lon,
            cityName: `${nearbyPreset.cityName} (GPS)`,
            isGps: true,
          };
        }
        return {
          cityId: key,
          cityName: 'Current GPS Location',
          state: `${lat.toFixed(3)}, ${lon.toFixed(3)}`,
          latitude: lat,
          longitude: lon,
          isCustomSearch: true,
          isGps: true,
        };
      }
    }

    if (CITIES[key]) return CITIES[key];
    const byName = Object.values(CITIES).find(
      (c) => c.cityName.toLowerCase() === key || c.cityId === key
    );
    if (byName) return byName;

    if (geocodedCityCache.has(key)) {
      return geocodedCityCache.get(key);
    }

    // Dynamic geocoding via Open-Meteo Geocoding API (free, no key required)
    try {
      const searchName = raw.replace(/-/g, ' ');
      const res = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
        params: {
          name: searchName,
          count: 1,
          language: 'en',
          countryCode: 'IN',
        },
        timeout: 10000,
      });

      const match = res.data?.results?.[0];
      if (match) {
        const resolved = {
          cityId: key,
          cityName: match.name,
          state: match.admin1 || 'India',
          latitude: match.latitude,
          longitude: match.longitude,
          isCustomSearch: true,
        };
        geocodedCityCache.set(key, resolved);
        return resolved;
      }
    } catch (err) {
      console.warn(`[aqiProvider] Geocoding failed for "${raw}": ${err.message}`);
    }

    return {
      cityId: key,
      cityName: raw.charAt(0).toUpperCase() + raw.slice(1),
      state: 'India',
      latitude: null,
      longitude: null,
      isCustomSearch: true,
      geocodeFailed: true,
    };
  },

  async getCityStationsAndReadings(locationQuery = 'dhanbad') {
    const cityObj = await this.resolveCity(locationQuery);
    if (cityObj.geocodeFailed || cityObj.latitude == null || cityObj.longitude == null) {
      return {
        cityObj,
        stations: [],
        dataType: 'unavailable',
        errorMessage: `Could not find coordinates for "${locationQuery}". Please check the city name and try again.`,
      };
    }

    // 1. Try live WAQI / CPCB station data if token is configured
    const waqiStations = await fetchWaqiObservations(cityObj);
    if (waqiStations && waqiStations.length > 0) {
      return { cityObj, stations: waqiStations, dataType: 'live' };
    }

    // 2. Try live OpenAQ if configured
    const liveReadings = await fetchOpenAqObservations(cityObj);
    if (liveReadings && liveReadings.length > 0) {
      const stations = liveReadings.map((r) => ({
        stationId: r.stationId,
        name: r.stationName || r.stationId,
        latitude: r.latitude,
        longitude: r.longitude,
        aqi: r.aqi,
        pm25: r.pm25,
        pm10: r.pm10,
        timestamp: r.timestamp,
        source: r.source,
        dataType: 'live',
      }));
      return { cityObj, stations, dataType: 'live' };
    }

    // 2. Try Open-Meteo Air Quality API (free, no API key required)
    const demoStations = DEMO_LOCATIONS.filter(
      (l) => l.type === 'station' && l.cityId === cityObj.cityId
    );
    const openMeteoStations = await fetchOpenMeteoAirQuality(cityObj, demoStations);
    if (openMeteoStations && openMeteoStations.length > 0) {
      return { cityObj, stations: openMeteoStations, dataType: 'live' };
    }

    // 3. Try DynamoDB / cached readings if available
    const cachedReadings = await dynamoRepository.getReadingsByCity(cityObj.cityId);

    if (cachedReadings.length > 0 && demoStations.length > 0) {
      const stations = demoStations.map((stn) => {
        const latest = cachedReadings.find((r) => r.stationId === stn.locationId);
        if (!latest) return null;
        return {
          stationId: stn.locationId,
          name: stn.name,
          latitude: stn.latitude,
          longitude: stn.longitude,
          aqi: latest.aqi,
          pm25: latest.pm25,
          pm10: latest.pm10,
          timestamp: latest.timestamp,
          source: latest.source,
          dataType: latest.dataType === 'live' ? 'cached' : latest.dataType,
        };
      }).filter(Boolean);

      if (stations.length > 0) {
        return { cityObj, stations, dataType: stations[0].dataType };
      }
    }

    // 4. Unable to fetch from any live or cached source
    return {
      cityObj,
      stations: [],
      dataType: 'unavailable',
      errorMessage: `Unable to fetch AQI data for ${cityObj.cityName}. Please check your network connection or API key.`,
    };
  },
};
