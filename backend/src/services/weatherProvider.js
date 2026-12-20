import axios from 'axios';
import { config } from '../config/env.js';
import { aqiProvider } from './aqiProvider.js';

export const weatherProvider = {
  async getWeather(locationQuery = 'dhanbad') {
    const cityObj = await aqiProvider.resolveCity(locationQuery);
    if (cityObj.geocodeFailed || cityObj.latitude == null || cityObj.longitude == null) {
      return {
        cityId: cityObj.cityId,
        cityName: cityObj.cityName,
        temperature: null,
        humidity: null,
        rainMm: null,
        windSpeedKmh: null,
        condition: 'Location coordinates unavailable',
        forecastAvailable: false,
        hourly: null,
        timestamp: new Date().toISOString(),
        source: 'Unavailable',
        dataType: 'unavailable',
      };
    }

    // Try Open-Meteo (free public API without key) or OpenWeatherMap if key provided
    try {
      if (config.weatherApiKey) {
        const res = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
          params: {
            lat: cityObj.latitude,
            lon: cityObj.longitude,
            appid: config.weatherApiKey,
            units: 'metric',
          },
          timeout: 12000,
        });
        return {
          cityId: cityObj.cityId,
          cityName: cityObj.cityName,
          temperature: Math.round(res.data.main?.temp ?? 18),
          humidity: res.data.main?.humidity ?? null,
          rainMm: res.data.rain?.['1h'] ?? 0,
          windSpeedKmh: Math.round((res.data.wind?.speed ?? 0) * 3.6),
          condition: res.data.weather?.[0]?.description || 'Clear',
          forecastAvailable: false,
          timestamp: new Date().toISOString(),
          source: 'OpenWeatherMap',
          dataType: 'live',
        };
      }

      const res = await axios.get('https://api.open-meteo.com/v1/forecast', {
        params: {
          latitude: cityObj.latitude,
          longitude: cityObj.longitude,
          current: 'temperature_2m,relative_humidity_2m,rain,wind_speed_10m',
          hourly: 'temperature_2m,rain',
          forecast_days: 1,
        },
        timeout: 12000,
      });

      const current = res.data?.current;
      return {
        cityId: cityObj.cityId,
        cityName: cityObj.cityName,
        temperature: current?.temperature_2m ?? null,
        humidity: current?.relative_humidity_2m ?? null,
        rainMm: current?.rain ?? 0,
        windSpeedKmh: current?.wind_speed_10m ?? null,
        condition: current?.rain > 0 ? 'Light Rain' : 'Winter Clear/Haze',
        forecastAvailable: Boolean(res.data?.hourly?.time?.length),
        hourly: res.data?.hourly || null,
        timestamp: new Date().toISOString(),
        source: 'Open-Meteo',
        dataType: 'live',
      };
    } catch {
      return {
        cityId: cityObj.cityId,
        cityName: cityObj.cityName,
        temperature: null,
        humidity: null,
        rainMm: null,
        windSpeedKmh: null,
        condition: 'Unable to fetch weather data',
        forecastAvailable: false,
        hourly: null,
        timestamp: new Date().toISOString(),
        source: 'Unable to fetch',
        dataType: 'unavailable',
      };
    }
  },
};
