import { ok, notFound, serverError, serviceUnavailable } from '../utils/httpResponse.js';
import { getRankedGroundsForCity } from '../services/groundComparisonService.js';
import { weatherProvider } from '../services/weatherProvider.js';
import { buildPracticeRecommendation } from '../services/recommendationService.js';

export async function getRecommendations(event) {
  try {
    const city = event?.queryStringParameters?.city || 'dhanbad';
    const [ranked, weather] = await Promise.all([
      getRankedGroundsForCity(city),
      weatherProvider.getWeather(city),
    ]);

    if (ranked.dataType === 'unavailable') {
      return ranked.cityObj.geocodeFailed
        ? notFound(ranked.errorMessage)
        : serviceUnavailable(ranked.errorMessage);
    }

    const recommendation = buildPracticeRecommendation(ranked.grounds, weather);
    return ok(
      {
        cityId: ranked.cityObj.cityId,
        cityName: ranked.cityObj.cityName,
        dataType: ranked.dataType,
        ...recommendation,
      },
      'Practice recommendation generated successfully'
    );
  } catch (err) {
    console.error('[getRecommendations] Error:', err);
    return serverError('Failed to generate practice recommendation');
  }
}
