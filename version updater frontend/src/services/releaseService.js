
import { authService } from './firebase.js';

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:3001' : '')
).replace(/\/$/, '');
const API = `${API_BASE}/api/updater`;
const FEED = `${API}/feed/latest.json`;

async function request(path, options = {}) {
  if (!API_BASE) {
    throw new Error('Updater API is not configured. Set VITE_API_BASE_URL to the deployed backend URL and rebuild the portal.');
  }

  const idToken = await authService.getIdToken();
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
        ...(options.headers || {})
      }
    });
  } catch {
    throw new Error(`Could not reach the updater API at ${API_BASE}. Check VITE_API_BASE_URL and the backend CORS configuration.`);
  }
  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const releaseService = {
  getFeedEndpoint() { return FEED; },
  async fetchState() { return request('/state'); },
  async publishRelease(payload) {
    return request('/releases', { method: 'POST', body: JSON.stringify(payload) });
  },
  async promoteRelease(key) {
    return request(`/releases/${encodeURIComponent(key)}/promote`, { method: 'POST', body: '{}' });
  },
  async deleteHistoryEntry(key) {
    const result = await request(`/releases/${encodeURIComponent(key)}`, { method: 'DELETE' });
    return result.history;
  },
  async clearHistory() {
    const result = await request('/history', { method: 'DELETE' });
    return result.history;
  },
  async simulateUpdate(installedVersion, remoteVersion) {
    return request('/simulate', {
      method: 'POST',
      body: JSON.stringify({ installedVersion, remoteVersion })
    });
  }
};
