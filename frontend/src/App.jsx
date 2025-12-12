// frontend/src/App.jsx
import React, { useState } from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import DevicesPage from './pages/DevicesPage';
import RoomsPage from './pages/RoomsPage';
import ScenesPage from './pages/ScenesPage';
import SchedulesPage from './pages/SchedulesPage';
import EnergyPage from './pages/EnergyPage';
import SensorsPage from './pages/SensorsPage';

export default function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return <LoginPage onLogin={setUser} />;
  }

  return (
    <div className="flex min-h-screen">
      {/* 사이드바 */}
      <nav className="w-64 bg-slate-900 text-slate-100 flex flex-col px-5 py-6">
        <div>
          <h1 className="text-xl font-semibold">IoT-SweetHome</h1>
          <p className="text-xs text-slate-400 mt-1">{user.email}</p>
        </div>

        <ul className="mt-6 space-y-2 text-sm">
          <li>
            <Link
              to="/"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              대시보드
            </Link>
          </li>
          <li>
            <Link
              to="/devices"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              디바이스
            </Link>
          </li>
          <li>
            <Link
              to="/sensors"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              센서
            </Link>
          </li>
          <li>
            <Link
              to="/rooms"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              방 관리
            </Link>
          </li>
          <li>
            <Link
              to="/scenes"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              모드(Scene)
            </Link>
          </li>
          <li>
            <Link
              to="/schedules"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              스케줄
            </Link>
          </li>
          <li>
            <Link
              to="/energy"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              에너지 사용량
            </Link>
          </li>
        </ul>

        <button
          onClick={() => setUser(null)}
          className="mt-auto inline-flex items-center justify-center rounded-md bg-red-500 hover:bg-red-600 text-sm font-medium px-3 py-2 transition"
        >
          로그아웃
        </button>
      </nav>

      {/* 메인 콘텐츠 */}
      <main className="flex-1 px-8 py-6 bg-slate-50">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/devices" element={<DevicesPage />} />
          <Route path="/sensors" element={<SensorsPage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/scenes" element={<ScenesPage />} />
          <Route path="/schedules" element={<SchedulesPage />} />
          <Route path="/energy" element={<EnergyPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}
