'use client';
import { useRouter } from 'next/navigation';
import { createContext, ReactNode, useEffect, useState } from 'react';

import { AuthValuesType } from './types';

import { TAuthModel } from '@/api/hooks/auth/schema';
import {
  clearAuthSession,
  getAccessToken,
  isStaleAuthSessionEvent,
  requestServerLogout,
  setOAuthAppAccessToken,
  subscribeToAuthSessionEvents,
} from '@/lib/auth-session';
import { ROUTES } from '@/navigation/sidebar/routes';

const defaultProvider: AuthValuesType = {
  user: null,
  isLoading: false,
  setUser: () => null,
  setHasToken: () => null,

  logout: () => Promise.resolve(),
};

const AuthContext = createContext(defaultProvider);

type Props = {
  children: ReactNode;
};

const AuthProvider = ({ children }: Props) => {
  const [user, setUser] = useState<TAuthModel['IUserData'] | null>(null);
  const [hasToken, setHasToken] = useState<string | null>(getAccessToken());
  const handleLogout = async () => {
    try {
      await requestServerLogout();
    } catch {
      // Local logout must still complete if the server session is already gone.
    }

    clearAuthSession({ broadcast: true, reason: 'logout' });
    setUser(null);
    setHasToken(null);
    router.push(ROUTES.auth.login);
  };

  const router = useRouter();

  useEffect(() => {
    return subscribeToAuthSessionEvents((event) => {
      if (isStaleAuthSessionEvent(event)) return;

      if (event.reason === 'login' || event.reason === 'refresh') {
        setHasToken(getAccessToken());
        return;
      }

      setOAuthAppAccessToken(null);
      setUser(null);
      setHasToken(null);
      router.push(ROUTES.auth.login);
    });
  }, [router]);

  const values = {
    user,
    isLoading: false,
    setUser,
    logout: handleLogout,
    setHasToken,
  };

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>;
};

export { AuthContext, AuthProvider };
