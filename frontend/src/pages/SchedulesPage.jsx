// frontend/src/pages/SchedulesPage.jsx
import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [hour, setHour] = useState('7');
  const [minute, setMinute] = useState('0');
  const [action, setAction] = useState('turn_on');
  const [roomId, setRoomId] = useState('');

  const loadSchedules = () =>
    api.getSchedules().then(setSchedules).catch((err) => setError(err.message));
  const loadRooms = () =>
    api.getRooms().then((data) => {
      setRooms(data);
      if (data.length > 0 && !roomId) setRoomId(String(data[0].id));
    });

  useEffect(() => {
    const load = async () => {
      try {
        await Promise.all([loadSchedules(), loadRooms()]);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, []);

  const getRoomName = (rid) => {
    const room = rooms.find((r) => r.id === rid);
    return room ? room.name : '-';
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!roomId) {
      setError('먼저 방을 생성하고 선택해야 합니다.');
      return;
    }
    try {
      setError('');
      // 여기서는 간단히 "HH:MM" 형식 문자열로 저장 (실제 cron 엔진은 구현 X)
      const hh = hour.padStart(2, '0');
      const mm = minute.padStart(2, '0');
      const cron = `${hh}:${mm}`; // 예: "07:30"

      await api.createSchedule(name, cron, action, Number(roomId));

      setName('');
      setHour('7');
      setMinute('0');
      setAction('turn_on');
      await loadSchedules();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('이 스케줄을 삭제할까요?')) return;
    try {
      setError('');
      await api.deleteSchedule(id);
      await loadSchedules();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggle = async (id) => {
    try {
      setError('');
      await api.toggleSchedule(id);
      await loadSchedules();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-1">스케줄</h1>
      <p className="text-sm text-slate-500 mb-4">
        매일 특정 시간에 방을 자동으로 켜거나 끄는 스케줄을 설정합니다.
        (시간 문자열만 저장하며, 실제 cron 실행 엔진은 포함되어 있지 않습니다.)
      </p>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      {/* 스케줄 생성 폼 */}
      <form
        onSubmit={handleCreate}
        className="mb-6 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm space-y-3"
      >
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-xs text-slate-600 mb-1">
              스케줄 이름
            </label>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 아침 7시 거실 조명 켜기"
              required
            />
          </div>

          <div className="flex items-end gap-2">
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                시(hour)
              </label>
              <input
                className="w-16 rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="number"
                min="0"
                max="23"
                value={hour}
                onChange={(e) => setHour(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                분(minute)
              </label>
              <input
                className="w-16 rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="number"
                min="0"
                max="59"
                value={minute}
                onChange={(e) => setMinute(e.target.value)}
              />
            </div>
          </div>

          <div className="w-full md:w-40">
            <label className="block text-xs text-slate-600 mb-1">
              동작
            </label>
            <select
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={action}
              onChange={(e) => setAction(e.target.value)}
            >
              <option value="turn_on">켜기(turn_on)</option>
              <option value="turn_off">끄기(turn_off)</option>
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-xs text-slate-600 mb-1">
              대상 방
            </label>
            <select
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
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
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 transition"
          >
            스케줄 생성
          </button>
        </div>
      </form>

      {/* 스케줄 목록 */}
      <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                이름
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                시간
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                동작
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                방
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                활성 여부
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                관리
              </th>
            </tr>
          </thead>
          <tbody>
            {schedules.map((s) => (
              <tr
                key={s.id}
                className="border-b border-slate-100 last:border-b-0"
              >
                <td className="px-3 py-2">{s.name}</td>
                <td className="px-3 py-2">{s.cron}</td>
                <td className="px-3 py-2">
                  {s.action === 'turn_on' ? '켜기' : '끄기'}
                </td>
                <td className="px-3 py-2">{getRoomName(s.roomId)}</td>
                <td className="px-3 py-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      s.isActive
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {s.isActive ? '활성' : '비활성'}
                  </span>
                </td>
                <td className="px-3 py-2 space-x-2">
                  <button
                    onClick={() => handleToggle(s.id)}
                    className="inline-flex items-center rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 transition"
                  >
                    토글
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

            {schedules.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-6 text-center text-slate-400"
                >
                  등록된 스케줄이 없습니다. 위 폼을 이용해 스케줄을 추가해 보세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
