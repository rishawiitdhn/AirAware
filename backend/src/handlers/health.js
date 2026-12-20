import { ok } from '../utils/httpResponse.js';
import { dynamoRepository } from '../services/dynamoRepository.js';
import { snsService } from '../services/snsService.js';

export async function handler() {
  return ok(
    {
      status: 'healthy',
      service: 'AirAware Serverless API',
      timestamp: new Date().toISOString(),
      dynamoDbConnected: dynamoRepository.isUsingAwsDynamo(),
      snsConfigured: snsService.isConfigured(),
    },
    'AirAware API is healthy'
  );
}
