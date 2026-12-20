import { aqiProvider } from '../services/aqiProvider.js';
import { normalizeReading } from '../services/dataNormalizer.js';
import { dynamoRepository } from '../services/dynamoRepository.js';
import { snsService } from '../services/snsService.js';

const TARGET_CITIES = ['dhanbad', 'delhi', 'patna', 'ranchi', 'kolkata', 'bengaluru'];

/**
 * EventBridge Scheduled Lambda Handler
 * Flow: EventBridge -> Lambda -> AQI Provider -> Data Normalizer -> DynamoDB
 */
export async function handler() {
  const summary = {
    startedAt: new Date().toISOString(),
    citiesProcessed: 0,
    readingsStored: 0,
    errors: [],
  };

  for (const cityId of TARGET_CITIES) {
    try {
      const { stations } = await aqiProvider.getCityStationsAndReadings(cityId);
      for (const stn of stations) {
        const normalized = normalizeReading({
          ...stn,
          locationId: stn.stationId,
          cityId,
        });
        await dynamoRepository.putReading(normalized);
        summary.readingsStored += 1;
      }
      summary.citiesProcessed += 1;
    } catch (err) {
      console.error(`[ingestScheduled] Failed for ${cityId}:`, err);
      summary.errors.push({ cityId, error: err.message });
    }
  }

  // Evaluate configured alerts if SNS is active
  if (snsService.isConfigured()) {
    try {
      const alerts = await dynamoRepository.getAlerts();
      for (const alert of alerts.filter((a) => a.enabled)) {
        const { stations } = await aqiProvider.getCityStationsAndReadings(alert.locationId);
        const maxAqi = Math.max(0, ...stations.map((s) => s.aqi ?? 0));
        if (maxAqi >= alert.threshold) {
          await snsService.publishAqiAlert({
            locationId: alert.locationId,
            aqi: maxAqi,
            threshold: alert.threshold,
          });
        }
      }
    } catch (err) {
      console.error('[ingestScheduled] Alert evaluation failed:', err);
    }
  }

  console.log('[ingestScheduled] Completed:', JSON.stringify(summary));
  return {
    statusCode: 200,
    body: JSON.stringify(summary),
  };
}
