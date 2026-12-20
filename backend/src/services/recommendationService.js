import { getIndianAqiCategory } from '../utils/aqiStandard.js';

/**
 * Computes a ranking score for each outdoor ground.
 * Lower score = comparatively better option.
 * Penalizes high AQI, high PM2.5/PM10, stale readings, and distant stations.
 */
export function scoreGround(ground) {
  const aqi = ground.aqi ?? 350;
  const pm25 = ground.pm25 ?? 120;
  const pm10 = ground.pm10 ?? 200;
  const distanceKm = ground.distanceKm ?? 15;

  const ageMinutes = ground.timestamp
    ? Math.max(0, (Date.now() - new Date(ground.timestamp).getTime()) / 60000)
    : 300;

  const isStale = ageMinutes > 180;
  const stalenessPenalty = isStale ? 95 + Math.min(80, (ageMinutes - 180) * 0.2) : ageMinutes * 0.1;
  const distancePenalty = distanceKm * 6.5;

  const score = aqi + pm25 * 0.35 + pm10 * 0.15 + stalenessPenalty + distancePenalty;

  return {
    score: Math.round(score * 10) / 10,
    ageMinutes: Math.round(ageMinutes),
    isStale,
  };
}

export function buildPracticeRecommendation(rankedGrounds, weatherData = null) {
  if (!rankedGrounds || rankedGrounds.length === 0) {
    return {
      recommendedLocation: null,
      alternativeLocation: null,
      confidence: 'Unavailable',
      reason: 'No monitoring station readings are currently available for grounds in this city.',
      practiceWindow: {
        forecastVerified: false,
        windowLabel: 'Unavailable',
        message:
          'Future practice conditions cannot currently be verified. Please check updated readings before scheduling.',
      },
      disclaimer:
        'A comparatively lower AQI does not mean a location is medically safe. Always follow official public-health advisories.',
    };
  }

  const best = rankedGrounds[0];
  const second = rankedGrounds[1] || null;
  const category = getIndianAqiCategory(best.aqi);

  let confidence = 'High';
  if (best.isStale || best.distanceKm > 8) {
    confidence = 'Low (Stale or distant station reading)';
  } else if (best.ageMinutes > 45 || best.distanceKm > 4) {
    confidence = 'Moderate';
  }

  let reason = `${best.name} is ranked #1 because its nearest monitoring station (${best.stationName}, ${best.distanceKm} km away) reports AQI ${best.aqi ?? 'N/A'} (${category.key}).`;
  if (second) {
    reason = `${best.name} is currently ranked ahead of ${second.name} because its available monitoring station reports ${
      (best.aqi ?? 999) <= (second.aqi ?? 999) ? 'lower AQI' : 'fresher / closer readings'
    } (${best.aqi ?? 'N/A'} vs ${second.aqi ?? 'N/A'}) and ${best.ageMinutes} min old data.`;
  }

  if (best.isStale) {
    reason += ' Note: Available readings are stale; verify fresh observations before starting practice.';
  }

  // Practice window evaluation — never fabricate forecasts
  let practiceWindow;
  if (weatherData?.forecastAvailable && !best.isStale && best.aqi !== null && best.aqi <= 150) {
    practiceWindow = {
      forecastVerified: true,
      windowLabel: 'Current Conditions Favorable (Weather Verified)',
      message: `${category.advisory} Current weather (${weatherData.temperature ?? '--'}°C, rain ${
        weatherData.rainMm ?? 0
      } mm) supports outdoor scheduling, though AQI forecasts remain unverified.`,
    };
  } else {
    practiceWindow = {
      forecastVerified: false,
      windowLabel: 'Based on Current Readings Only',
      message:
        'Future practice conditions cannot currently be verified. Please check updated readings before scheduling.',
    };
  }

  return {
    recommendedLocation: {
      locationId: best.locationId,
      name: best.name,
      aqi: best.aqi,
      category: category.key,
      advisory: category.advisory,
      stationName: best.stationName,
      distanceKm: best.distanceKm,
      timestamp: best.timestamp,
    },
    alternativeLocation: second
      ? {
          locationId: second.locationId,
          name: second.name,
          aqi: second.aqi,
          distanceKm: second.distanceKm,
          timestamp: second.timestamp,
        }
      : null,
    confidence,
    reason,
    practiceWindow,
    disclaimer:
      'A comparatively lower AQI does not guarantee medical safety. Do not override official public-health advisories.',
  };
}
