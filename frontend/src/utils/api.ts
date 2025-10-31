export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token') || '';
}

// Lightweight auth guard helper
export function requireAuth(): string {
  const token = getToken();
  if (!token) throw new Error('AUTH_REQUIRED');
  return token;
}

export async function api<T>(path: string, options: { method?: HttpMethod; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const { method = 'GET', body, auth = false } = options;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    if (res.status === 401) {
      // Bubble a special error to allow redirecting to login
      const err: any = new Error('UNAUTHORIZED');
      err.status = 401;
      throw err;
    }
    throw new Error(`API ${method} ${path} failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

export type Page<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};





