/**
 * Auth del lado del cliente (token en localStorage).
 */
const API = () => window.KITTY_API_URL || 'http://localhost:3001';
const KEY = 'kitty-auth';

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export function setSession({ user, token }) {
  localStorage.setItem(KEY, JSON.stringify({ user, token }));
  window.dispatchEvent(new Event('kitty-auth'));
}

export function clearSession() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event('kitty-auth'));
}

export function getToken() {
  return getSession()?.token || null;
}

export function getUser() {
  return getSession()?.user || null;
}

export function isAdmin() {
  return getUser()?.role === 'admin';
}

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`${API()}${path}`, { ...options, headers });
  } catch (err) {
    throw new Error(
      `No se pudo conectar con el backend (${API()}). ` +
      `Abrí una terminal, andá a la carpeta Backend y ejecutá: npm install && npm start`
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error HTTP ${res.status}`);
  return data;
}

export async function login(email, password) {
  const data = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  setSession(data);
  return data.user;
}

export async function register(email, password, name) {
  const data = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, name })
  });
  setSession(data);
  return data.user;
}

export async function fetchMe() {
  if (!getToken()) return null;
  try {
    const data = await api('/api/auth/me');
    const s = getSession();
    setSession({ user: data.user, token: s.token });
    return data.user;
  } catch {
    clearSession();
    return null;
  }
}

export { api };
