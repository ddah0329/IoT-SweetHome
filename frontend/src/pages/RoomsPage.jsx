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
      await api.createRoom(newName, newDesc, 1);
      setNewName('');
      setNewDesc('');
      loadRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-1">Rooms</h1>
      <p className="text-sm text-slate-500 mb-4">
        IoT-SweetHome에 등록된 방 목록입니다.
      </p>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      {/* 방 추가 폼 */}
      <form
        onSubmit={handleCreate}
        className="mb-4 flex flex-col md:flex-row gap-2 md:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs text-slate-600 mb-1">
            방 이름
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs text-slate-600 mb-1">
            설명
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 mt-1.5 transition"
        >
          방 추가
        </button>
      </form>

      {/* 방 목록 카드 */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rooms.map((r) => (
          <div
            key={r.id}
            className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm"
          >
            <h2 className="text-base font-semibold text-slate-900">
              {r.name}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {r.description || 'No description'}
            </p>
          </div>
        ))}

        {rooms.length === 0 && (
          <p className="text-sm text-slate-400">등록된 방이 없습니다.</p>
        )}
      </div>
    </div>
  );
}
