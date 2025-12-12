// frontend/src/pages/EnergyPage.jsx
import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function EnergyPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  const loadSummary = async () => {
    try {
      const res = await api.getEnergySummary(from || undefined, to || undefined);
      setSummary(res);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-1">에너지 사용량</h1>
      <p className="text-sm text-slate-500 mb-4">
        디바이스 상태 변화에 따라 자동으로 기록된 에너지 사용량을 기간별로 조회합니다.
      </p>

      <div className="flex flex-wrap items-end gap-3 mb-4">
        <div className="flex flex-col">
          <label className="text-xs text-slate-600 mb-1">From</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-slate-600 mb-1">To</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          onClick={loadSummary}
          className="inline-flex items-center rounded-md bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 mt-1.5 transition"
        >
          조회
        </button>
      </div>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      {summary && (
        <div className="mb-4 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm inline-block">
          <p className="text-sm">
            총 사용량:{' '}
            <span className="font-semibold">
              {summary.total.toFixed(3)} kWh
            </span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            로그 개수: {summary.count}
          </p>
        </div>
      )}

      {/* 디바이스별 사용량 테이블 */}
      {summary && summary.byDevice && summary.byDevice.length > 0 && (
        <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  디바이스
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  디바이스 ID
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  사용량 (kWh)
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  로그 개수
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.byDevice.map((row) => (
                <tr
                  key={row.deviceId}
                  className="border-b border-slate-100 last:border-b-0"
                >
                  <td className="px-3 py-2">
                    {row.deviceName || '(이름 없음)'}
                  </td>
                  <td className="px-3 py-2">{row.deviceId}</td>
                  <td className="px-3 py-2">
                    {row.total.toFixed(3)} kWh
                  </td>
                  <td className="px-3 py-2">{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {summary && summary.byDevice && summary.byDevice.length === 0 && (
        <p className="text-sm text-slate-400">
          선택한 기간에 에너지 사용 기록이 없습니다.
        </p>
      )}
    </div>
  );
}
