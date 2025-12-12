// frontend/src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { api } from '../api';

export default function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('1234');
  const [name, setName] = useState('테스트 사용자');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      let user;
      if (mode === 'login') {
        const res = await api.login(email, password);
        user = res.user;
      } else {
        user = await api.register(email, password, name);
      }
      onLogin(user);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-slate-900/80 border border-slate-700 rounded-xl px-8 py-6 shadow-2xl"
      >
        <h2 className="text-2xl font-semibold mb-1">IoT-SweetHome</h2>
        <p className="text-sm text-slate-400 mb-4">
          {mode === 'login'
            ? '로그인 후 스마트홈을 제어해 보세요.'
            : '새 계정을 생성합니다.'}
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              이메일
            </label>
            <input
              className="w-full rounded-md bg-slate-950/60 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@domain.com"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">
              비밀번호
            </label>
            <input
              type="password"
              className="w-full rounded-md bg-slate-950/60 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호를 입력하세요"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                이름
              </label>
              <input
                className="w-full rounded-md bg-slate-950/60 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="홍길동"
              />
            </div>
          )}
        </div>

        {error && (
          <div className="mt-3 text-xs text-amber-400 bg-amber-950/40 border border-amber-700 rounded px-3 py-2">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full mt-5 bg-blue-600 hover:bg-blue-500 text-sm font-medium rounded-md py-2.5 transition"
        >
          {mode === 'login' ? '로그인' : '회원가입'}
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          className="w-full mt-2 text-xs text-slate-400 hover:text-slate-200"
        >
          {mode === 'login'
            ? '아직 계정이 없으신가요? (회원가입)'
            : '이미 계정이 있습니다 (로그인)'}
        </button>
      </form>
    </div>
  );
}
