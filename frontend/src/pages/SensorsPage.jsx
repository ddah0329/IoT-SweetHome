// frontend/src/pages/SensorsPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';

export default function SensorsPage() {
  const [sensors, setSensors] = useState([]);
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState('');

  const [newType, setNewType] = useState('temperature');
  const [newDeviceId, setNewDeviceId] = useState('');

  const loadSensors = async () => {
    const data = await api.getSensors();
    setSensors(data);
  };

  const loadDevices = async () => {
    const data = await api.getDevices();
    setDevices(data);
    if (data.length > 0 && !newDeviceId) {
      setNewDeviceId(String(data[0].id));
    }
  };

  const loadAll = async () => {
    try {
      setError('');
      await Promise.all([loadSensors(), loadDevices()]);
    } catch (err) {
      setError(err.message);
    }
  };

  // 최초 로드 + 5초마다 측정값 반영(폴링)
  useEffect(() => {
    loadAll();

    const timer = setInterval(() => {
      loadSensors().catch(() => {});
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const deviceNameMap = useMemo(() => {
    const map = new Map();
    devices.forEach((d) => map.set(d.id, d.name));
    return map;
  }, [devices]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newDeviceId) {
      setError('먼저 디바이스를 하나 이상 생성해야 합니다.');
      return;
    }

    try {
      setError('');
      await api.createSensor(newType, Number(newDeviceId));
      await loadSensors();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggle = async (id) => {
    try {
      setError('');
      await api.toggleSensor(id);
      await loadSensors();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('이 센서를 삭제할까요?')) return;
    try {
      setError('');
      await api.deleteSensor(id);
      await loadSensors();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatValue = (s) => {
    if (s.unit === 'bool') return Number(s.value) >= 1 ? '감지(1)' : '미감지(0)';
    return `${s.value} ${s.unit}`;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold">센서</h1>
          <p className="text-sm text-slate-500">
            센서는 5초마다 자동 측정되며(백엔드), 프론트는 5초마다 갱신됩니다.
            타입별 단위/범위는 자동 적용됩니다.
          </p>
        </div>
      </div>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      {/* 센서 추가 폼 */}
      <form
        onSubmit={handleCreate}
        className="mb-6 flex flex-col xl:flex-row gap-3 xl:items-end bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm"
      >
        <div className="w-full xl:w-56">
          <label className="block text-xs text-slate-600 mb-1">센서 타입</label>
          <select
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
          >
            <option value="temperature">온도(°C)</option>
            <option value="humidity">습도(%)</option>
            <option value="motion">모션(bool)</option>
            <option value="light">조도(lx)</option>
            <option value="etc">기타(unit)</option>
          </select>
          <p className="text-[11px] text-slate-500 mt-1">
            단위/최소/최대는 타입에 따라 자동으로 지정됩니다.
          </p>
        </div>

        <div className="flex-1">
          <label className="block text-xs text-slate-600 mb-1">
            연결할 디바이스
          </label>
          <select
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newDeviceId}
            onChange={(e) => setNewDeviceId(e.target.value)}
          >
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} (ID: {d.id})
              </option>
            ))}
            {devices.length === 0 && (
              <option value="">먼저 디바이스를 생성하세요</option>
            )}
          </select>
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 mt-1.5 xl:mt-0 transition"
        >
          센서 추가
        </button>
      </form>

      {/* 센서 목록 */}
      <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-slate-600">ID</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">타입</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">값</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">범위</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">디바이스</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">상태</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">동작</th>
            </tr>
          </thead>
          <tbody>
            {sensors.map((s) => (
              <tr key={s.id} className="border-b border-slate-100 last:border-b-0">
                <td className="px-3 py-2">{s.id}</td>
                <td className="px-3 py-2">{s.type}</td>
                <td className="px-3 py-2">
                  <span className="font-medium">{formatValue(s)}</span>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    마지막 측정: {s.lastMeasuredAt ? new Date(s.lastMeasuredAt).toLocaleString() : '-'}
                  </div>
                </td>
                <td className="px-3 py-2">
                  {s.minValue} ~ {s.maxValue} {s.unit}
                </td>
                <td className="px-3 py-2">
                  {deviceNameMap.get(s.deviceId) || `Device#${s.deviceId}`}
                </td>
                <td className="px-3 py-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      s.isActive
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {s.isActive ? 'ON(측정중)' : 'OFF(정지)'}
                  </span>
                </td>
                <td className="px-3 py-2 space-x-2">
                  <button
                    onClick={() => handleToggle(s.id)}
                    className={`inline-flex items-center rounded-md text-white text-xs font-medium px-3 py-1.5 transition ${
                      s.isActive ? 'bg-slate-700 hover:bg-slate-800' : 'bg-blue-600 hover:bg-blue-500'
                    }`}
                  >
                    {s.isActive ? '끄기' : '켜기'}
                  </button>

                  <button
                    onClick={() => handleDelete(s.id)}
                    className="inline-flex items-center rounded-md bg-red-500 hover:bg-red-600 text-white text-xs font-medium px-3 py-1.5 transition"
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))}

            {sensors.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-slate-400">
                  등록된 센서가 없습니다. 위 폼을 이용해 센서를 추가해 보세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
