# AirAware — Intelligent Winter Outdoor Activity Planner

> **"Breathe Better. Play Smarter."**  
> Built for **WeMakeDevs × AWS Winter Hacks 2026** — Problem Statement: **Clear Air Window**

---

## 1. Project Introduction

**AirAware** is an intelligent winter outdoor activity planning platform designed for cricket captains, sports coaches, college teams, students, and outdoor fitness organizers. Instead of merely showing a single city-wide AQI number, AirAware translates air-quality observations, monitoring station proximity, and data freshness into actionable outdoor practice decisions.

---

## 2. Problem Statement

During winter, temperature inversions, fog, and particulate pollution (PM2.5 and PM10) make outdoor sports challenging and potentially unsafe. Teams frequently struggle to answer:

- Which nearby cricket ground has comparatively cleaner air?
- Is the available AQI data recent and reliable, or stale?
- How far is the nearest monitoring station from the actual playing ground?
- Should strenuous practice be postponed, or is there a better alternative venue?

---

## 3. Our Solution

AirAware combines a responsive React environmental intelligence dashboard with a serverless AWS backend:

1. **Multi-Ground Comparison**: Compares multiple cricket grounds side by side with Haversine distance to the nearest monitoring station.
2. **Interactive Map**: Displays color-coded grounds and monitoring stations using React Leaflet.
3. **Recommendation Engine**: Ranks grounds by AQI, PM2.5, PM10, reading freshness, and station distance — penalizing stale or distant observations and never claiming a lower-AQI venue is medically safe.
4. **Transparent Data Provenance**: Clearly distinguishes **Live**, **Cached (DynamoDB)**, and **Demo Mode** readings with timestamps and station names.
5. **Historical Trends & Threshold Alerts**: Visualizes 24h / 7d / 30d trends and supports in-app AQI threshold alerts (with optional Amazon SNS).

---

## 4. Key Features

- **Landing Page** explaining the winter sports air-quality problem and Indian National AQI scale.
- **Main Dashboard** with Dhanbad, Jharkhand as the default demonstration location plus search for Indian cities (New Delhi, Patna, Ranchi, Kolkata, Bengaluru, and custom queries).
- **Compare Grounds Page** with desktop table, mobile cards, sorting (lowest AQI / nearest station), category filtering, and interactive Leaflet map.
- **Practice Window Recommendation Card** with confidence rating, comparative reasoning, and honest forecast-availability messaging.
- **Alerts & Thresholds Page** for creating, toggling, and deleting AQI threshold alerts.

---

## 5. Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Material UI, React Router DOM, Axios, Recharts, React Leaflet + Leaflet, Lucide React, React Hot Toast, Day.js
- **Backend**: Node.js (ES Modules), AWS Lambda, Amazon API Gateway, AWS SDK for JavaScript v3
- **Database**: Amazon DynamoDB (with local JSON fallback for offline/credential-free development)
- **AWS Services**: AWS Amplify Hosting, AWS Lambda, Amazon API Gateway, Amazon DynamoDB, Amazon EventBridge, Amazon CloudWatch, Amazon SNS (optional)

---

## 6. Architecture Diagram

```mermaid
flowchart LR
    U["User (Coach / Captain / Athlete)"] --> AMP["AWS Amplify Hosting (React + Vite)"]
    AMP --> APIGW["Amazon API Gateway (REST API)"]
    APIGW --> L_API["AWS Lambda Handlers"]
    L_API --> DDB[("Amazon DynamoDB")]
    L_API --> EXT["External Providers (OpenAQ v3 / Open-Meteo)"]
    EB["Amazon EventBridge (rate: 30m)"] --> L_ING["Scheduled Ingestion Lambda"]
    L_ING --> EXT
    L_ING --> DDB
    L_ING -. "Optional" .-> SNS["Amazon SNS"]
    L_API --> CW["Amazon CloudWatch Logs"]
    L_ING --> CW
```

---

## 7. AWS Services Used & Purpose

