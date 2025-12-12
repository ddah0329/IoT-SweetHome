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
      <h1 className="text-2xl font-semibold mb-1">Energy Usage</h1>
      <p className="text-sm text-slate-500 mb-4">
        기간별 에너지 사용량 요약입니다.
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
          Refresh
        </button>
      </div>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      {summary && (
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm inline-block">
          <p className="text-sm">
            Total:{' '}
            <span className="font-semibold">
              {summary.total.toFixed(2)} kWh
            </span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Logs count: {summary.count}
          </p>
        </div>
      )}
    </div>
  );
}
