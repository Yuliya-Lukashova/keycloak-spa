import { type ReactNode, useEffect, useMemo, useState } from 'react';

import { keycloak } from './keycloak';
import { AuthContext, type AuthContextValue, type TokenParsed } from './auth-context';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [initialized, setInitialized] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [tokenParsed, setTokenParsed] = useState<TokenParsed | undefined>();

  useEffect(() => {
    keycloak
      .init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        flow: 'standard',
        checkLoginIframe: false,
      })
      .then((isAuthenticated) => {
        setAuthenticated(isAuthenticated);
        setTokenParsed(keycloak.tokenParsed as TokenParsed | undefined);
      })
      .catch(() => {
        setAuthenticated(false);
        setTokenParsed(undefined);
      })
      .finally(() => {
        setInitialized(true);
      });
  }, []);

  useEffect(() => {
    if (!authenticated) return;

    const intervalId = window.setInterval(() => {
      keycloak
        .updateToken(30)
        .then((refreshed) => {
          if (refreshed) {
            setTokenParsed(keycloak.tokenParsed as TokenParsed | undefined);
          }
        })
        .catch(() => {
          keycloak.logout();
        });
    }, 10000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [authenticated]);

  const value = useMemo<AuthContextValue>(
    () => ({
      initialized,
      authenticated,
      username: tokenParsed?.preferred_username,
      email: tokenParsed?.email,
      name: tokenParsed?.name,
      roles: tokenParsed?.realm_access?.roles ?? [],
      login: () => keycloak.login(),
      logout: () => keycloak.logout(),
      hasRealmRole: (role: string) => keycloak.hasRealmRole(role),
    }),
    [initialized, authenticated, tokenParsed],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
