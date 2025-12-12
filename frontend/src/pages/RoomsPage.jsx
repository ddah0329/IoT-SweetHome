// frontend/src/pages/RoomsPage.jsx
import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const loadRooms = () => {
    api
      .getRooms()
      .then(setRooms)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // TODO: 로그인한 유저의 id를 쓰는 게 이상적이지만,
      // 지금은 예제로 userId = 1 고정
      await api.createRoom(newName, newDesc, 1);
      setNewName('');
      setNewDesc('');
      loadRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('이 방을 정말 삭제할까요? 관련 디바이스가 있다면 함께 영향을 받을 수 있습니다.')) {
      return;
    }
    try {
      await api.deleteRoom(id);
      loadRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold mb-1">Rooms</h1>
          <p className="text-sm text-slate-500">
            IoT-SweetHome에 등록된 방을 관리합니다.
          </p>
        </div>
      </div>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      {/* 방 추가 폼 */}
      <form
        onSubmit={handleCreate}
        className="mb-6 flex flex-col md:flex-row gap-3 md:items-end bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm"
      >
        <div className="flex-1">
          <label className="block text-xs text-slate-600 mb-1">
            Room Name
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="예: Living Room"
            required
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs text-slate-600 mb-1">
            Description
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="선택: 방 설명"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 mt-1.5 md:mt-0 transition"
        >
          Add Room
        </button>
      </form>

      {/* 방 목록 카드 */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rooms.map((r) => (
          <div
            key={r.id}
            className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm flex flex-col"
          >
            <div className="flex-1">
              <h2 className="text-base font-semibold text-slate-900">
                {r.name}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {r.description || 'No description'}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Room ID: {r.id}
              </p>
            </div>
            <div className="mt-3 flex justify-end">
              <button
                onClick={() => handleDelete(r.id)}
                className="inline-flex items-center rounded-md bg-red-500 hover:bg-red-600 text-white text-xs font-medium px-3 py-1.5 transition"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {rooms.length === 0 && (
          <p className="text-sm text-slate-400">
            등록된 방이 없습니다. 위 폼을 이용해 새로운 방을 추가해 보세요.
          </p>
        )}
      </div>
    </div>
  );
}
