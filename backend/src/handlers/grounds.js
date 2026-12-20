import { ok, notFound, serverError, serviceUnavailable } from '../utils/httpResponse.js';
import { getRankedGroundsForCity } from '../services/groundComparisonService.js';

export async function compareGrounds(event) {
  try {
    const city = event?.queryStringParameters?.city || 'dhanbad';
    const result = await getRankedGroundsForCity(city);
    if (result.dataType === 'unavailable') {
      return result.cityObj.geocodeFailed
        ? notFound(result.errorMessage)
        : serviceUnavailable(result.errorMessage);
    }
    return ok(
      {
        cityId: result.cityObj.cityId,
        cityName: result.cityObj.cityName,
        bestGroundId: result.bestGroundId,
        grounds: result.grounds,
        stations: result.stations,
        dataType: result.dataType,
      },
      'Ground comparison retrieved successfully'
    );
  } catch (err) {
    console.error('[compareGrounds] Error:', err);
    return serverError('Failed to compare outdoor grounds');
  }
}
