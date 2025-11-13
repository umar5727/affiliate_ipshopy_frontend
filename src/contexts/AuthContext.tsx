import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { authApi } from '../api/auth';
import { adminAuthApi } from '../api/adminAuth';

export interface User {
  id: number;
  name: string;
  mobileNumber: string;
  role: 'affiliate' | 'admin';
  status: 'active' | 'pending' | 'suspended';
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (mobileNumber: string, otp: string, registrationData?: RegistrationData) => Promise<User>;
  requestOtp: (mobileNumber: string) => Promise<void>;
  requestAdminOtp: (mobileNumber: string) => Promise<void>;
  logout: () => void;
  refreshAccessToken: () => Promise<void>;
  updateUser: (partial: Partial<User>) => void;
  loginAdmin: (mobileNumber: string, otp: string) => Promise<User>;
}

interface RegistrationData {
  name: string;
  channelLink?: string;
  appLink?: string;
  websiteLink?: string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

const TOKEN_KEY = 'ips-affiliate-access-token';
const REFRESH_TOKEN_KEY = 'ips-affiliate-refresh-token';
const USER_KEY = 'ips-affiliate-user';
const EXPIRES_AT_KEY = 'ips-affiliate-token-expires';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTimeoutRef = useRef<number | null>(null);
  const refreshFnRef = useRef<(() => Promise<void>) | null>(null);

  const clearRefreshTimer = useCallback(() => {
    if (refreshTimeoutRef.current) {
      window.clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }
  }, []);

  const logout = useCallback(() => {
    clearRefreshTimer();
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(EXPIRES_AT_KEY);
    setUser(null);
  }, [clearRefreshTimer]);

  const updateUser = useCallback((partial: Partial<User>) => {
    setUser((previous) => {
      const next = previous ? { ...previous, ...partial } : (partial as User);
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const scheduleRefresh = useCallback(
    (expiresInSeconds: number) => {
      clearRefreshTimer();
      const refreshInMs = Math.max(expiresInSeconds * 1000 - 60 * 1000, 60 * 1000); // refresh 1 min before expiry
      refreshTimeoutRef.current = window.setTimeout(() => {
        if (refreshFnRef.current) {
          refreshFnRef.current()
            .catch((error) => {
            console.error('Token refresh failed', error);
            });
        }
      }, refreshInMs);
    },
    [clearRefreshTimer],
  );

  const persistSession = useCallback(
    (
      tokens: { accessToken: string; refreshToken: string; expiresIn: number },
      nextUser?: User,
    ) => {
      localStorage.setItem(TOKEN_KEY, tokens.accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
      localStorage.setItem(
        EXPIRES_AT_KEY,
        (Date.now() + tokens.expiresIn * 1000).toString(),
      );
      if (nextUser) {
        setUser(nextUser);
        localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      }
      scheduleRefresh(tokens.expiresIn);
    },
    [scheduleRefresh],
  );

  const refreshAccessToken = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
      if (!refreshToken) {
        return;
      }

      const storedUserRaw = localStorage.getItem(USER_KEY);
      const parsedUser = storedUserRaw ? (JSON.parse(storedUserRaw) as User) : null;

      if (parsedUser?.role === 'admin') {
        const response = await adminAuthApi.refreshToken(refreshToken);
        persistSession(response.tokens, response.admin);
      } else {
        const tokens = await authApi.refreshToken(refreshToken);
        persistSession(tokens, parsedUser ?? undefined);
      }
    } catch (error) {
      logout();
      throw error;
    }
  }, [logout, persistSession]);

  refreshFnRef.current = refreshAccessToken;

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = localStorage.getItem(USER_KEY);
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedRefresh = localStorage.getItem(REFRESH_TOKEN_KEY);
        const storedExpiry = localStorage.getItem(EXPIRES_AT_KEY);

        if (storedUser && storedToken) {
          const parsedUser: User = JSON.parse(storedUser);
          setUser(parsedUser);

          if (storedExpiry) {
            const remaining = parseInt(storedExpiry, 10) - Date.now();
            if (remaining > 60 * 1000) {
              scheduleRefresh(remaining / 1000);
            } else if (storedRefresh) {
              await refreshAccessToken().catch(() => {});
            }
          }
        } else if (storedRefresh) {
          await refreshAccessToken().catch(() => {});
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    return () => {
      clearRefreshTimer();
    };
  }, [clearRefreshTimer, logout, refreshAccessToken, scheduleRefresh]);

  const requestOtp = async (mobileNumber: string) => {
    await authApi.requestOtp(mobileNumber);
  };

  const requestAdminOtp = async (mobileNumber: string) => {
    await adminAuthApi.requestOtp(mobileNumber);
  };

  const login = async (mobileNumber: string, otp: string, registrationData?: RegistrationData): Promise<User> => {
    const response = await authApi.verifyOtp(mobileNumber, otp, registrationData);
    persistSession(response.tokens, response.user);
    return response.user;
  };

  const loginAdmin = async (mobileNumber: string, otp: string): Promise<User> => {
    const response = await adminAuthApi.verifyOtp(mobileNumber, otp);
    persistSession(response.tokens, response.admin);
    return response.admin;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        requestOtp,
        requestAdminOtp,
        logout,
        refreshAccessToken,
        updateUser,
        loginAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

