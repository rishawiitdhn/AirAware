import { ok, serverError } from '../utils/httpResponse.js';
import { weatherProvider } from '../services/weatherProvider.js';

export async function getWeather(event) {
  try {
    const location = event?.queryStringParameters?.location || 'dhanbad';
    const weather = await weatherProvider.getWeather(location);
    return ok(weather, 'Weather data retrieved successfully');
  } catch (err) {
    console.error('[getWeather] Error:', err);
    return serverError('Failed to retrieve weather data');
  }
}