| AWS Service | Status in Project | Purpose |
|---|---|---|
| **AWS Amplify Hosting** | Ready for deployment | Hosts the React + Vite frontend |
| **Amazon API Gateway** | Implemented in SAM (`infrastructure/template.yaml`) | Exposes `/api/*` REST endpoints with CORS |
| **AWS Lambda** | Implemented (`backend/src/handlers/*`) | Runs API handlers, recommendation engine, and scheduled ingestion |
| **Amazon DynamoDB** | Implemented (`AirAware_AQIReadings`, `AirAware_Locations`, `AirAware_UserAlerts`) | Persistent storage for readings, stations/grounds, and user alerts |
| **Amazon EventBridge** | Implemented in SAM (`rate(30 minutes)`) | Triggers scheduled AQI data collection and normalization |
| **Amazon CloudWatch** | Integrated via Lambda logging | Captures API and ingestion logs/errors |
| **Amazon SNS** | Optional (`SNS_TOPIC_ARN`) | Sends external notifications when configured; falls back to in-app alerts otherwise |

---

## 8. Project Folder Structure

```text
AirAware/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── handlers/
│   │   ├── models/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── utils/
│   │   └── localServer.js
│   ├── package.json
│   └── .env.example
├── infrastructure/
│   ├── template.yaml
│   ├── dynamodb/README.md
│   └── eventbridge/schedule-rule.json
├── docs/
│   ├── architecture.md
│   ├── api-documentation.md
│   └── screenshots/
└── README.md
```

---

## 9. Local Installation Instructions

```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Install frontend dependencies
cd ../frontend
npm install
```

---

## 10. Environment Variable Configuration

Copy `.env.example` to `.env` in both `backend/` and `frontend/`:

- `backend/.env.example`:
  - `PORT=4000`
  - `DEMO_MODE=true`
  - `OPENAQ_API_KEY=` (optional)
  - `WEATHER_API_KEY=` (optional)
  - `AWS_REGION=ap-south-1`
  - `DYNAMODB_READINGS_TABLE=AirAware_AQIReadings`
  - `DYNAMODB_LOCATIONS_TABLE=AirAware_Locations`
  - `DYNAMODB_ALERTS_TABLE=AirAware_UserAlerts`
  - `SNS_TOPIC_ARN=` (optional)
- `frontend/.env.example`:
  - `VITE_API_BASE_URL=http://localhost:4000`

---

## 11. Backend Setup & Testing

```bash
cd backend
npm test          # Run unit & Lambda handler integration tests
npm run ingest    # Test scheduled EventBridge ingestion locally
npm run dev       # Start local Lambda adapter on http://localhost:4000
```

---

## 12. Frontend Setup

```bash
cd frontend
npm run dev       # Start Vite dev server on http://localhost:5173
npm run build     # Build production bundle
```

---

## 13. AWS Deployment Instructions

1. Install AWS CLI and AWS SAM CLI and configure credentials (`aws configure`).
2. Deploy the serverless backend:
   ```bash
   cd infrastructure
   sam build
   sam deploy --guided
   ```
3. Copy the output `AirAwareApiUrl` into `frontend/.env` (`VITE_API_BASE_URL`).
4. Deploy `frontend/` to **AWS Amplify Hosting** connected to your repository (build command: `npm run build`, output directory: `dist`).

---

## 14. API Documentation

See [docs/api-documentation.md](docs/api-documentation.md) for full request/response schemas for all endpoints:
- `GET /api/health`
- `GET /api/locations`
- `GET /api/grounds`
- `GET /api/aqi/current?location=dhanbad`
- `GET /api/aqi/history?location=dhanbad&range=7d`
- `GET /api/grounds/compare?city=dhanbad`
- `GET /api/recommendations?city=dhanbad`
- `GET /api/weather?location=dhanbad`
- `POST /api/alerts`, `GET /api/alerts`, `PATCH /api/alerts/{id}`, `DELETE /api/alerts/{id}`

---

## 15. Screenshots

Add captured UI screenshots under `docs/screenshots/` for your hackathon submission.

---

## 16. Known Limitations

- In **Demo Mode** (when `OPENAQ_API_KEY` is not set or external APIs are unreachable), AirAware uses representative, clearly labeled demo readings rather than live CPCB/OpenAQ measurements.
- Station readings are proximity-matched using Haversine distance and do not represent exact on-field microclimate measurements.
- Future AQI forecasts are not fabricated; when verified forecast data is unavailable, AirAware explicitly states that future conditions cannot be verified.

---

## 17. Future Enhancements

- Direct CPCB / state pollution board feed adapters where public endpoints permit.
- Hyperlocal IoT sensor ingestion via AWS IoT Core for college campuses and stadiums.
- Team roster scheduling and calendar notifications via Amazon SNS / SES.

---

## 18. Team Credits

Developed for **WeMakeDevs × AWS Winter Hacks 2026** (Clear Air Window).
