import { ok, created, badRequest, notFound, serverError } from '../utils/httpResponse.js';
import { dynamoRepository } from '../services/dynamoRepository.js';
import { snsService } from '../services/snsService.js';

export async function listAlerts() {
  try {
    const alerts = await dynamoRepository.getAlerts();
    return ok(alerts, 'Alerts retrieved successfully');
  } catch (err) {
    console.error('[listAlerts] Error:', err);
    return serverError('Failed to retrieve alerts');
  }
}

export async function createAlert(event) {
  try {
    const body = typeof event.body === 'string' ? JSON.parse(event.body || '{}') : event.body || {};
    const { locationId, threshold, enabled = true, userId = 'default-user' } = body;

    if (!locationId || typeof locationId !== 'string') {
      return badRequest('locationId is required');
    }
    const numThreshold = Number(threshold);
    if (Number.isNaN(numThreshold) || numThreshold < 10 || numThreshold > 500) {
      return badRequest('threshold must be a number between 10 and 500');
    }

    const alert = {
      alertId: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId,
      locationId: locationId.trim().toLowerCase(),
      threshold: numThreshold,
      enabled: Boolean(enabled),
      notificationChannel: snsService.isConfigured() ? 'aws-sns' : 'in-app',
      createdAt: new Date().toISOString(),
    };

    await dynamoRepository.createAlert(alert);
    return created(
      alert,
      snsService.isConfigured()
        ? 'Alert created with AWS SNS integration'
        : 'In-app AQI alert threshold created'
    );
  } catch (err) {
    console.error('[createAlert] Error:', err);
    return serverError('Failed to create alert');
  }
}

export async function toggleAlert(event) {
  try {
    const alertId = event?.pathParameters?.id;
    const body = typeof event.body === 'string' ? JSON.parse(event.body || '{}') : event.body || {};
    if (!alertId) return badRequest('Alert ID is required');
    if (typeof body.enabled !== 'boolean') return badRequest('enabled boolean is required');

    const updated = await dynamoRepository.updateAlertEnabled(alertId, body.enabled);
    if (!updated) return notFound('Alert not found');
    return ok(updated, 'Alert updated successfully');
  } catch (err) {
    console.error('[toggleAlert] Error:', err);
    return serverError('Failed to update alert');
  }
}

export async function deleteAlert(event) {
  try {
    const alertId = event?.pathParameters?.id;
    if (!alertId) return badRequest('Alert ID is required');
    await dynamoRepository.deleteAlert(alertId);
    return ok({ alertId }, 'Alert deleted successfully');
  } catch (err) {
    console.error('[deleteAlert] Error:', err);
    return serverError('Failed to delete alert');
  }
}
