import { createContext, useContext } from 'react';

export type TokenParsed = {
  preferred_username?: string;
  email?: string;
  name?: string;
  realm_access?: {
    roles?: string[];
  };
};

export type AuthContextValue = {
  initialized: boolean;
  authenticated: boolean;
  username?: string;
  email?: string;
  name?: string;
  roles: string[];
  login: () => void;
  logout: () => void;
  hasRealmRole: (role: string) => boolean;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
};
