
import { authService } from './firebase.js';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001').replace(/\/$/, '');
const API = `${API_BASE}/api/updater`;
const FEED = `${API}/feed/latest.json`;

async function request(path, options = {}) {
  const idToken = await authService.getIdToken();
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
      ...(options.headers || {})
    }
  });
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
