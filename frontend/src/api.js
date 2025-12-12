const API_BASE = '/restapi/api';

async function request(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message || 'API Error');
  }
  return res.json();
}

export const api = {
  login: (email, password) =>
    request('/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (email, password, name) =>
    request('/users/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }),
  getRooms: () => request('/rooms'),
  getDevices: () => request('/devices'),
  toggleDevice: (id) =>
    request(`/devices/${id}/toggle`, { method: 'PATCH' }),
  getScenes: () => request('/scenes'),
  applyScene: (id) =>
    request(`/scenes/${id}/apply`, { method: 'POST' }),
  getSchedules: () => request('/schedules'),
  getEnergySummary: (from, to) => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    return request(`/energy/summary?${params.toString()}`);
  },
  createRoom: (name, description, userId) =>
    request('/rooms', {
      method: 'POST',
      body: JSON.stringify({ name, description, userId }),
    }),
};
