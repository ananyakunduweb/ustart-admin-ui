/* eslint-disable @typescript-eslint/no-var-requires */

const assert = require('node:assert/strict');
const test = require('node:test');
const storage = new Map<string, string>();
const mockPostCalls: unknown[] = [];
let resolveRefresh: ((value: unknown) => void) | undefined;

const documentState = { cookie: '' };

Object.defineProperty(globalThis, 'document', {
  value: documentState,
  configurable: true,
});

Object.defineProperty(globalThis, 'window', {
  value: {
    location: {
      pathname: '/dashboard',
      assign: () => undefined,
    },
    localStorage: {
      getItem: (key: string) => storage.get(key) || null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  },
  configurable: true,
});

const axios = require('axios');
axios.default.create = () => ({
  post: (...args: unknown[]) => {
    mockPostCalls.push(args);

    return new Promise((resolve) => {
      resolveRefresh = resolve;
    });
  },
  get: (...args: unknown[]) => {
    mockPostCalls.push(args);

    return Promise.resolve({
      data: {
        success: true,
        message: 'Logged out successfully',
        timestamp: '2026-06-11T11:47:08.082Z',
        correlationId: 'd7294acd-21c6-4593-8447-ca56b392b573',
      },
    });
  },
});

process.env.NEXT_PUBLIC_TOKEN_NAME = 'accessToken';
process.env.NEXT_PUBLIC_REFRESH_TOKEN_NAME = 'refreshToken';

const authSession = require('../src/lib/auth-session') as typeof import('../src/lib/auth-session');

const resetAuthState = () => {
  storage.clear();
  mockPostCalls.length = 0;
  documentState.cookie = 'refreshToken=refresh-a';
  authSession.__resetAuthSessionForTests();
};

test('concurrent refresh requests share one backend call and send refreshToken payload', async () => {
  resetAuthState();

  const firstRefresh = authSession.refreshAuthSession();
  const secondRefresh = authSession.refreshAuthSession();

  assert.equal(mockPostCalls.length, 1);
  assert.deepEqual(mockPostCalls[0], [
    'v1/auth/refresh',
    { refreshToken: 'refresh-a' },
  ]);

  resolveRefresh?.({
    data: {
      data: {
        accessToken: 'access-b',
        refreshToken: 'refresh-b',
      },
    },
  });

  assert.equal(await firstRefresh, 'access-b');
  assert.equal(await secondRefresh, 'access-b');
});

test('auth endpoints are excluded from refresh retry decisions', () => {
  assert.equal(authSession.isAuthEndpoint('/api/v1/auth/login'), true);
  assert.equal(authSession.isAuthEndpoint('/api/v1/auth/logout'), true);
  assert.equal(authSession.isAuthEndpoint('/api/v1/auth/forgot-password'), true);
  assert.equal(authSession.isAuthEndpoint('/api/v1/auth/reset-password'), true);
  assert.equal(authSession.isAuthEndpoint('/api/v1/auth/refresh'), true);
  assert.equal(authSession.isAuthEndpoint('/api/v1/users/summary/overview'), false);
});

test('server logout sends bearer token to logout endpoint', async () => {
  resetAuthState();
  authSession.setAuthSession({ accessToken: 'access-a' });

  const response = await authSession.requestServerLogout();

  assert.deepEqual(mockPostCalls[0], [
    'v1/auth/logout',
    {
      headers: {
        Authorization: 'Bearer access-a',
        accept: '*/*',
      },
    },
  ]);
  assert.equal(response?.success, true);
  assert.equal(response?.message, 'Logged out successfully');
});

test('older cross-tab logout event is stale after newer login', () => {
  resetAuthState();
  const oldLogout = { reason: 'logout' as const, timestamp: Date.now() - 10_000 };

  authSession.setAuthSession(
    {
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    },
    { broadcast: true, reason: 'login' },
  );

  assert.equal(authSession.isStaleAuthSessionEvent(oldLogout), true);
});

test('forced password-change sessions resolve to change-password route', () => {
  assert.equal(
    authSession.resolveLoginRedirect({
      user: {
        requiresPasswordChange: true,
      } as never,
    }),
    '/auth/change-password',
  );
  assert.equal(authSession.resolveLoginRedirect({ accessToken: 'ok' }), '/dashboard');
});
