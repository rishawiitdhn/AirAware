import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { airAwareApi } from '../services/api';
import toast from 'react-hot-toast';

const AirAwareContext = createContext(null);

export const AVAILABLE_CITIES = [
  { id: 'dhanbad', name: 'Dhanbad', state: 'Jharkhand', lat: 23.7957, lon: 86.4304 },
  { id: 'delhi', name: 'New Delhi', state: 'Delhi', lat: 28.6139, lon: 77.209 },
  { id: 'patna', name: 'Patna', state: 'Bihar', lat: 25.5941, lon: 85.1376 },
  { id: 'ranchi', name: 'Ranchi', state: 'Jharkhand', lat: 23.3441, lon: 85.3096 },
  { id: 'kolkata', name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lon: 88.3639 },
  { id: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lon: 77.5946 },
];

export function AirAwareProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState('dhanbad');
  const [currentAqi, setCurrentAqi] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const fetchCityData = useCallback(async (cityId = selectedCity, showToast = false) => {
    setLoading(true);
    setError(null);
    try {
      const [aqiRes, compareRes, recRes, weatherRes] = await Promise.all([
        airAwareApi.getCurrentAqi(cityId),
        airAwareApi.compareGrounds(cityId),
        airAwareApi.getRecommendations(cityId),
        airAwareApi.getWeather(cityId),
      ]);

      setCurrentAqi(aqiRes.data);
      setComparisonData(compareRes.data);
      setRecommendation(recRes.data);
      setWeather(weatherRes.data);
      setLastRefreshed(new Date().toISOString());

      if (showToast) {
        toast.success(`Updated readings for ${aqiRes.data?.cityName || cityId}`);
      }
    } catch (err) {
      setCurrentAqi(null);
      setComparisonData(null);
      setRecommendation(null);
      setWeather(null);
      setError(err.message);
      toast.error(err.message || 'Failed to load AirAware data');
    } finally {
      setLoading(false);
    }
  }, [selectedCity]);

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await airAwareApi.getAlerts();
      setAlerts(res.data || []);
    } catch {
      // Non-blocking for initial load
    }
  }, []);

  useEffect(() => {
    fetchCityData(selectedCity);
  }, [selectedCity, fetchCityData]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // Check in-app alerts against current readings
  const activeTriggeredAlerts = alerts.filter((alert) => {
    if (!alert.enabled) return false;
    if (alert.locationId === selectedCity && currentAqi?.aqi != null) {
      return currentAqi.aqi >= alert.threshold;
    }
    const matchedGround = comparisonData?.grounds?.find((g) => g.locationId === alert.locationId);
    if (matchedGround?.aqi != null) {
      return matchedGround.aqi >= alert.threshold;
    }
    return false;
  });

  const useCurrentGpsLocation = useCallback(() => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lon = Number(pos.coords.longitude.toFixed(5));
        setSelectedCity(`geo:${lat},${lon}`);
        setGpsLoading(false);
        toast.success('Using your current GPS location');
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          toast.error('Location permission denied. Please allow GPS access or search a city.');
        } else {
          toast.error('Unable to determine your GPS location. Please try again.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  const value = {
    selectedCity,
    setSelectedCity,
    useCurrentGpsLocation,
    gpsLoading,
    currentAqi,
    comparisonData,
    recommendation,
    weather,
    alerts,
    setAlerts,
    activeTriggeredAlerts,
    loading,
    error,
    lastRefreshed,
    refreshData: () => fetchCityData(selectedCity, true),
    fetchAlerts,
    isDemoMode:
      currentAqi?.dataType === 'demo' ||
      comparisonData?.dataType === 'demo',
  };

  return <AirAwareContext.Provider value={value}>{children}</AirAwareContext.Provider>;
}

export function useAirAware() {
  const ctx = useContext(AirAwareContext);
  if (!ctx) throw new Error('useAirAware must be used within AirAwareProvider');
  return ctx;
}
