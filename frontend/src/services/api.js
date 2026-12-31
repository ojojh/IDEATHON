/**
 * CampusConnect · PEC Chandigarh — Unified REST API Client
 * Connects directly to backend/server.js via Vite proxy (/api -> localhost:5000).
 */

const TOKEN_KEY = 'cc_pec_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : {};

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  // Health
  health: () => request('/health'),

  // Auth
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/user/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Announcements
  getAnnouncements: () => request('/announcements'),
  createAnnouncement: (payload) =>
    request('/announcements', { method: 'POST', body: JSON.stringify(payload) }),
  updateAnnouncement: (id, payload) =>
    request(`/announcements/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAnnouncement: (id) =>
    request(`/announcements/${id}`, { method: 'DELETE' }),
  uploadPoster: (payload) =>
    request('/upload-poster', { method: 'POST', body: JSON.stringify(payload) }),

  // Schedules
  getSchedules: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/schedules${qs ? `?${qs}` : ''}`);
  },
  createSchedule: (payload) =>
    request('/schedules', { method: 'POST', body: JSON.stringify(payload) }),
  updateSchedule: (id, payload) =>
    request(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSchedule: (id) =>
    request(`/schedules/${id}`, { method: 'DELETE' }),

  // Smart Notifications
  getNotifications: () => request('/notifications'),
  markNotificationsRead: () =>
    request('/notifications/mark-read', { method: 'POST' }),

  // Admin Access & RBAC (Unlimited Admins + CR Grants)
  getAccessList: () => request('/admin/access-list'),
  grantCr: (payload) =>
    request('/admin/grant-cr', { method: 'POST', body: JSON.stringify(payload) }),
  revokeCr: (email) =>
    request('/admin/revoke-cr', { method: 'POST', body: JSON.stringify({ email }) }),
  addTeacher: (payload) =>
    request('/admin/add-teacher', { method: 'POST', body: JSON.stringify(payload) }),
  removeTeacher: (id) =>
    request(`/admin/teachers/${id}`, { method: 'DELETE' }),
};
