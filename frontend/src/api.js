// frontend/src/api.js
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
    // User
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

    // Rooms
    getRooms: () => request('/rooms'),
    createRoom: (name, description, userId) =>
        request('/rooms', {
        method: 'POST',
        body: JSON.stringify({ name, description, userId }),
        }),
    deleteRoom: (id) =>
        request(`/rooms/${id}`, {
        method: 'DELETE',
        }),

    // Devices
    getDevices: () => request('/devices'),
    createDevice: (name, type, roomId) =>
        request('/devices', {
        method: 'POST',
        body: JSON.stringify({ name, type, roomId }),
        }),
    toggleDevice: (id) =>
        request(`/devices/${id}/toggle`, { method: 'PATCH' }),
    deleteDevice: (id) =>
        request(`/devices/${id}`, {
        method: 'DELETE',
        }),

    // Scenes
    getScenes: () => request('/scenes'),
    applyScene: (id) =>
        request(`/scenes/${id}/apply`, { method: 'POST' }),

    // Schedules
    getSchedules: () => request('/schedules'),

    // Energy
    getEnergySummary: (from, to) => {
        const params = new URLSearchParams();
        if (from) params.append('from', from);
        if (to) params.append('to', to);
        return request(`/energy/summary?${params.toString()}`);
    },
};
