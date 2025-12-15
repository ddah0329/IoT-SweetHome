// backend/test/api.test.js
const request = require('supertest');
const assert = require('assert');
const app = require('../app');
const db = require('../models');

// ===============================
// 결과 저장 (명세 + 실행결과)
// ===============================
const results = [];
// { 구분, 명세, 설명, 실제요청, 기대, 결과, status, note }

function record(row) {
  results.push({
    구분: row.group,
    명세: `${row.specMethod} ${row.specPath}`,
    설명: row.specDesc,
    실제요청: `${row.specMethod} ${row.runPath}`,
    기대: row.expected || '',
    결과: row.ok ? '성공' : '실패',
    status: row.status,
    note: row.note || '',
  });
}

// prefix 통일
const PREFIX = '/restapi/api';

// ===============================
// 라우터 그룹 추출 + 요약 출력
// ===============================
function detectRouterGroupFromFullPath(apiPath) {
  // apiPath 예: "/restapi/api/energy/summary"
  const parts = apiPath.split('/').filter(Boolean); // ["restapi","api","energy","summary"]
  const idx = parts.indexOf('api');
  if (idx >= 0 && parts[idx + 1]) return parts[idx + 1]; // "energy"
  return 'unknown';
}

function printSummaryTables(results) {
  // 라우터별 집계
  const byRouter = new Map();
  for (const r of results) {
    // "실제요청"은 "METHOD /something" 형태라서 path만 분리
    const actualPath = String(r.실제요청 || '').split(' ')[1] || '';
    const fullPath = actualPath.startsWith(PREFIX) ? actualPath : `${PREFIX}${actualPath}`;
    const router = detectRouterGroupFromFullPath(fullPath);

    if (!byRouter.has(router)) {
      byRouter.set(router, { router, total: 0, success: 0, fail: 0 });
    }
    const row = byRouter.get(router);
    row.total += 1;
    if (r.결과 === '성공') row.success += 1;
    else row.fail += 1;
  }

  // 전체 합계
  const total = results.length;
  const success = results.filter((r) => r.결과 === '성공').length;
  const fail = total - success;

  console.log('\n================= API 테스트 결과 (명세 포함) =================');
  console.table(results);

  console.log('================= 라우터별 테스트 집계(개수) ===============');
  console.table(Array.from(byRouter.values()).sort((a, b) => a.router.localeCompare(b.router)));

  console.log('================= 전체 테스트 집계 =========================');
  console.table([{ total, success, fail }]);
  
  console.log('=========================================================\n');
}

// ===============================
// 공통 실행 헬퍼(명세 포함)
// ===============================
async function runSpec({ group, method, specPath, desc, runPath, expectedStatus, body, expectFn, expectedNote }) {
  const api = runPath || specPath;
  const fullPath = api.startsWith(PREFIX) ? api : `${PREFIX}${api}`;

  let req = request(app)[method.toLowerCase()](fullPath);
  if (body !== undefined) req = req.send(body);

  const res = await req;

  try {
    assert.equal(res.status, expectedStatus);
    if (expectFn) expectFn(res);

    record({
      group,
      specMethod: method,
      specPath,
      specDesc: desc,
      runPath: fullPath, // 실제요청은 full path로 기록(집계 정확도 ↑)
      expected: `${expectedStatus}`,
      ok: true,
      status: res.status,
      note: expectedNote ? expectedNote(res) : '',
    });
  } catch (e) {
    record({
      group,
      specMethod: method,
      specPath,
      specDesc: desc,
      runPath: fullPath,
      expected: `${expectedStatus}`,
      ok: false,
      status: res.status,
      note: e.message,
    });
    throw e;
  }

  return res;
}

