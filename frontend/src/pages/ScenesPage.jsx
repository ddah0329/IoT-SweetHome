// frontend/src/pages/ScenesPage.jsx
import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function ScenesPage() {
  const [scenes, setScenes] = useState([]);
  const [devices, setDevices] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  const [sceneName, setSceneName] = useState('');
  const [sceneDesc, setSceneDesc] = useState('');
  const [deviceConfig, setDeviceConfig] = useState({}); // { deviceId: { selected, status } }

  const loadScenes = () =>
    api.getScenes().then(setScenes).catch((err) => setError(err.message));
  const loadDevices = () =>
    api.getDevices().then(setDevices).catch((err) => setError(err.message));
  const loadRooms = () =>
    api.getRooms().then(setRooms).catch((err) => setError(err.message));

  const loadAll = async () => {
    try {
      await Promise.all([loadScenes(), loadDevices(), loadRooms()]);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const getRoomName = (roomId) => {
    const room = rooms.find((r) => r.id === roomId);
    return room ? room.name : '-';
  };

  const handleDeviceSelectChange = (deviceId, selected) => {
    setDeviceConfig((prev) => ({
      ...prev,
      [deviceId]: {
        selected,
        status: prev[deviceId]?.status || 'on',
      },
    }));
  };

  const handleDeviceStatusChange = (deviceId, status) => {
    setDeviceConfig((prev) => ({
      ...prev,
      [deviceId]: {
        selected: prev[deviceId]?.selected ?? true,
        status,
      },
    }));
  };

  const handleCreateScene = async (e) => {
    e.preventDefault();
    try {
      setError('');

      const configArray = Object.entries(deviceConfig)
        .filter(([, cfg]) => cfg.selected)
        .map(([deviceId, cfg]) => ({
          deviceId: Number(deviceId),
          status: cfg.status,
        }));

      if (configArray.length === 0) {
        setError('최소 하나 이상의 디바이스를 선택해야 씬을 생성할 수 있습니다.');
        return;
      }

      const configJson = JSON.stringify(configArray);

      // TODO: 로그인한 사용자 ID 사용. 지금은 예제로 1 고정
      await api.createScene(sceneName, sceneDesc, configJson, 1);

      setSceneName('');
      setSceneDesc('');
      setDeviceConfig({});
      await loadScenes();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApply = async (id) => {
    try {
      setError('');
      await api.applyScene(id);
      alert('모드를 적용했습니다.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('이 모드를 삭제할까요?')) return;
    try {
      setError('');
      await api.deleteScene(id);
      await loadScenes();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-1">모드(Scene)</h1>
      <p className="text-sm text-slate-500 mb-4">
        여러 디바이스 상태를 하나의 씬으로 묶어, 한 번에 ON/OFF 합니다.
      </p>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      {/* 모드 생성 폼 */}
      <form
        onSubmit={handleCreateScene}
        className="mb-6 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm space-y-3"
      >
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-xs text-slate-600 mb-1">
              모드 이름
            </label>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={sceneName}
              onChange={(e) => setSceneName(e.target.value)}
              placeholder="예: 영화 보기 모드"
              required
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-slate-600 mb-1">
              설명 (선택)
            </label>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={sceneDesc}
              onChange={(e) => setSceneDesc(e.target.value)}
              placeholder="예: 거실 조명 OFF, TV 주변만 ON"
            />
          </div>
        </div>

        <div>
          <p className="text-xs text-slate-600 mb-2">
            이 씬이 적용될 때, 선택한 디바이스의 상태를 어떻게 바꿀지 설정합니다.
          </p>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="min-w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2 text-left">사용</th>
                  <th className="px-3 py-2 text-left">디바이스</th>
                  <th className="px-3 py-2 text-left">방</th>
                  <th className="px-3 py-2 text-left">타입</th>
                  <th className="px-3 py-2 text-left">상태</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => {
                  const cfg = deviceConfig[d.id] || {
                    selected: false,
                    status: 'on',
                  };
                  return (
                    <tr
                      key={d.id}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td className="px-3 py-1.5">
                        <input
                          type="checkbox"
                          className="h-4 w-4"
                          checked={cfg.selected}
                          onChange={(e) =>
                            handleDeviceSelectChange(d.id, e.target.checked)
                          }
                        />
                      </td>
                      <td className="px-3 py-1.5">{d.name}</td>
                      <td className="px-3 py-1.5">{getRoomName(d.roomId)}</td>
                      <td className="px-3 py-1.5">{d.type}</td>
                      <td className="px-3 py-1.5">
                        <select
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={cfg.status}
                          onChange={(e) =>
                            handleDeviceStatusChange(d.id, e.target.value)
                          }
                        >
                          <option value="on">ON</option>
                          <option value="off">OFF</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}

                {devices.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-3 py-4 text-center text-slate-400"
                    >
                      등록된 디바이스가 없습니다. 먼저 디바이스를 추가해 주세요.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 transition"
          >
            모드 생성
          </button>
        </div>
      </form>

      {/* 모드 목록 */}
      <div className="space-y-3">
        {scenes.map((s) => (
          <div
            key={s.id}
            className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm"
          >
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {s.name}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {s.description || '설명이 없습니다.'}
              </p>
            </div>
            <div className="space-x-2">
              <button
                onClick={() => handleApply(s.id)}
                className="inline-flex items-center rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 transition"
              >
                적용
              </button>
              <button
                onClick={() => handleDelete(s.id)}
                className="inline-flex items-center rounded-md bg-red-500 hover:bg-red-600 text-white text-xs font-medium px-3 py-1.5 transition"
              >
                삭제
              </button>
            </div>
          </div>
        ))}

        {scenes.length === 0 && (
          <p className="text-sm text-slate-400">
            등록된 씬이 없습니다. 위 폼을 이용해 새로운 씬을 만들어 보세요.
          </p>
        )}
      </div>
    </div>
  );
}
