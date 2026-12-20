import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Network error while communicating with AirAware API';
    return Promise.reject(new Error(message));
  }
);

export const airAwareApi = {
  getHealth: () => apiClient.get('/api/health'),
  searchLocations: (q) => apiClient.get('/api/locations/search', { params: { q } }),
  getLocations: (params = {}) => apiClient.get('/api/locations', { params }),
  getGrounds: (params = {}) => apiClient.get('/api/grounds', { params }),
  getCurrentAqi: (location = 'dhanbad') =>
    apiClient.get('/api/aqi/current', { params: { location } }),
  getAqiHistory: (location = 'dhanbad', range = '7d') =>
    apiClient.get('/api/aqi/history', { params: { location, range } }),
  compareGrounds: (city = 'dhanbad') =>
    apiClient.get('/api/grounds/compare', { params: { city } }),
  getRecommendations: (city = 'dhanbad') =>
    apiClient.get('/api/recommendations', { params: { city } }),
  getWeather: (location = 'dhanbad') =>
    apiClient.get('/api/weather', { params: { location } }),
  getAlerts: () => apiClient.get('/api/alerts'),
  createAlert: (payload) => apiClient.post('/api/alerts', payload),
  toggleAlert: (id, enabled) => apiClient.patch(`/api/alerts/${id}`, { enabled }),
  deleteAlert: (id) => apiClient.delete(`/api/alerts/${id}`),
};

export default apiClient;
