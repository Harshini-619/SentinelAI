import { DEMO_USER } from './sentinelData';

const AUTH_KEY = 'sentinel_auth';

export function login(email, password) {
  if (email === DEMO_USER.email && password === DEMO_USER.password) {
    const session = { ...DEMO_USER, loggedIn: true, loginTime: new Date().toISOString() };
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return session;
  }
  return null;
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
}

export function getSession() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  const s = getSession();
  return !!(s && s.loggedIn);
}