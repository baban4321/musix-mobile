// Musix Mobile — Backend API (Auth, User, Playlists)
// Uses configurable BASE_URL for deployed backend
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// ⚠️ CONFIGURE THIS: Set your deployed backend URL
const BACKEND_URL = 'https://your-backend-url.com/api';

const backendApi = axios.create({
  baseURL: BACKEND_URL,
  timeout: 15000,
});

// Intercept requests to add JWT token from secure storage
backendApi.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('musix_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn('Failed to get token from SecureStore:', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept responses to handle 401 (expired tokens)
backendApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired, clear it
      try {
        await SecureStore.deleteItemAsync('musix_token');
      } catch (e) {
        // ignore
      }
    }
    return Promise.reject(error);
  }
);

export default backendApi;
