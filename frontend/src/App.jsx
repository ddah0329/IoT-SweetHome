import React, { useState } from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import DevicesPage from './pages/DevicesPage';
import RoomsPage from './pages/RoomsPage';
import ScenesPage from './pages/ScenesPage';
import SchedulesPage from './pages/SchedulesPage';
import EnergyPage from './pages/EnergyPage';

export default function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return <LoginPage onLogin={setUser} />;
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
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
              Dashboard
            </Link>
          </li>
          <li>
            <Link
              to="/devices"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              Devices
            </Link>
          </li>
          <li>
            <Link
              to="/rooms"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              Rooms
            </Link>
          </li>
          <li>
            <Link
              to="/scenes"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              Scenes
            </Link>
          </li>
          <li>
            <Link
              to="/schedules"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              Schedules
            </Link>
          </li>
          <li>
            <Link
              to="/energy"
              className="block rounded-md px-3 py-2 hover:bg-slate-800 transition"
            >
              Energy
            </Link>
          </li>
        </ul>

        <button
          onClick={() => setUser(null)}
          className="mt-auto inline-flex items-center justify-center rounded-md bg-red-500 hover:bg-red-600 text-sm font-medium px-3 py-2 transition"
        >
          Logout
        </button>
      </nav>

      {/* Main content */}
      <main className="flex-1 px-8 py-6 bg-slate-50">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/devices" element={<DevicesPage />} />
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
