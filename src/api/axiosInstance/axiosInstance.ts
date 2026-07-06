import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { toast } from 'sonner';

import { sanitizePayload } from '@/@core/utils/sanitizePayload';
import { baseUrlApi } from '@/api/endpoints/endpoints';
import {
  clearAuthSession,
  getAccessToken,
  getAuthSessionSnapshot,
  getOAuthAppAccessToken,
  hasAuthSessionChanged,
  isAuthEndpoint,
  refreshAuthSession,
  redirectToLogin,
  setOAuthAppAccessToken,
} from '@/lib/auth-session';
import { TCommonSchema } from '@/types/common/common.schema';

const axiosInstance = axios.create({
  baseURL: baseUrlApi,
});

export { getOAuthAppAccessToken, setOAuthAppAccessToken };

axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const _token = getAccessToken();

  if (_token && config.headers) {
    config.headers['Authorization'] = `Bearer ${_token}`;
  }
  if (config.data && typeof config.data === 'object') {
    config.data = sanitizePayload(config.data);
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<TCommonSchema['BaseApiErrorResponse']>) => {
    if (!error.config) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true;
      const snapshot = getAuthSessionSnapshot();

      try {
        const newAccessToken = await refreshAuthSession();

        if (newAccessToken) {
          originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
          return axiosInstance(originalRequest);
        }
      } catch {
        if (!hasAuthSessionChanged(snapshot)) {
          clearAuthSession({ broadcast: true, reason: 'session-expired' });
          redirectToLogin();
        }
      }

      const newestAccessToken = getAccessToken();

      if (newestAccessToken && hasAuthSessionChanged(snapshot)) {
        originalRequest.headers = originalRequest.headers || {};
        const newAccessToken = newestAccessToken;
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      }
    }

    const apiError = error.response?.data;
    const message =
      (typeof apiError?.message === 'string'
        ? apiError?.message
        : (apiError?.message as unknown as { message?: string })?.message) ||
      'Something went wrong';

    if (message) {
      const capitalizeMessage = message.charAt(0).toUpperCase() + message.slice(1);
      toast.error(capitalizeMessage);
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
