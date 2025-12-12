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
    throw new Error(error.message || 'API 요청 중 오류가 발생했습니다.');
  }
  return res.json();
}

export const api = {
  // 사용자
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

  // 방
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

  // 디바이스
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

  // 씬
  getScenes: () => request('/scenes'),
  applyScene: (id) =>
    request(`/scenes/${id}/apply`, { method: 'POST' }),

  // 스케줄
  getSchedules: () => request('/schedules'),

  // 에너지
  getEnergySummary: (from, to) => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    return request(`/energy/summary?${params.toString()}`);
  },
};
