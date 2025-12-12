// frontend/src/pages/SensorsPage.jsx
import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function SensorsPage() {
  const [sensors, setSensors] = useState([]);
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState('');

  const [newType, setNewType] = useState('temperature');
  const [newUnit, setNewUnit] = useState('°C');
  const [newValue, setNewValue] = useState('0');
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
      await Promise.all([loadSensors(), loadDevices()]);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newDeviceId) {
      setError('먼저 디바이스를 하나 이상 생성해야 합니다.');
      return;
    }
    try {
      setError('');
      await api.createSensor(
        newType,
        Number(newValue),
        newUnit,
        Number(newDeviceId)
      );
      setNewValue('0');
      await loadSensors();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateValue = async (id, value) => {
    try {
      setError('');
      await api.updateSensorValue(id, Number(value));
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

  const getDeviceName = (deviceId) => {
    const d = devices.find((dev) => dev.id === deviceId);
    return d ? d.name : '-';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold">센서</h1>
          <p className="text-sm text-slate-500">
            온도/습도/모션 등 센서를 디바이스에 연결하여 관리합니다.
          </p>
        </div>
      </div>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      {/* 센서 추가 폼 */}
      <form
        onSubmit={handleCreate}
        className="mb-6 flex flex-col xl:flex-row gap-3 xl:items-end bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm"
      >
        <div className="w-full xl:w-48">
          <label className="block text-xs text-slate-600 mb-1">
            센서 타입
          </label>
          <select
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
          >
            <option value="temperature">온도</option>
            <option value="humidity">습도</option>
            <option value="motion">모션</option>
            <option value="light">조도</option>
            <option value="etc">기타</option>
          </select>
        </div>

        <div className="w-full xl:w-32">
          <label className="block text-xs text-slate-600 mb-1">
            단위
          </label>
          <select
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newUnit}
            onChange={(e) => setNewUnit(e.target.value)}
          >
            <option value="°C">°C</option>
            <option value="%">%</option>
            <option value="lx">lx</option>
            <option value="bool">bool</option>
          </select>
        </div>

        <div className="w-full xl:w-32">
          <label className="block text-xs text-slate-600 mb-1">
            초기 값
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            type="number"
          />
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
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                ID
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                타입
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                값
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                단위
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                디바이스
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                동작
              </th>
            </tr>
          </thead>
          <tbody>
            {sensors.map((s) => (
              <tr
                key={s.id}
                className="border-b border-slate-100 last:border-b-0"
              >
                <td className="px-3 py-2">{s.id}</td>
                <td className="px-3 py-2">{s.type}</td>
                <td className="px-3 py-2">
                  <InlineValueEditor
                    sensor={s}
                    onSave={handleUpdateValue}
                  />
                </td>
                <td className="px-3 py-2">{s.unit}</td>
                <td className="px-3 py-2">{getDeviceName(s.deviceId)}</td>
                <td className="px-3 py-2">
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
                <td
                  colSpan={6}
                  className="px-3 py-6 text-center text-slate-400"
                >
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

function InlineValueEditor({ sensor, onSave }) {
  const [editingValue, setEditingValue] = useState(sensor.value);

  return (
    <div className="flex items-center gap-2">
      <input
        className="w-20 rounded-md border border-slate-300 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
        type="number"
        value={editingValue}
        onChange={(e) => setEditingValue(e.target.value)}
      />
      <button
        onClick={() => onSave(sensor.id, editingValue)}
        className="inline-flex items-center rounded-md bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-medium px-2.5 py-1 transition"
      >
        저장
      </button>
    </div>
  );
}
