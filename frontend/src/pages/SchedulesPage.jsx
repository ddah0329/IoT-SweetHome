import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getSchedules()
      .then(setSchedules)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-1">Schedules</h1>
      <p className="text-sm text-slate-500 mb-4">
        스케줄에 따라 자동으로 동작하는 규칙입니다.
      </p>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                Name
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                Cron
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                Action
              </th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                Active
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
                <td className="px-3 py-2">{s.action}</td>
                <td className="px-3 py-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      s.isActive
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {s.isActive ? 'Yes' : 'No'}
                  </span>
                </td>
              </tr>
            ))}

            {schedules.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-3 py-6 text-center text-slate-400"
                >
                  등록된 스케줄이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
