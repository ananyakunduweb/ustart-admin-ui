import axios from 'axios';
import { destroyCookie, parseCookies, setCookie } from 'nookies';

import { baseUrlApi, endpoints } from '@/api/endpoints/endpoints';
import { TAuthModel } from '@/api/hooks/auth/schema';

type AuthSession = {
  accessToken?: string | null;
  refreshToken?: string | null;
  user?: TAuthModel['IUserData'] | null;
};

export type AuthSessionEventReason = 'login' | 'refresh' | 'logout' | 'session-expired';

export type AuthSessionEvent = {
  reason: AuthSessionEventReason;
  timestamp: number;
};

export type AuthSessionSnapshot = {
  accessToken: string | null;
  refreshToken: string | null;
  sessionUpdatedAt: number;
};

export const AUTH_SESSION_EVENT_STORAGE_KEY = 'ustart_admin_auth_event';
export const AUTH_SESSION_UPDATED_STORAGE_KEY = 'ustart_admin_auth_session_updated_at';

let oauthAppAccessToken: string | null = null;
let inMemoryAuthSessionUpdatedAt = 0;
let refreshPromise: Promise<string | null> | null = null;

const refreshClient = axios.create({
  baseURL: baseUrlApi,
});

const isBrowser = () => typeof window !== 'undefined';

export const getAccessTokenName = () => process.env.NEXT_PUBLIC_TOKEN_NAME || 'accessToken';
export const getRefreshTokenName = () =>
  process.env.NEXT_PUBLIC_REFRESH_TOKEN_NAME || 'refreshToken';

export const setOAuthAppAccessToken = (_accessToken: typeof oauthAppAccessToken) => {
  oauthAppAccessToken = _accessToken;
};

export const getOAuthAppAccessToken = () => oauthAppAccessToken;

export const getAccessToken = () => {
  const cookies = parseCookies();

  return getOAuthAppAccessToken() || cookies[getAccessTokenName()] || null;
};

export const getRefreshToken = () => {
  const cookies = parseCookies();

  return cookies[getRefreshTokenName()] || null;
};

export const getAuthSessionUpdatedAt = () => {
  if (isBrowser()) {
    const storedValue = Number(window.localStorage.getItem(AUTH_SESSION_UPDATED_STORAGE_KEY));

    if (Number.isFinite(storedValue) && storedValue > inMemoryAuthSessionUpdatedAt) {
      inMemoryAuthSessionUpdatedAt = storedValue;
    }
  }

  return inMemoryAuthSessionUpdatedAt;
};

const markAuthSessionUpdated = () => {
  const timestamp = Date.now();
  inMemoryAuthSessionUpdatedAt = timestamp;

  if (isBrowser()) {
    window.localStorage.setItem(AUTH_SESSION_UPDATED_STORAGE_KEY, String(timestamp));
  }

  return timestamp;
};

const broadcastAuthSessionEvent = (event: AuthSessionEvent) => {
  if (!isBrowser()) return;

  window.localStorage.setItem(AUTH_SESSION_EVENT_STORAGE_KEY, JSON.stringify(event));
};

export const isStaleAuthSessionEvent = (event: AuthSessionEvent) =>
  event.timestamp < getAuthSessionUpdatedAt();

export const getAuthSessionSnapshot = (): AuthSessionSnapshot => ({
  accessToken: getAccessToken(),
  refreshToken: getRefreshToken(),
  sessionUpdatedAt: getAuthSessionUpdatedAt(),
});

export const hasAuthSessionChanged = (snapshot: AuthSessionSnapshot) => {
  const currentSnapshot = getAuthSessionSnapshot();

  return (
    currentSnapshot.accessToken !== snapshot.accessToken ||
    currentSnapshot.refreshToken !== snapshot.refreshToken ||
    currentSnapshot.sessionUpdatedAt > snapshot.sessionUpdatedAt
  );
};

