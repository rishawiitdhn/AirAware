import axios from 'axios';
import { ok } from '../utils/httpResponse.js';
import { CITIES, DEMO_LOCATIONS } from '../models/demoData.js';

const MAJOR_INDIAN_CITIES = [
  ...Object.values(CITIES).map((c) => ({
    cityId: c.cityId,
    name: c.cityName,
    state: c.state,
    latitude: c.latitude,
    longitude: c.longitude,
  })),
  { cityId: 'mumbai', name: 'Mumbai', state: 'Maharashtra', latitude: 19.076, longitude: 72.8777 },
  { cityId: 'jaipur', name: 'Jaipur', state: 'Rajasthan', latitude: 26.9124, longitude: 75.7873 },
  { cityId: 'hyderabad', name: 'Hyderabad', state: 'Telangana', latitude: 17.385, longitude: 78.4867 },
  { cityId: 'chennai', name: 'Chennai', state: 'Tamil Nadu', latitude: 13.0827, longitude: 80.2707 },
  { cityId: 'pune', name: 'Pune', state: 'Maharashtra', latitude: 18.5204, longitude: 73.8567 },
  { cityId: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', latitude: 23.0225, longitude: 72.5714 },
  { cityId: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', latitude: 26.8467, longitude: 80.9462 },
  { cityId: 'kanpur', name: 'Kanpur', state: 'Uttar Pradesh', latitude: 26.4499, longitude: 80.3319 },
  { cityId: 'varanasi', name: 'Varanasi', state: 'Uttar Pradesh', latitude: 25.3176, longitude: 82.9739 },
  { cityId: 'agra', name: 'Agra', state: 'Uttar Pradesh', latitude: 27.1767, longitude: 78.0081 },
  { cityId: 'noida', name: 'Noida', state: 'Uttar Pradesh', latitude: 28.5355, longitude: 77.391 },
  { cityId: 'gurugram', name: 'Gurugram', state: 'Haryana', latitude: 28.4595, longitude: 77.0266 },
  { cityId: 'chandigarh', name: 'Chandigarh', state: 'Chandigarh', latitude: 30.7333, longitude: 76.7794 },
  { cityId: 'bhopal', name: 'Bhopal', state: 'Madhya Pradesh', latitude: 23.2599, longitude: 77.4126 },
  { cityId: 'indore', name: 'Indore', state: 'Madhya Pradesh', latitude: 22.7196, longitude: 75.8577 },
  { cityId: 'surat', name: 'Surat', state: 'Gujarat', latitude: 21.1702, longitude: 72.8311 },
  { cityId: 'nagpur', name: 'Nagpur', state: 'Maharashtra', latitude: 21.1458, longitude: 79.0882 },
  { cityId: 'guwahati', name: 'Guwahati', state: 'Assam', latitude: 26.1445, longitude: 91.7362 },
  { cityId: 'bhubaneswar', name: 'Bhubaneswar', state: 'Odisha', latitude: 20.2961, longitude: 85.8245 },
  { cityId: 'visakhapatnam', name: 'Visakhapatnam', state: 'Andhra Pradesh', latitude: 17.6868, longitude: 83.2185 },
  { cityId: 'kochi', name: 'Kochi', state: 'Kerala', latitude: 9.9312, longitude: 76.2673 },
  { cityId: 'dehradun', name: 'Dehradun', state: 'Uttarakhand', latitude: 30.3165, longitude: 78.0322 },
  { cityId: 'amritsar', name: 'Amritsar', state: 'Punjab', latitude: 31.634, longitude: 74.8723 },
  { cityId: 'jamshedpur', name: 'Jamshedpur', state: 'Jharkhand', latitude: 22.8046, longitude: 86.2029 },
  { cityId: 'bokaro', name: 'Bokaro', state: 'Jharkhand', latitude: 23.6693, longitude: 86.1511 },
  { cityId: 'raipur', name: 'Raipur', state: 'Chhattisgarh', latitude: 21.2514, longitude: 81.6296 },
  { cityId: 'jodhpur', name: 'Jodhpur', state: 'Rajasthan', latitude: 26.2389, longitude: 73.0243 },
  { cityId: 'udaipur', name: 'Udaipur', state: 'Rajasthan', latitude: 24.5854, longitude: 73.7125 },
];

export async function searchLocations(event) {
  const q = String(event?.queryStringParameters?.q || '').trim();
  if (!q || q.length < 2) {
    return ok(MAJOR_INDIAN_CITIES.slice(0, 8), 'Suggested cities retrieved');
  }

  const lower = q.toLowerCase();
  const presetMatches = MAJOR_INDIAN_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(lower) ||
      c.state.toLowerCase().includes(lower) ||
      c.cityId.includes(lower)
  );

  try {
    const res = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: {
        name: q,
        count: 6,
        language: 'en',
        countryCode: 'IN',
      },
      timeout: 10000,
    });

    const remoteMatches = (res.data?.results || []).map((item) => ({
      cityId: item.name.toLowerCase().replace(/\s+/g, '-'),
      name: item.name,
      state: item.admin1 || 'India',
      latitude: item.latitude,
      longitude: item.longitude,
    }));

    const seen = new Set(presetMatches.map((m) => `${m.name.toLowerCase()}|${m.state.toLowerCase()}`));
    const merged = [...presetMatches];
    for (const r of remoteMatches) {
      const key = `${r.name.toLowerCase()}|${r.state.toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(r);
      }
    }
    return ok(merged.slice(0, 8), 'City suggestions retrieved');
  } catch {
    return ok(presetMatches.slice(0, 8), 'City suggestions retrieved');
  }
}

export async function getLocations(event) {
  const city = event?.queryStringParameters?.city?.toLowerCase();
  const locations = city
    ? DEMO_LOCATIONS.filter((l) => l.cityId === city)
    : DEMO_LOCATIONS;

  return ok(
    {
      cities: Object.values(CITIES),
      locations,
    },
    'Locations retrieved successfully'
  );
}

export async function getGrounds(event) {
  const city = event?.queryStringParameters?.city?.toLowerCase();
  const grounds = DEMO_LOCATIONS.filter(
    (l) => l.type === 'ground' && (!city || l.cityId === city)
  );
  return ok(grounds, 'Outdoor grounds retrieved successfully');
}
