import { DEMO_LOCATIONS } from '../models/demoData.js';
import { aqiProvider } from './aqiProvider.js';
import { calculateHaversineKm } from '../utils/haversine.js';
import { scoreGround } from './recommendationService.js';
import { getIndianAqiCategory } from '../utils/aqiStandard.js';

export async function getRankedGroundsForCity(cityQuery = 'dhanbad') {
  const { cityObj, stations, dataType, errorMessage } =
    await aqiProvider.getCityStationsAndReadings(cityQuery);

  if (dataType === 'unavailable') {
    return {
      cityObj,
      stations: [],
      grounds: [],
      bestGroundId: null,
      dataType: 'unavailable',
      errorMessage,
    };
  }

  let grounds = DEMO_LOCATIONS.filter(
    (loc) => loc.type === 'ground' && loc.cityId === cityObj.cityId
  );

  // If custom searched city has no predefined grounds, create a city reference ground marker
  if (grounds.length === 0 && cityObj.latitude != null && cityObj.longitude != null) {
    grounds = [
      {
        locationId: `${cityObj.cityId}-central-ground`,
        name: `${cityObj.cityName} Central Sports Ground`,
        city: cityObj.cityName,
        cityId: cityObj.cityId,
        state: cityObj.state,
        latitude: cityObj.latitude,
        longitude: cityObj.longitude,
        type: 'ground',
      },
    ];
  }

  const enriched = grounds.map((ground) => {
    let nearestStation = null;
    let minDistance = Infinity;

    for (const stn of stations) {
      const dist = calculateHaversineKm(
        ground.latitude,
        ground.longitude,
        stn.latitude,
        stn.longitude
      );
      if (dist < minDistance) {
        minDistance = dist;
        nearestStation = stn;
      }
    }

    const base = {
      locationId: ground.locationId,
      name: ground.name,
      city: ground.city,
      state: ground.state,
      latitude: ground.latitude,
      longitude: ground.longitude,
      stationId: nearestStation?.stationId || null,
      stationName: nearestStation?.name || 'No nearby station',
      distanceKm: Number.isFinite(minDistance) ? minDistance : null,
      aqi: nearestStation?.aqi ?? null,
      pm25: nearestStation?.pm25 ?? null,
      pm10: nearestStation?.pm10 ?? null,
      category: getIndianAqiCategory(nearestStation?.aqi).key,
      timestamp: nearestStation?.timestamp || null,
      source: nearestStation?.source || 'Unavailable',
      dataType: nearestStation?.dataType || dataType,
    };

    const { score, ageMinutes, isStale } = scoreGround(base);
    return { ...base, score, ageMinutes, isStale };
  });

  enriched.sort((a, b) => a.score - b.score);

  return {
    cityObj,
    stations,
    grounds: enriched,
    bestGroundId: enriched[0]?.locationId || null,
    dataType,
  };
}
