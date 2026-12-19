const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const KEY = 'token';

export const tokenStore = {
  get: () => {
    try { return localStorage.getItem(KEY); } catch { return null; }
  },
  set: (t) => {
    try { localStorage.setItem(KEY, t); } catch { /* storage unavailable */ }
  },
  clear: () => {
    try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  },
};

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function api(path, { method = 'GET', body, params } = {}) {
  const token = tokenStore.get();
  const query = params
    ? '?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null))
    : '';

  let res;
  try {
    res = await fetch(`${BASE}${path}${query}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Network error. Check your connection.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) {
      tokenStore.clear();
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    throw new ApiError(res.status, data.error || 'Request failed');
  }
  return data;
}