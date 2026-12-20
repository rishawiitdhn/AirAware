import axios from 'axios';
import { ok, badRequest, notFound, serverError, serviceUnavailable } from '../utils/httpResponse.js';
import { aqiProvider } from '../services/aqiProvider.js';
import { computeIndianAqi, getIndianAqiCategory } from '../utils/aqiStandard.js';

export async function getCurrentAqi(event) {
  try {
    const location = event?.queryStringParameters?.location || 'dhanbad';
    if (!location.trim()) {
      return badRequest('Query parameter "location" must not be empty');
    }

    const { cityObj, stations, dataType, errorMessage } =
      await aqiProvider.getCityStationsAndReadings(location);
    if (dataType === 'unavailable') {
      return cityObj.geocodeFailed
        ? notFound(errorMessage)
        : serviceUnavailable(errorMessage);
    }
    const primaryStation = stations[0] || null;
    const category = getIndianAqiCategory(primaryStation?.aqi);

    return ok(
      {
        cityId: cityObj.cityId,
        cityName: cityObj.cityName,
        state: cityObj.state,
        aqi: primaryStation?.aqi ?? null,
        category: category.key,
        advisory: category.advisory,
        pm25: primaryStation?.pm25 ?? null,
        pm10: primaryStation?.pm10 ?? null,
        stationCount: stations.length,
        stationName: primaryStation?.name || 'No monitoring station found',
        timestamp: primaryStation?.timestamp || new Date().toISOString(),
        source: primaryStation?.source || 'Unavailable',
        dataType,
      },
      'AQI information retrieved successfully'
    );
  } catch (err) {
    console.error('[getCurrentAqi] Error:', err);
    return serverError('Failed to retrieve current AQI');
  }
}

export async function getAqiHistory(event) {
  try {
    const location = (event?.queryStringParameters?.location || 'dhanbad').toLowerCase();
    const range = event?.queryStringParameters?.range || '7d';

    if (!['24h', '7d', '30d'].includes(range)) {
      return badRequest('Invalid range. Supported values: 24h, 7d, 30d');
    }

    const cityObj = await aqiProvider.resolveCity(location);
    if (cityObj.geocodeFailed || cityObj.latitude == null || cityObj.longitude == null) {
      return notFound(`Could not find coordinates for "${location}".`);
    }

    try {
      const pastDays = range === '24h' ? 1 : range === '30d' ? 30 : 7;
      const res = await axios.get('https://air-quality-api.open-meteo.com/v1/air-quality', {
        params: {
          latitude: cityObj.latitude,
          longitude: cityObj.longitude,
          hourly: 'pm10,pm2_5',
          past_days: pastDays,
          forecast_days: 0,
        },
        timeout: 12000,
      });

      const times = res.data?.hourly?.time || [];
      const pm25List = res.data?.hourly?.pm2_5 || [];
      const pm10List = res.data?.hourly?.pm10 || [];

      const step = range === '24h' ? 2 : range === '30d' ? 48 : 24;
      const points = [];
      for (let i = 0; i < times.length; i += step) {
        const pm25 = pm25List[i] != null ? Math.round(pm25List[i] * 10) / 10 : null;
        const pm10 = pm10List[i] != null ? Math.round(pm10List[i] * 10) / 10 : null;
        if (pm25 === null && pm10 === null) continue;
        const aqi = computeIndianAqi(pm25, pm10);
        const dt = new Date(times[i]);
        const label =
          range === '24h'
            ? dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })
            : dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        points.push({ label, aqi, pm25, pm10 });
      }

      if (points.length > 0) {
        return ok(
          {
            location,
            range,
            points,
            dataType: 'live',
            note: 'Historical hourly/daily PM2.5 & PM10 observations via Open-Meteo Air Quality.',
          },
          'AQI history retrieved successfully'
        );
      }
    } catch (err) {
      console.warn(`[getAqiHistory] Open-Meteo history fetch failed for ${location}: ${err.message}`);
    }

    return serviceUnavailable(`Unable to fetch historical AQI data for ${cityObj.cityName}.`);
  } catch (err) {
    console.error('[getAqiHistory] Error:', err);
    return serverError('Failed to retrieve AQI history');
  }
}
