// frontend/src/pages/DevicesPage.jsx
import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function DevicesPage() {
  const [devices, setDevices] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('light');
  const [newRoomId, setNewRoomId] = useState('');

  const loadDevices = async () => {
    const data = await api.getDevices();
    setDevices(data);
  };

  const loadRooms = async () => {
    const data = await api.getRooms();
    setRooms(data);
    if (data.length > 0 && !newRoomId) {
      setNewRoomId(String(data[0].id));
    }
  };

  const loadAll = async () => {
    try {
      await Promise.all([loadDevices(), loadRooms()]);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggle = async (id) => {
    try {
      setError('');
      await api.toggleDevice(id);
      await loadDevices();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('이 디바이스를 삭제할까요?')) return;
    try {
      setError('');
      await api.deleteDevice(id);
      await loadDevices();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newRoomId) {
      setError('먼저 방을 하나 이상 생성해야 합니다.');
      return;
    }
    try {
      setError('');
      await api.createDevice(newName, newType, Number(newRoomId));
      setNewName('');
      setNewType('light');
      await loadDevices();
    } catch (err) {
      setError(err.message);
    }
  };

  const getRoomName = (roomId) => {
    const room = rooms.find((r) => r.id === roomId);
    return room ? room.name : '-';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold">Devices</h1>
          <p className="text-sm text-slate-500">
            스마트홈 디바이스를 제어하고 관리합니다.
          </p>
        </div>
      </div>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      {/* Device 추가 폼 */}
      <form
        onSubmit={handleCreate}
        className="mb-6 flex flex-col lg:flex-row gap-3 lg:items-end bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm"
      >
        <div className="flex-1">
          <label className="block text-xs text-slate-600 mb-1">
            Device Name
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="예: 거실 메인 조명"
            required
          />
        </div>
        <div className="w-full lg:w-40">
          <label className="block text-xs text-slate-600 mb-1">
            Type
          </label>
          <select
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
          >
            <option value="light">light</option>
            <option value="thermostat">thermostat</option>
            <option value="plug">plug</option>
            <option value="ac">ac</option>
            <option value="etc">etc</option>
          </select>
        </div>
        <div className="w-full lg:w-48">
          <label className="block text-xs text-slate-600 mb-1">
            Room
          </label>
          <select
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newRoomId}
            onChange={(e) => setNewRoomId(e.target.value)}
          >
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} (ID: {r.id})
              </option>
            ))}
            {rooms.length === 0 && (
              <option value="">먼저 방을 생성하세요</option>
            )}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 mt-1.5 lg:mt-0 transition"
        >
          Add Device
        </button>
      </form>

      {/* Devices 테이블 */}
      <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                ID
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                Name
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                Type
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                Room
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                Status
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {devices.map((d) => (
              <tr
                key={d.id}
                className="border-b border-slate-100 last:border-b-0"
              >
                <td className="px-3 py-2">{d.id}</td>
                <td className="px-3 py-2">{d.name}</td>
                <td className="px-3 py-2">{d.type}</td>
                <td className="px-3 py-2">{getRoomName(d.roomId)}</td>
                <td className="px-3 py-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      d.status === 'on'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {d.status}
                  </span>
                </td>
                <td className="px-3 py-2 space-x-2">
                  <button
                    onClick={() => handleToggle(d.id)}
                    className="inline-flex items-center rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 transition"
                  >
                    Toggle
                  </button>
                  <button
                    onClick={() => handleDelete(d.id)}
                    className="inline-flex items-center rounded-md bg-red-500 hover:bg-red-600 text-white text-xs font-medium px-3 py-1.5 transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {devices.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-6 text-center text-slate-400"
                >
                  등록된 디바이스가 없습니다. 위 폼을 이용해 디바이스를 추가해 보세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
