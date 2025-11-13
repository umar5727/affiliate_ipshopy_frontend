const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1';

const getToken = () => {
  return window.localStorage.getItem('ips-affiliate-access-token');
};

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
}

const REFRESH_TOKEN_KEY = 'ips-affiliate-refresh-token';

const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) {
      return null;
    }

    const storedUserRaw = localStorage.getItem('ips-affiliate-user');
    const storedUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;
    const isAdmin = storedUser?.role === 'admin';
    const refreshPath = isAdmin ? '/admin/auth/refresh' : '/auth/refresh';

    const response = await fetch(`${API_BASE_URL}${refreshPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
      credentials: 'include',
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    if (data.success && data.tokens) {
      localStorage.setItem('ips-affiliate-access-token', data.tokens.accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, data.tokens.refreshToken);
      return data.tokens.accessToken;
    }

    return null;
  } catch (error) {
    console.error('Failed to refresh token:', error);
    return null;
  }
};

const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const method: HttpMethod = options.method ?? 'GET';
  const token = getToken();

  const createUrl = () => {
    const url = new URL(`${API_BASE_URL}${path}`);
    if (method === 'GET') {
      url.searchParams.set('_ts', Date.now().toString());
    }
    return url.toString();
  };

  const createHeaders = (authToken?: string) => ({
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    Pragma: 'no-cache',
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    ...options.headers,
  });

  let response = await fetch(createUrl(), {
    method,
    headers: createHeaders(token ?? undefined),
    body: options.body ? JSON.stringify(options.body) : undefined,
    credentials: 'include',
    cache: 'no-store',
  });

  // If 401 and we have a refresh token, try to refresh
  if (response.status === 401 && token && !path.includes('/auth/refresh')) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      // Retry the request with new token
      response = await fetch(createUrl(), {
        method,
        headers: createHeaders(newToken),
        body: options.body ? JSON.stringify(options.body) : undefined,
        credentials: 'include',
        cache: 'no-store',
      });
    }
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message ?? `Request failed: ${response.statusText}`);
  }

  return response.json() as Promise<T>;
};

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body }),
};

