import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function ScenesPage() {
  const [scenes, setScenes] = useState([]);
  const [error, setError] = useState('');

  const load = () => {
    api
      .getScenes()
      .then(setScenes)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleApply = async (id) => {
    try {
      await api.applyScene(id);
      alert('Scene applied!');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-1">Scenes</h1>
      <p className="text-sm text-slate-500 mb-4">
        여러 디바이스를 한 번에 제어하는 씬 설정입니다.
      </p>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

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
                {s.description || 'No description'}
              </p>
            </div>
            <button
              onClick={() => handleApply(s.id)}
              className="inline-flex items-center rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium px-3 py-1.5 transition"
            >
              Apply
            </button>
          </div>
        ))}

        {scenes.length === 0 && (
          <p className="text-sm text-slate-400">
            등록된 씬이 없습니다.
          </p>
        )}
      </div>
    </div>
  );
}
