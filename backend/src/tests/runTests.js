import assert from 'node:assert/strict';
import { calculateHaversineKm } from '../utils/haversine.js';
import { computeIndianAqi, getIndianAqiCategory } from '../utils/aqiStandard.js';
import { scoreGround, buildPracticeRecommendation } from '../services/recommendationService.js';
import { handler as healthHandler } from '../handlers/health.js';
import { getCurrentAqi } from '../handlers/aqi.js';
import { compareGrounds } from '../handlers/grounds.js';
import { getRecommendations } from '../handlers/recommendations.js';

console.log('Running AirAware backend tests...');

// 1. Haversine test
const dist = calculateHaversineKm(23.8143, 86.4412, 23.8211, 86.4519);
assert(dist > 1.0 && dist < 2.0, `Expected ~1.3 km, got ${dist}`);

// 2. Indian National AQI test
const aqi = computeIndianAqi(65, 128);
assert(aqi >= 101 && aqi <= 200, `Expected Moderate AQI, got ${aqi}`);
assert.equal(getIndianAqiCategory(aqi).key, 'Moderate');

// 3. Staleness penalty test
const freshScore = scoreGround({
  aqi: 120,
  pm25: 65,
  pm10: 130,
  distanceKm: 1.5,
  timestamp: new Date().toISOString(),
}).score;

const staleScore = scoreGround({
  aqi: 120,
  pm25: 65,
  pm10: 130,
  distanceKm: 1.5,
  timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
}).score;

assert(staleScore > freshScore, 'Stale reading must be penalized with a higher score');

// 4. Recommendation honesty when forecast is unavailable
const rec = buildPracticeRecommendation(
  [
    {
      locationId: 'g1',
      name: 'Ground 1',
      aqi: 118,
      stationName: 'Station 1',
      distanceKm: 1.3,
      timestamp: new Date().toISOString(),
      ageMinutes: 10,
      isStale: false,
    },
  ],
  { forecastAvailable: false }
);
assert.equal(rec.practiceWindow.forecastVerified, false);
assert(rec.practiceWindow.message.includes('cannot currently be verified'));

// 5. Lambda handler integration tests
const healthRes = await healthHandler();
assert.equal(healthRes.statusCode, 200);
assert.equal(JSON.parse(healthRes.body).success, true);

const aqiRes = await getCurrentAqi({ queryStringParameters: { location: 'dhanbad' } });
assert.equal(aqiRes.statusCode, 200);
const aqiBody = JSON.parse(aqiRes.body);
assert.equal(aqiBody.data.cityId, 'dhanbad');

const compareRes = await compareGrounds({ queryStringParameters: { city: 'dhanbad' } });
assert.equal(compareRes.statusCode, 200);
const compareBody = JSON.parse(compareRes.body);
assert(compareBody.data.grounds.length >= 3, 'Expected at least 3 grounds in Dhanbad');

const recRes = await getRecommendations({ queryStringParameters: { city: 'dhanbad' } });
assert.equal(recRes.statusCode, 200);
assert(JSON.parse(recRes.body).data.recommendedLocation !== null);

console.log('All AirAware backend tests passed!');
