// frontend/src/pages/EnergyPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api';

export default function EnergyPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  // summary (기존)
  const [summary, setSummary] = useState(null);

  // 추가: logs, daily, top, deviceSummary
  const [logs, setLogs] = useState([]);
  const [daily, setDaily] = useState([]);
  const [top, setTop] = useState([]);

  const [deviceIdForSummary, setDeviceIdForSummary] = useState('');
  const [deviceSummary, setDeviceSummary] = useState(null);

  // 추가: top limit
  const [topLimit, setTopLimit] = useState(5);

  // 추가: 수동 로그 생성 폼
  const [manualDeviceId, setManualDeviceId] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [manualLoggedAt, setManualLoggedAt] = useState('');
  const [manualMsg, setManualMsg] = useState('');

  // 공통 에러
  const [error, setError] = useState('');

  // 탭
  const [tab, setTab] = useState('summary'); // summary | logs | daily | top | device | manual

  const loadSummary = async () => {
    const res = await api.getEnergySummary(from || undefined, to || undefined);
    setSummary(res);
  };

  const loadLogs = async () => {
    const res = await api.getEnergyLogs(from || undefined, to || undefined);
    setLogs(res);
  };

  const loadDaily = async () => {
    const res = await api.getEnergyDaily(from || undefined, to || undefined);
    setDaily(res);
  };

  const loadTop = async () => {
    const res = await api.getEnergyTop(from || undefined, to || undefined, topLimit);
    setTop(res);
  };

  const loadDeviceSummary = async () => {
    if (!deviceIdForSummary) {
      setDeviceSummary(null);
      setError('디바이스 ID를 입력하세요.');
      return;
    }
    const res = await api.getEnergyDeviceSummary(
      Number(deviceIdForSummary),
      from || undefined,
      to || undefined
    );
    setDeviceSummary(res);
  };

  const createManualLog = async () => {
    setManualMsg('');
    if (!manualDeviceId || manualAmount === '') {
      setManualMsg('deviceId와 amount를 입력하세요.');
      return;
    }
    await api.postEnergyLog(
      Number(manualDeviceId),
      Number(manualAmount),
      manualLoggedAt || undefined
    );
    setManualMsg('✅ 에너지 로그를 생성했습니다.');
    // 생성 후 요약/로그 갱신
    await handleQueryAll();
  };

  const handleQueryAll = async () => {
    try {
      setError('');
      await loadSummary();
      // 현재 탭에 맞춰 필요한 것만 가져오게 하고 싶으면 조건 걸어도 됨
      await Promise.all([loadLogs(), loadDaily(), loadTop()]);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    handleQueryAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onClickQuery = async () => {
    await handleQueryAll();
    // 디바이스 요약 탭이면, 디바이스 요약도 갱신
    if (tab === 'device' && deviceIdForSummary) {
      try {
        const res = await api.getEnergyDeviceSummary(
          Number(deviceIdForSummary),
          from || undefined,
          to || undefined
        );
        setDeviceSummary(res);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  // summary.byDevice를 이용해서 deviceId 선택 드롭다운 옵션 제공
  const deviceOptions = useMemo(() => {
    const list = summary?.byDevice || [];
    return list.map((d) => ({
      id: d.deviceId,
      name: d.deviceName || '(이름 없음)',
    }));
  }, [summary]);

  const TabBtn = ({ id, children }) => (
    <button
      onClick={() => setTab(id)}
      className={[
        'px-3 py-2 rounded-lg text-sm border transition',
        tab === id
          ? 'bg-blue-600 text-white border-blue-600'
          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50',
      ].join(' ')}
    >
      {children}
    </button>
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-1">에너지 사용량</h1>
      <p className="text-sm text-slate-500 mb-4">
        디바이스 상태 변화에 따라 자동으로 기록된 에너지 사용량을 기간별로 조회합니다.
      </p>

      {/* 기간 필터 + 조회 */}
      <div className="flex flex-wrap items-end gap-3 mb-3">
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
          onClick={onClickQuery}
          className="inline-flex items-center rounded-md bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 mt-1.5 transition"
        >
          조회
        </button>

        {/* 탭 */}
        <div className="ml-auto flex flex-wrap gap-2">
          <TabBtn id="summary">요약</TabBtn>
          <TabBtn id="logs">로그</TabBtn>
          <TabBtn id="daily">일자별</TabBtn>
          <TabBtn id="top">TOP</TabBtn>
          <TabBtn id="device">디바이스 요약</TabBtn>
          <TabBtn id="manual">수동 로그 생성</TabBtn>
        </div>
      </div>

      {error && <p className="text-sm text-red-500 mb-3">{error}</p>}

      {/* ===================== TAB: SUMMARY (기존 UI 유지) ===================== */}
      {tab === 'summary' && (
        <>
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
        </>
      )}

      {/* ===================== TAB: LOGS ===================== */}
      {tab === 'logs' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold">에너지 로그 목록</h2>
            <p className="text-xs text-slate-500 mt-1">
              GET /energy/logs
            </p>
          </div>
          <table className="min-w-full text-sm">
            <thead className="bg-white border-b border-slate-200">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  시간
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  디바이스
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  디바이스 ID
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  사용량(kWh)
                </th>
              </tr>
            </thead>
            <tbody>
              {logs.map((row) => (
                <tr key={row.id} className="border-b border-slate-100 last:border-b-0">
                  <td className="px-3 py-2">
                    {row.loggedAt ? new Date(row.loggedAt).toLocaleString('ko-KR') : '-'}
                  </td>
                  <td className="px-3 py-2">{row.Device?.name || '(이름 없음)'}</td>
                  <td className="px-3 py-2">{row.deviceId}</td>
                  <td className="px-3 py-2">{Number(row.amount).toFixed(6)}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td className="px-3 py-3 text-slate-400" colSpan={4}>
                    로그가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ===================== TAB: DAILY ===================== */}
      {tab === 'daily' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold">일자별 에너지 합계</h2>
            <p className="text-xs text-slate-500 mt-1">
              GET /energy/daily
            </p>
          </div>
          <table className="min-w-full text-sm">
            <thead className="bg-white border-b border-slate-200">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  날짜
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  사용량(kWh)
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  로그 개수
                </th>
              </tr>
            </thead>
            <tbody>
              {daily.map((row) => (
                <tr key={row.day} className="border-b border-slate-100 last:border-b-0">
                  <td className="px-3 py-2">{row.day}</td>
                  <td className="px-3 py-2">{Number(row.total).toFixed(6)}</td>
                  <td className="px-3 py-2">{row.count}</td>
                </tr>
              ))}
              {daily.length === 0 && (
                <tr>
                  <td className="px-3 py-3 text-slate-400" colSpan={3}>
                    데이터가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ===================== TAB: TOP ===================== */}
      {tab === 'top' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">TOP 디바이스</h2>
              <p className="text-xs text-slate-500 mt-1">
                GET /energy/top?limit=
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600">TopN</label>
              <select
                value={topLimit}
                onChange={(e) => setTopLimit(Number(e.target.value))}
                className="rounded-md border border-slate-300 px-2 py-1.5 text-sm bg-white"
              >
                {[3, 5, 10, 20].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <button
                onClick={async () => {
                  try {
                    setError('');
                    await loadTop();
                  } catch (err) {
                    setError(err.message);
                  }
                }}
                className="rounded-md bg-slate-900 hover:bg-slate-800 text-white text-sm px-3 py-2"
              >
                TOP 조회
              </button>
            </div>
          </div>

          <table className="min-w-full text-sm">
            <thead className="bg-white border-b border-slate-200">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-slate-600">순위</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">디바이스</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">디바이스 ID</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">사용량(kWh)</th>
              </tr>
            </thead>
            <tbody>
              {top.map((row, idx) => (
                <tr key={row.deviceId} className="border-b border-slate-100 last:border-b-0">
                  <td className="px-3 py-2 font-medium">{idx + 1}</td>
                  <td className="px-3 py-2">{row.deviceName || '(이름 없음)'}</td>
                  <td className="px-3 py-2">{row.deviceId}</td>
                  <td className="px-3 py-2">{Number(row.total).toFixed(6)}</td>
                </tr>
              ))}
              {top.length === 0 && (
                <tr>
                  <td className="px-3 py-3 text-slate-400" colSpan={4}>
                    데이터가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ===================== TAB: DEVICE SUMMARY ===================== */}
      {tab === 'device' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-col">
              <label className="text-xs text-slate-600 mb-1">디바이스 선택(요약에서 가져옴)</label>
              <select
                value={deviceIdForSummary}
                onChange={(e) => setDeviceIdForSummary(e.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">선택</option>
                {deviceOptions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} (ID: {d.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col">
              <label className="text-xs text-slate-600 mb-1">또는 deviceId 직접 입력</label>
              <input
                value={deviceIdForSummary}
                onChange={(e) => setDeviceIdForSummary(e.target.value)}
                placeholder="예: 1"
                className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              onClick={async () => {
                try {
                  setError('');
                  await loadDeviceSummary();
                } catch (err) {
                  setError(err.message);
                }
              }}
              className="rounded-md bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2"
            >
              디바이스 요약 조회
            </button>
          </div>

          <p className="text-xs text-slate-500 mt-2">
            GET /energy/device/:deviceId/summary
          </p>

          {deviceSummary && (
            <div className="mt-4 bg-slate-50 border border-slate-200 rounded-lg p-3">
              <p className="text-sm">
                디바이스: <span className="font-semibold">{deviceSummary.deviceName || '(이름 없음)'}</span>
                <span className="text-slate-500"> (ID: {deviceSummary.deviceId})</span>
              </p>
              <p className="text-sm mt-1">
                사용량: <span className="font-semibold">{Number(deviceSummary.total).toFixed(6)} kWh</span>
              </p>
              <p className="text-xs text-slate-500 mt-1">
                로그 개수: {deviceSummary.count}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB: MANUAL LOG ===================== */}
      {tab === 'manual' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
          <h2 className="text-sm font-semibold">에너지 로그 수동 생성(데모/테스트용)</h2>
          <p className="text-xs text-slate-500 mt-1">POST /energy/logs</p>

          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div className="flex flex-col">
              <label className="text-xs text-slate-600 mb-1">deviceId</label>
              <input
                value={manualDeviceId}
                onChange={(e) => setManualDeviceId(e.target.value)}
                placeholder="예: 1"
                className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-xs text-slate-600 mb-1">amount (kWh)</label>
              <input
                value={manualAmount}
                onChange={(e) => setManualAmount(e.target.value)}
                placeholder="예: 0.0012"
                className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-xs text-slate-600 mb-1">loggedAt(선택)</label>
              <input
                type="datetime-local"
                value={manualLoggedAt}
                onChange={(e) => setManualLoggedAt(e.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              onClick={async () => {
                try {
                  setError('');
                  await createManualLog();
                } catch (err) {
                  setError(err.message);
                }
              }}
              className="rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2"
            >
              생성
            </button>
          </div>

          {manualMsg && (
            <p className={`text-sm mt-3 ${manualMsg.startsWith('✅') ? 'text-emerald-600' : 'text-red-500'}`}>
              {manualMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
