import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function DevicesPage() {
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState('');

  const loadDevices = async () => {
    try {
      const data = await api.getDevices();
      setDevices(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadDevices();
  }, []);

  const handleToggle = async (id) => {
    try {
      await api.toggleDevice(id);
      await loadDevices();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="flex items-end justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold">Devices</h1>
          <p className="text-sm text-slate-500">
            스마트홈에 연결된 디바이스 목록입니다.
          </p>
        </div>
      </div>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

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
                <td className="px-3 py-2">
                  <button
                    onClick={() => handleToggle(d.id)}
                    className="inline-flex items-center rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 transition"
                  >
                    Toggle
                  </button>
                </td>
              </tr>
            ))}

            {devices.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-6 text-center text-slate-400"
                >
                  등록된 디바이스가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
