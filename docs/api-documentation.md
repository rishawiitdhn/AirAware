# AirAware REST API Documentation

All endpoints return a consistent JSON envelope:

```json
{
  "success": true,
  "data": {},
  "message": "Description of result"
}
```

## Endpoints

### `GET /api/health`
Returns service health, DynamoDB connection mode, and SNS configuration status.

### `GET /api/locations?city=dhanbad`
Returns supported Indian cities and known ground/station locations.

### `GET /api/grounds?city=dhanbad`
Returns outdoor cricket/sports grounds for the specified city.

### `GET /api/aqi/current?location=dhanbad`
Returns current AQI, Indian National AQI category, PM2.5, PM10, station count, timestamp, source, and `dataType` (`live` | `cached` | `demo`).

### `GET /api/aqi/history?location=dhanbad&range=7d`
Returns historical AQI, PM2.5, and PM10 trend points for `24h`, `7d`, or `30d`.

### `GET /api/grounds/compare?city=dhanbad`
Compares grounds in the selected city, matching each ground to its nearest monitoring station via Haversine distance and ranking them using `recommendationService.js`.

### `GET /api/recommendations?city=dhanbad`
Returns the top-ranked ground, alternative ground, confidence level, comparative reasoning, and practice window guidance.

### `GET /api/weather?location=dhanbad`
Returns current weather conditions from Open-Meteo or OpenWeatherMap when reachable, or an honest unavailable response offline.

### `GET /api/alerts`
Lists configured AQI threshold alerts.

### `POST /api/alerts`
Creates a new alert:
```json
{
  "locationId": "dhanbad",
  "threshold": 200,
  "enabled": true
}
```

### `PATCH /api/alerts/{id}`
Toggles `enabled` (`true` / `false`) for an alert.

### `DELETE /api/alerts/{id}`
Deletes an alert by `alertId`.