export const setAuthSession = (
  session: AuthSession,
  options: { broadcast?: boolean; reason?: AuthSessionEventReason } = {},
) => {
  const accessToken = session.accessToken || null;
  const refreshToken = session.refreshToken || null;

  if (accessToken) {
    setCookie(null, getAccessTokenName(), accessToken, {
      path: '/',
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
    });
    setOAuthAppAccessToken(accessToken);
  }

  if (refreshToken) {
    setCookie(null, getRefreshTokenName(), refreshToken, {
      path: '/',
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
    });
  }

  const timestamp = markAuthSessionUpdated();

  if (options.broadcast) {
    broadcastAuthSessionEvent({
      reason: options.reason || 'login',
      timestamp,
    });
  }

  return timestamp;
};

export const clearAuthSession = (
  options: {
    broadcast?: boolean;
    reason?: Exclude<AuthSessionEventReason, 'login' | 'refresh'>;
  } = {},
) => {
  destroyCookie(null, getAccessTokenName(), { path: '/' });
  destroyCookie(null, getRefreshTokenName(), { path: '/' });
  setOAuthAppAccessToken(null);

  const timestamp = markAuthSessionUpdated();

  if (options.broadcast) {
    broadcastAuthSessionEvent({
      reason: options.reason || 'logout',
      timestamp,
    });
  }

  return timestamp;
};

export const requestServerLogout = async () => {
  const accessToken = getAccessToken();

  if (!accessToken) return null;

  const response = await refreshClient.get(endpoints.auth.logout, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      accept: '*/*',
    },
  });

  return response.data as {
    success: boolean;
    message: string;
    timestamp: string;
    correlationId: string;
  };
};

export const isAuthEndpoint = (url?: string) => {
  if (!url) return false;

  const authEndpoints = [
    endpoints.auth.login,
    endpoints.auth.logout,
    endpoints.auth.forgot,
    endpoints.auth.reset,
    endpoints.auth.refresh,
  ].filter(Boolean);

  return authEndpoints.some((endpoint) => url.includes(endpoint));
};

export const refreshAuthSession = async () => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = getRefreshToken();

    if (!refreshToken) return null;

    const response = await refreshClient.post(endpoints.auth.refresh, {
      refreshToken,
    });
    const session = response.data?.data as AuthSession | undefined;
    const newAccessToken = session?.accessToken || null;

    if (!newAccessToken) return null;

    setAuthSession(
      {
        accessToken: newAccessToken,
        refreshToken: session?.refreshToken || refreshToken,
        user: session?.user,
      },
      { broadcast: true, reason: 'refresh' },
    );

    return newAccessToken;
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};

export const subscribeToAuthSessionEvents = (listener: (event: AuthSessionEvent) => void) => {
  if (!isBrowser()) return () => undefined;

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== AUTH_SESSION_EVENT_STORAGE_KEY || !event.newValue) return;

    try {
      listener(JSON.parse(event.newValue) as AuthSessionEvent);
    } catch {
      // Ignore malformed events from manual storage edits.
    }
  };

  window.addEventListener('storage', handleStorage);

  return () => window.removeEventListener('storage', handleStorage);
};

const hasTrueFlag = (value: unknown, keys: string[]) => {
  if (!value || typeof value !== 'object') return false;

  const record = value as Record<string, unknown>;

  return keys.some((key) => record[key] === true);
};

const hasFalseFlag = (value: unknown, keys: string[]) => {
  if (!value || typeof value !== 'object') return false;

  const record = value as Record<string, unknown>;

  return keys.some((key) => record[key] === false);
};

export const requiresPasswordChange = (session?: Partial<AuthSession> | null) => {
  const flagSources = [session, session?.user];
  const trueFlagKeys = [
    'requiresPasswordChange',
    'forcePasswordChange',
    'mustChangePassword',
    'isTemporaryPassword',
  ];
  const falseFlagKeys = ['isPasswordChanged', 'passwordChanged'];

  return flagSources.some(
    (source) => hasTrueFlag(source, trueFlagKeys) || hasFalseFlag(source, falseFlagKeys),
  );
};

export const resolveLoginRedirect = (session?: Partial<AuthSession> | null) => {
  if (requiresPasswordChange(session)) {
    return '/auth/change-password';
  }

  return '/dashboard';
};

export const redirectToLogin = () => {
  if (isBrowser() && window.location.pathname !== '/auth/login') {
    window.location.assign('/auth/login');
  }
};

export const __resetAuthSessionForTests = () => {
  oauthAppAccessToken = null;
  inMemoryAuthSessionUpdatedAt = 0;
  refreshPromise = null;
};
