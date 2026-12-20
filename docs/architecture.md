# AirAware AWS Architecture & Integration Guide

## Overview

AirAware is built on a serverless AWS architecture defined in [infrastructure/template.yaml](../infrastructure/template.yaml).

## Implemented vs. Optional Services

- **Implemented in Code & SAM Template**:
  - **Amazon API Gateway (`AirAwareApi`)**: REST API with CORS enabled for `/api/*`.
  - **AWS Lambda (`backend/src/handlers/*`)**: Node.js 20 ES module handlers for AQI retrieval, ground comparison, recommendations, weather, alerts, and scheduled ingestion.
  - **Amazon DynamoDB**:
    - `AirAware_AQIReadings` (PK: `readingId`, GSI: `CityTimestampIndex` on `cityId` + `timestamp`)
    - `AirAware_Locations` (PK: `locationId`)
    - `AirAware_UserAlerts` (PK: `alertId`)
  - **Amazon EventBridge**: `rate(30 minutes)` schedule rule triggering `ingestScheduled.handler`.
  - **Amazon CloudWatch**: Standard Lambda execution and error logging.
- **Optional**:
  - **Amazon SNS**: Configured via `SNS_TOPIC_ARN`. When absent, AirAware uses in-app threshold notifications without claiming SMS/email delivery.
  - **AWS Amplify Hosting**: Recommended hosting target for `frontend/` (`npm run build` -> `dist/`).

## Local Development Mode

When AWS credentials are not present in the local environment, `dynamoRepository.js` automatically uses `backend/.local-db.json` so all CRUD and ingestion flows can be demonstrated end-to-end without incurring AWS charges.
