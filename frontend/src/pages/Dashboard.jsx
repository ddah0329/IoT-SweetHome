// frontend/src/pages/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Dashboard() {
  const [rooms, setRooms] = useState([]);
  const [devices, setDevices] = useState([]);
  const [energy, setEnergy] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [r, d, e] = await Promise.all([
          api.getRooms(),
          api.getDevices(),
          api.getEnergySummary(),
        ]);
        setRooms(r);
        setDevices(d);
        setEnergy(e);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-1">대시보드</h1>
      <p className="text-sm text-slate-500 mb-4">
        IoT-SweetHome의 현재 상태를 한눈에 확인합니다.
      </p>

      {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
        <Card title="방 개수" value={rooms.length} />
        <Card title="디바이스 개수" value={devices.length} />
        <Card
          title="총 에너지 사용량"
          value={energy ? `${energy.total.toFixed(2)} kWh` : '...'}
        />
      </div>
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-sm">
      <h3 className="text-sm font-medium text-slate-600 mb-1">{title}</h3>
      <p className="text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}