describe('IoT-SweetHome API 통합 테스트 (명세 + 집계 포함)', function () {
  this.timeout(20000);

  const uniq = `test_${Date.now()}`;
  let user, room, device, sensor, schedule, scene, energyLog;

  before(async () => {
    await db.sequelize.authenticate();
    await db.sequelize.sync({ alter: true });

    // seed
    user = await db.User.create({
      email: `${uniq}@example.com`,
      password: '1234',
      name: `테스터_${uniq}`,
    });

    room = await db.Room.create({
      name: `거실_${uniq}`,
      description: '테스트용 방',
      userId: user.id,
    });

    device = await db.Device.create({
      name: `조명_${uniq}`,
      type: 'light',
      roomId: room.id,
      powerW: 60,
      status: 'off',
      lastOnAt: null,
    });

    sensor = await db.Sensor.create({
      type: 'temperature',
      unit: '°C',
      minValue: 16,
      maxValue: 30,
      value: 22.0,
      isActive: true,
      lastMeasuredAt: new Date(),
      deviceId: device.id,
    });

    schedule = await db.Schedule.create({
      name: `스케줄_${uniq}`,
      cron: '00:00',
      action: 'turn_on',
      isActive: true,
      roomId: room.id,
    });

    scene = await db.Scene.create({
      name: `씬_${uniq}`,
      description: '테스트 씬',
      userId: user.id,
      configJson: JSON.stringify([{ deviceId: device.id, status: 'on' }]),
    });

    energyLog = await db.EnergyLog.create({
      deviceId: device.id,
      amount: 0.0123,
      loggedAt: new Date(),
    });
  });

  after(async () => {
    // ✅ 명세 표 + 라우터별/전체 집계 출력
    printSummaryTables(results);

    // cleanup
    try { if (energyLog) await db.EnergyLog.destroy({ where: { id: energyLog.id } }); } catch {}
    try { if (scene) await db.Scene.destroy({ where: { id: scene.id } }); } catch {}
    try { if (schedule) await db.Schedule.destroy({ where: { id: schedule.id } }); } catch {}
    try { if (sensor) await db.Sensor.destroy({ where: { id: sensor.id } }); } catch {}
    try { if (device) await db.Device.destroy({ where: { id: device.id } }); } catch {}
    try { if (room) await db.Room.destroy({ where: { id: room.id } }); } catch {}
    try { if (user) await db.User.destroy({ where: { id: user.id } }); } catch {}

    await db.sequelize.close();
  });

  // -----------------------
  // USER
  // -----------------------
  it('[USER] POST /users/login', async () => {
    await runSpec({
      group: 'USER',
      method: 'POST',
      specPath: '/users/login',
      desc: '로그인',
      expectedStatus: 200,
      body: { email: user.email, password: '1234' },
      expectFn: (res) => assert.ok(res.body.user),
      expectedNote: (res) => `userId=${res.body.user?.id}`,
    });
  });

  it('[USER] GET /users', async () => {
    await runSpec({
      group: 'USER',
      method: 'GET',
      specPath: '/users',
      desc: '사용자 목록',
      expectedStatus: 200,
      expectFn: (res) => assert.ok(Array.isArray(res.body)),
      expectedNote: (res) => `count=${res.body.length}`,
    });
  });

  it('[USER] GET /users/:id', async () => {
    await runSpec({
      group: 'USER',
      method: 'GET',
      specPath: '/users/:id',
      desc: '사용자 상세',
      runPath: `/users/${user.id}`,
      expectedStatus: 200,
      expectFn: (res) => assert.equal(res.body.id, user.id),
    });
  });

  // -----------------------
  // ROOM (6개)
  // -----------------------
  it('[ROOM] GET /rooms', async () => {
    await runSpec({
      group: 'ROOM',
      method: 'GET',
      specPath: '/rooms',
      desc: '방 목록',
      expectedStatus: 200,
      expectFn: (res) => assert.ok(Array.isArray(res.body)),
      expectedNote: (res) => `count=${res.body.length}`,
    });
  });

  it('[ROOM] POST /rooms', async () => {
    const r = await runSpec({
      group: 'ROOM',
      method: 'POST',
      specPath: '/rooms',
      desc: '방 생성',
      expectedStatus: 201,
      body: { name: `방추가_${uniq}`, description: '테스트 생성', userId: user.id },
      expectFn: (res) => assert.ok(res.body.id),
      expectedNote: (res) => `roomId=${res.body.id}`,
    });
    await db.Room.destroy({ where: { id: r.body.id } });
  });

  it('[ROOM] GET /rooms/:id', async () => {
    await runSpec({
      group: 'ROOM',
      method: 'GET',
      specPath: '/rooms/:id',
      desc: '방 상세',
      runPath: `/rooms/${room.id}`,
      expectedStatus: 200,
      expectFn: (res) => assert.equal(res.body.id, room.id),
    });
  });

  it('[ROOM] GET /rooms/:id/devices', async () => {
    await runSpec({
      group: 'ROOM',
      method: 'GET',
      specPath: '/rooms/:id/devices',
      desc: '방 디바이스 목록',
      runPath: `/rooms/${room.id}/devices`,
      expectedStatus: 200,
      expectFn: (res) => assert.ok(Array.isArray(res.body)),
      expectedNote: (res) => `count=${res.body.length}`,
    });
  });

  it('[ROOM] PUT /rooms/:id', async () => {
    await runSpec({
      group: 'ROOM',
      method: 'PUT',
      specPath: '/rooms/:id',
      desc: '방 수정',
      runPath: `/rooms/${room.id}`,
      expectedStatus: 200,
      body: { name: `거실수정_${uniq}` },
      expectFn: (res) => assert.ok(res.body.name),
      expectedNote: (res) => `name=${res.body.name}`,
    });
  });

  it('[ROOM] DELETE /rooms/:id (샘플 생성 후 삭제)', async () => {
    const created = await db.Room.create({
      name: `삭제용방_${uniq}`,
      description: '',
      userId: user.id,
    });

    await runSpec({
      group: 'ROOM',
      method: 'DELETE',
      specPath: '/rooms/:id',
      desc: '방 삭제',
      runPath: `/rooms/${created.id}`,
      expectedStatus: 200,
    });
  });

  // -----------------------
  // DEVICE (6개)
  // -----------------------
  it('[DEVICE] GET /devices', async () => {
    await runSpec({
      group: 'DEVICE',
      method: 'GET',
      specPath: '/devices',
      desc: '디바이스 목록',
      expectedStatus: 200,
      expectFn: (res) => assert.ok(Array.isArray(res.body)),
      expectedNote: (res) => `count=${res.body.length}`,
    });
  });

  it('[DEVICE] POST /devices', async () => {
    const r = await runSpec({
      group: 'DEVICE',
      method: 'POST',
      specPath: '/devices',
      desc: '디바이스 생성',
      expectedStatus: 201,
      body: { name: `디바이스_${uniq}`, type: 'plug', roomId: room.id, powerW: 150 },
      expectFn: (res) => assert.ok(res.body.id),
      expectedNote: (res) => `deviceId=${res.body.id}`,
    });
    await db.Device.destroy({ where: { id: r.body.id } });
  });

  it('[DEVICE] GET /devices/:id', async () => {
    await runSpec({
      group: 'DEVICE',
      method: 'GET',
      specPath: '/devices/:id',
      desc: '디바이스 상세(센서 포함)',
      runPath: `/devices/${device.id}`,
      expectedStatus: 200,
      expectFn: (res) => assert.equal(res.body.id, device.id),
    });
  });

  it('[DEVICE] PUT /devices/:id', async () => {
    await runSpec({
      group: 'DEVICE',
      method: 'PUT',
      specPath: '/devices/:id',
      desc: '디바이스 수정',
      runPath: `/devices/${device.id}`,
      expectedStatus: 200,
      body: { name: `조명수정_${uniq}`, powerW: 70 },
      expectFn: (res) => assert.ok(res.body.name),
      expectedNote: (res) => `name=${res.body.name}`,
    });
  });

  it('[DEVICE] PATCH /devices/:id/toggle', async () => {
    await runSpec({
      group: 'DEVICE',
      method: 'PATCH',
      specPath: '/devices/:id/toggle',
      desc: 'ON/OFF 토글 + 에너지 자동 기록',
      runPath: `/devices/${device.id}/toggle`,
      expectedStatus: 200,
      expectedNote: (res) => `status=${res.body.status}`,
    });
  });

  it('[DEVICE] DELETE /devices/:id (샘플 생성 후 삭제)', async () => {
    const created = await db.Device.create({
      name: `삭제용디바이스_${uniq}`,
      type: 'light',
      roomId: room.id,
      powerW: 20,
      status: 'off',
    });

    await runSpec({
      group: 'DEVICE',
      method: 'DELETE',
      specPath: '/devices/:id',
      desc: '디바이스 삭제',
      runPath: `/devices/${created.id}`,
      expectedStatus: 200,
    });
  });

  // -----------------------
  // SENSOR (6개)
  // -----------------------
  it('[SENSOR] GET /sensors', async () => {
    await runSpec({
      group: 'SENSOR',
      method: 'GET',
      specPath: '/sensors',
      desc: '센서 목록',
      expectedStatus: 200,
      expectFn: (res) => assert.ok(Array.isArray(res.body)),
      expectedNote: (res) => `count=${res.body.length}`,
    });
  });

  it('[SENSOR] POST /sensors', async () => {
    const r = await runSpec({
      group: 'SENSOR',
      method: 'POST',
      specPath: '/sensors',
      desc: '센서 생성(타입 기반 단위/범위 자동)',
      expectedStatus: 201,
      body: { deviceId: device.id, type: 'humidity' },
      expectFn: (res) => assert.ok(res.body.id),
      expectedNote: (res) => `sensorId=${res.body.id}`,
    });
    await db.Sensor.destroy({ where: { id: r.body.id } });
  });

  it('[SENSOR] GET /sensors/:id', async () => {
    await runSpec({
      group: 'SENSOR',
      method: 'GET',
      specPath: '/sensors/:id',
      desc: '센서 상세',
      runPath: `/sensors/${sensor.id}`,
      expectedStatus: 200,
      expectFn: (res) => assert.equal(res.body.id, sensor.id),
    });
  });

  it('[SENSOR] PUT /sensors/:id', async () => {
    await runSpec({
      group: 'SENSOR',
      method: 'PUT',
      specPath: '/sensors/:id',
      desc: '센서 값 수정(범위 강제)',
      runPath: `/sensors/${sensor.id}`,
      expectedStatus: 200,
      body: { value: 23.1 },
      expectedNote: (res) => `value=${res.body.value}${res.body.unit ? ' ' + res.body.unit : ''}`,
    });
  });

  it('[SENSOR] PATCH /sensors/:id/toggle', async () => {
    await runSpec({
      group: 'SENSOR',
      method: 'PATCH',
      specPath: '/sensors/:id/toggle',
      desc: '센서 ON/OFF',
      runPath: `/sensors/${sensor.id}/toggle`,
      expectedStatus: 200,
      expectedNote: (res) => `isActive=${res.body.isActive}`,
    });
  });

  it('[SENSOR] DELETE /sensors/:id (샘플 생성 후 삭제)', async () => {
    const created = await db.Sensor.create({
      type: 'light',
      unit: 'lx',
      minValue: 0,
      maxValue: 1000,
      value: 300,
      isActive: false,
      deviceId: device.id,
      lastMeasuredAt: new Date(),
    });

    await runSpec({
      group: 'SENSOR',
      method: 'DELETE',
      specPath: '/sensors/:id',
      desc: '센서 삭제',
      runPath: `/sensors/${created.id}`,
      expectedStatus: 200,
    });
  });

  // -----------------------
  // SCHEDULE (5개)
  // -----------------------
  it('[SCHEDULE] GET /schedules', async () => {
    await runSpec({
      group: 'SCHEDULE',
      method: 'GET',
      specPath: '/schedules',
      desc: '스케줄 목록',
      expectedStatus: 200,
      expectedNote: (res) => `count=${res.body.length}`,
    });
  });

  it('[SCHEDULE] GET /schedules/:id', async () => {
    await runSpec({
      group: 'SCHEDULE',
      method: 'GET',
      specPath: '/schedules/:id',
      desc: '스케줄 상세',
      runPath: `/schedules/${schedule.id}`,
      expectedStatus: 200,
    });
  });

  it('[SCHEDULE] GET /schedules/room/:roomId', async () => {
    await runSpec({
      group: 'SCHEDULE',
      method: 'GET',
      specPath: '/schedules/room/:roomId',
      desc: '방별 스케줄 목록',
      runPath: `/schedules/room/${room.id}`,
      expectedStatus: 200,
      expectedNote: (res) => `count=${res.body.length}`,
    });
  });

  it('[SCHEDULE] PUT /schedules/:id', async () => {
    await runSpec({
      group: 'SCHEDULE',
      method: 'PUT',
      specPath: '/schedules/:id',
      desc: '스케줄 수정',
      runPath: `/schedules/${schedule.id}`,
      expectedStatus: 200,
      body: { name: `스케줄수정_${uniq}` },
      expectedNote: (res) => `name=${res.body.name}`,
    });
  });

  it('[SCHEDULE] PATCH /schedules/:id/toggle', async () => {
    await runSpec({
      group: 'SCHEDULE',
      method: 'PATCH',
      specPath: '/schedules/:id/toggle',
      desc: '스케줄 ON/OFF',
      runPath: `/schedules/${schedule.id}/toggle`,
      expectedStatus: 200,
      expectedNote: (res) => `isActive=${res.body.isActive}`,
    });
  });

  // -----------------------
  // SCENE (5개)
  // -----------------------
  it('[SCENE] GET /scenes', async () => {
    await runSpec({
      group: 'SCENE',
      method: 'GET',
      specPath: '/scenes',
      desc: '씬 목록',
      expectedStatus: 200,
      expectedNote: (res) => `count=${res.body.length}`,
    });
  });

  it('[SCENE] GET /scenes/:id', async () => {
    await runSpec({
      group: 'SCENE',
      method: 'GET',
      specPath: '/scenes/:id',
      desc: '씬 상세',
      runPath: `/scenes/${scene.id}`,
      expectedStatus: 200,
    });
  });

  it('[SCENE] GET /scenes/:id/preview', async () => {
    await runSpec({
      group: 'SCENE',
      method: 'GET',
      specPath: '/scenes/:id/preview',
      desc: '씬 미리보기',
      runPath: `/scenes/${scene.id}/preview`,
      expectedStatus: 200,
      expectFn: (res) => assert.ok(res.body.preview),
      expectedNote: (res) => `items=${res.body.preview?.length ?? 0}`,
    });
  });

  it('[SCENE] PUT /scenes/:id', async () => {
    await runSpec({
      group: 'SCENE',
      method: 'PUT',
      specPath: '/scenes/:id',
      desc: '씬 수정',
      runPath: `/scenes/${scene.id}`,
      expectedStatus: 200,
      body: { description: '수정된 설명' },
      expectedNote: (res) => `desc=${res.body.description}`,
    });
  });

  it('[SCENE] POST /scenes/:id/apply', async () => {
    await runSpec({
      group: 'SCENE',
      method: 'POST',
      specPath: '/scenes/:id/apply',
      desc: '씬 적용',
      runPath: `/scenes/${scene.id}/apply`,
      expectedStatus: 200,
      expectedNote: (res) => `changed=${res.body.changed?.length || 0}`,
    });
  });

  // -----------------------
  // ENERGY (5개)
  // -----------------------
  it('[ENERGYLOG] GET /energy/summary', async () => {
    await runSpec({
      group: 'ENERGY',
      method: 'GET',
      specPath: '/energy/summary',
      desc: '에너지 요약(디바이스별)',
      expectedStatus: 200,
      expectFn: (res) => assert.ok(res.body.byDevice),
      expectedNote: (res) => `byDevice=${res.body.byDevice?.length ?? 0}`,
    });
  });

  it('[ENERGYLOG] GET /energy/logs', async () => {
    await runSpec({
      group: 'ENERGY',
      method: 'GET',
      specPath: '/energy/logs',
      desc: '에너지 로그 목록',
      expectedStatus: 200,
      expectFn: (res) => assert.ok(Array.isArray(res.body)),
      expectedNote: (res) => `count=${res.body.length}`,
    });
  });

  it('[ENERGYLOG] POST /energy/logs (수동 추가)', async () => {
    const r = await runSpec({
      group: 'ENERGY',
      method: 'POST',
      specPath: '/energy/logs',
      desc: '에너지 로그 수동 추가',
      expectedStatus: 201,
      body: { deviceId: device.id, amount: 0.0011 },
      expectFn: (res) => assert.ok(res.body.id),
      expectedNote: (res) => `id=${res.body.id}`,
    });
    // cleanup: 방금 만든 수동 로그 삭제
    await db.EnergyLog.destroy({ where: { id: r.body.id } });
  });

  it('[ENERGYLOG] GET /energy/device/:deviceId/summary', async () => {
    await runSpec({
      group: 'ENERGY',
      method: 'GET',
      specPath: '/energy/device/:deviceId/summary',
      desc: '디바이스별 에너지 합계',
      runPath: `/energy/device/${device.id}/summary`,
      expectedStatus: 200,
      expectedNote: (res) => `total=${res.body.total}`,
    });
  });

  it('[ENERGYLOG] GET /energy/daily', async () => {
    await runSpec({
      group: 'ENERGY',
      method: 'GET',
      specPath: '/energy/daily',
      desc: '일자별 에너지',
      expectedStatus: 200,
      expectFn: (res) => assert.ok(Array.isArray(res.body)),
      expectedNote: (res) => `days=${res.body.length}`,
    });
  });

  it('[ENERGYLOG] GET /energy/top?limit=5', async () => {
    await runSpec({
      group: 'ENERGY',
      method: 'GET',
      specPath: '/energy/top?limit=5',
      desc: '에너지 상위 디바이스',
      expectedStatus: 200,
      expectFn: (res) => assert.ok(Array.isArray(res.body)),
      expectedNote: (res) => `count=${res.body.length}`,
    });
  });
});
