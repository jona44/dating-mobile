import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import { APP_VARIANT } from '@/constants/theme';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { authEvents } from './authEvents';

// Queue for failed requests during token refresh
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });

    failedQueue = [];
};

// In Expo, EXPO_PUBLIC_ variables are automatically loaded
const getBaseUrl = () => {
    // Handle Web platform specifically
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        return `http://${hostname}:8000/api/`;
    }

    // In development with Metro, dynamically get the IP of the computer running Metro
    // This prevents stale IP errors when DHCP reassigns the local workstation IP
    const hostUri = Constants.expoConfig?.hostUri 
        || (Constants as any).manifest2?.extra?.expoClient?.hostUri 
        || (Constants as any).manifest?.debuggerHost;
    const localhost = hostUri?.split(':')[0];

    if (__DEV__ && localhost && localhost !== 'localhost') {
        return `http://${localhost}:8000/api/`;
    }

    if (process.env.EXPO_PUBLIC_API_URL) {
        const url = process.env.EXPO_PUBLIC_API_URL;
        return url.endsWith('/') ? url : `${url}/`;
    }

    if (localhost) {
        return `http://${localhost}:8000/api/`;
    }

    // Fallback: LAN IP of development machine
    return 'http://10.66.27.209:8000/api/';
};

const apiBaseUrl = getBaseUrl();
console.log('API Base URL:', apiBaseUrl);

const api = axios.create({
    baseURL: apiBaseUrl,
    headers: {
        'Content-Type': 'application/json',
        'X-App-Variant': APP_VARIANT,
    },
});

// Interceptor to add auth token
api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Log detailed error information for debugging
        // Skip logging for expected validation errors (4xx client errors)
        if (error.response?.status && error.response.status >= 500) {
            console.error('API Error:', error.message, error.config?.url);
            if (error.response?.data) {
                console.error('Error Data:', JSON.stringify(error.response.data, null, 2));
            }
        }

        // Don't attempt token refresh for auth endpoints (login, register, logout, refresh)
        const authEndpoints = ['auth/token/', 'auth/register/', 'auth/logout/', 'auth/token/refresh/', 'auth/phone/send-otp/', 'auth/phone/verify-otp/'];
        const isAuthEndpoint = authEndpoints.some(endpoint => originalRequest.url?.includes(endpoint));

        // Handle 401 Unauthorized - but not for auth endpoints
        if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
            if (isRefreshing) {
                return new Promise(function (resolve, reject) {
                    failedQueue.push({ resolve, reject });
                }).then(token => {
                    originalRequest.headers['Authorization'] = 'Bearer ' + token;
                    return api(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const refreshToken = await AsyncStorage.getItem('refresh_token');

                if (!refreshToken) {
                    throw new Error('No refresh token available');
                }

                const response = await axios.post(`${apiBaseUrl}auth/token/refresh/`, {
                    refresh: refreshToken
                });

                if (response.status === 200) {
                    const { access, refresh } = response.data;

                    await AsyncStorage.setItem('access_token', access);
                    if (refresh) {
                        await AsyncStorage.setItem('refresh_token', refresh);
                    }

                    api.defaults.headers.common['Authorization'] = 'Bearer ' + access;
                    originalRequest.headers['Authorization'] = 'Bearer ' + access;

                    processQueue(null, access);
                    return api(originalRequest);
                }
            } catch (refreshError) {
                processQueue(refreshError, null);
                // Refresh failed - clean up and logout
                await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user_id']);
                authEvents.emit('logout');
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

// ── Phone OTP Auth ──────────────────────────────────────────────
export const sendPhoneOtp = async (phoneNumber: string) => {
  const response = await api.post('auth/phone/send-otp/', {
    phone_number: phoneNumber,
  });
  return response.data; // { detail, expires_in }
};

export const verifyPhoneOtp = async (phoneNumber: string, otp: string) => {
  const response = await api.post('auth/phone/verify-otp/', {
    phone_number: phoneNumber,
    otp: otp,
  });
  return response.data; // { access, refresh, user_id, created }
};

export default api;
