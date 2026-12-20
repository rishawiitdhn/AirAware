import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
  DeleteCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { config } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_DB_PATH = path.resolve(__dirname, '../../.local-db.json');

let docClient = null;
const hasAwsCreds = Boolean(
  process.env.AWS_ACCESS_KEY_ID || process.env.AWS_LAMBDA_FUNCTION_NAME
);

if (hasAwsCreds) {
  const client = new DynamoDBClient({ region: config.awsRegion });
  docClient = DynamoDBDocumentClient.from(client);
}

function readLocalDb() {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      return { readings: [], locations: [], alerts: [] };
    }
    return JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf8'));
  } catch {
    return { readings: [], locations: [], alerts: [] };
  }
}

function writeLocalDb(data) {
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export const dynamoRepository = {
  isUsingAwsDynamo: () => Boolean(docClient),

  async putReading(reading) {
    if (docClient) {
      await docClient.send(
        new PutCommand({
          TableName: config.tables.readings,
          Item: reading,
        })
      );
      return reading;
    }
    const db = readLocalDb();
    db.readings = [reading, ...db.readings.filter((r) => r.readingId !== reading.readingId)].slice(
      0,
      500
    );
    writeLocalDb(db);
    return reading;
  },

  async getReadingsByCity(cityId) {
    if (docClient) {
      const res = await docClient.send(
        new ScanCommand({
          TableName: config.tables.readings,
          FilterExpression: 'cityId = :cityId',
          ExpressionAttributeValues: { ':cityId': cityId },
        })
      );
      return res.Items || [];
    }
    const db = readLocalDb();
    return db.readings.filter((r) => r.cityId === cityId);
  },

  async getAlerts() {
    if (docClient) {
      const res = await docClient.send(
        new ScanCommand({
          TableName: config.tables.alerts,
        })
      );
      return res.Items || [];
    }
    const db = readLocalDb();
    return db.alerts || [];
  },

  async createAlert(alert) {
    if (docClient) {
      await docClient.send(
        new PutCommand({
          TableName: config.tables.alerts,
          Item: alert,
        })
      );
      return alert;
    }
    const db = readLocalDb();
    db.alerts = [alert, ...(db.alerts || [])];
    writeLocalDb(db);
    return alert;
  },

  async updateAlertEnabled(alertId, enabled) {
    if (docClient) {
      const res = await docClient.send(
        new UpdateCommand({
          TableName: config.tables.alerts,
          Key: { alertId },
          UpdateExpression: 'SET enabled = :enabled',
          ExpressionAttributeValues: { ':enabled': enabled },
          ReturnValues: 'ALL_NEW',
        })
      );
      return res.Attributes;
    }
    const db = readLocalDb();
    const target = (db.alerts || []).find((a) => a.alertId === alertId);
    if (!target) return null;
    target.enabled = enabled;
    writeLocalDb(db);
    return target;
  },

  async deleteAlert(alertId) {
    if (docClient) {
      await docClient.send(
        new DeleteCommand({
          TableName: config.tables.alerts,
          Key: { alertId },
        })
      );
      return true;
    }
    const db = readLocalDb();
    db.alerts = (db.alerts || []).filter((a) => a.alertId !== alertId);
    writeLocalDb(db);
    return true;
  },
};
