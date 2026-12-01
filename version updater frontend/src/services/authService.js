const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001').replace(/\/$/, '');
const CACHE_KEY = 'agentic_harness_updater_session';

async function authRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}/auth${path}`, {
    credentials: 'include',
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || `Authentication failed (${response.status})`);
  return data;
}

function normalize(user) {
  if (!user) return null;
  return { ...user, uid: user.id, role: 'Administrator' };
}

export const authService = {
  async getSession() {
    try {
      const user = normalize(await authRequest('/user'));
      if (user) localStorage.setItem(CACHE_KEY, JSON.stringify(user));
      return user;
    } catch {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
  },
  async signIn(email, password) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())) {
      throw new Error('Please enter a valid administrator email address.');
    }
    if (String(password || '').length < 10) {
      throw new Error('Password must contain at least 10 characters.');
    }
    const user = normalize(await authRequest('/login', {
      method: 'POST',
      body: JSON.stringify({ email: String(email).trim(), password: String(password) })
    }));
    localStorage.setItem(CACHE_KEY, JSON.stringify(user));
    return user;
  },
  async signOut() {
    try { await authRequest('/logout', { method: 'POST', body: '{}' }); }
    finally { localStorage.removeItem(CACHE_KEY); }
  }
};