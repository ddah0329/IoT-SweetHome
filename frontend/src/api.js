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

  // 센서
  getSensors: () => request('/sensors'),

  // 센서 생성: 이제 unit/min/max/value는 백엔드가 자동 처리
  createSensor: (type, deviceId) =>
    request('/sensors', {
      method: 'POST',
      body: JSON.stringify({ type, deviceId }),
    }),

  updateSensorValue: (id, value) =>
    request(`/sensors/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ value }),
    }),

  toggleSensor: (id) =>
    request(`/sensors/${id}/toggle`, {
      method: 'PATCH',
    }),

  deleteSensor: (id) =>
    request(`/sensors/${id}`, {
      method: 'DELETE',
    }),

  // 씬
  getScenes: () => request('/scenes'),
  createScene: (name, description, configJson, userId) =>
    request('/scenes', {
      method: 'POST',
      body: JSON.stringify({ name, description, configJson, userId }),
    }),
  deleteScene: (id) =>
    request(`/scenes/${id}`, {
      method: 'DELETE',
    }),
  applyScene: (id) =>
    request(`/scenes/${id}/apply`, { method: 'POST' }),

  // 스케줄
  getSchedules: () => request('/schedules'),
  createSchedule: (name, cron, action, roomId) =>
    request('/schedules', {
      method: 'POST',
      body: JSON.stringify({ name, cron, action, roomId }),
    }),
  deleteSchedule: (id) =>
    request(`/schedules/${id}`, {
      method: 'DELETE',
    }),
  toggleSchedule: (id) =>
    request(`/schedules/${id}/toggle`, {
      method: 'PATCH',
    }),

  // 에너지
  getEnergySummary: (from, to) => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
  
    return request(`/energy/summary?${params.toString()}`);
  },
  
  getEnergyLogs: (from, to) => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
  
    return request(`/energy/logs?${params.toString()}`);
  },
  
  getEnergyDaily: (from, to) => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
  
    return request(`/energy/daily?${params.toString()}`);
  },
  
  getEnergyTop: (from, to, limit = 5) => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    if (limit) params.append('limit', limit);
  
    return request(`/energy/top?${params.toString()}`);
  },
  
  getEnergyDeviceSummary: (deviceId, from, to) => {
    if (!deviceId) throw new Error('deviceId가 필요합니다.');
  
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
  
    return request(`/energy/device/${deviceId}/summary?${params.toString()}`);
  },
  
  postEnergyLog: (deviceId, amount, loggedAt) => {
    return request('/energy/logs', {
      method: 'POST',
      body: { deviceId, amount, loggedAt },
    });
  },
  
};
