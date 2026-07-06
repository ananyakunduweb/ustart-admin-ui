import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { getAccessToken, refreshAuthSession, resolveLoginRedirect } from '@/lib/auth-session';
import { ROUTES } from '@/navigation/sidebar/routes';

const LoginWrapper = ({ children }: { children: React.ReactNode }) => {
  const { user, setHasToken } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace(resolveLoginRedirect({ user }));
    }
  }, [router, user]);

  useEffect(() => {
    if (user || getAccessToken()) return;

    let isMounted = true;

    refreshAuthSession()
      .then((accessToken) => {
        if (!isMounted || !accessToken) return;

        setHasToken(accessToken);
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, [router, setHasToken, user]);

  return children;
};

export default LoginWrapper;
