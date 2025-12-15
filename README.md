# 🏠 **IoT-SweetHome – 스마트홈 자동 제어 시스템**

**IoT-SweetHome**은 **React + Node.js + MySQL** 기반의
**스마트홈 자동화 및 관리 플랫폼**입니다.

사용자는 방(Room)을 생성하고, 방 안에 **디바이스(Device)** 및
**센서(Sensor)** 를 추가하여 스마트홈 환경을 구성할 수 있습니다.

디바이스는 **전력 소비량(powerW)** 을 기준으로
ON/OFF 시 실제 **에너지 사용량(kWh)** 이 자동 계산되며,
**스케줄(Schedule)** 과 **씬(Scene)** 을 통해 자동 제어가 가능합니다.

---
## ✨ 주요 기능

### 👤 사용자 (User)

* 회원가입 / 로그인
* 사용자 목록 / 상세 조회


### 🏠 방 (Room)

* 방 생성 / 조회 / 수정 / 삭제
* 방별 디바이스 목록 조회


### 🔌 디바이스 (Device)

* 디바이스 생성 / 조회 / 수정 / 삭제
* 디바이스 ON / OFF 토글
* OFF 시 사용 시간 기반 **에너지 로그 자동 생성**


### 🌡️ 센서 (Sensor)

* 센서 생성 / 조회 / 수정 / 삭제
* 센서 ON / OFF 토글 (측정 시작 / 중지)
* **5초마다 현실적인 값 변화**

  * 타입별 단위 / 최소 / 최대 범위 기반
  * 예) 온도(°C), 습도(%), 조도(lx), 모션(bool)


### 🎬 씬 (Scene)

* 씬 생성 / 조회 / 상세 / 수정 / 삭제
* 씬 미리보기 (구성 파싱)
* 씬 적용 (여러 디바이스 상태 일괄 적용)

  * ON → OFF 시 에너지 로그 생성

### ⏰ 스케줄 (Schedule)

* 스케줄 생성 / 조회 / 상세 / 수정 / 삭제
* 방별 스케줄 조회
* 스케줄 ON / OFF 토글
* 서버에서 **1분마다 실행** (HH:MM 방식)


### ⚡ 에너지 (EnergyLog)

* 에너지 로그 조회 (기간 필터)
* 에너지 요약 (전체 / 디바이스별)
* 일자별 합계
* TOP 사용 디바이스
* (테스트용) 수동 에너지 로그 추가


---

## ⏰ **스케줄 자동화 엔진**

백엔드에서 **1분 주기**로 실행되는 자동화 로직:

* 현재 시간(HH:MM)과 일치하는 스케줄 조회
* 방(Room) 내 모든 디바이스 자동 ON / OFF
* OFF 시 에너지 사용량 자동 기록


---
## ⚡ **에너지 사용량 자동 기록**


디바이스 상태가 **ON → OFF** 로 변경될 때 자동 계산:

```txt
사용시간(h) = now - lastOnAt
사용량(kWh) = powerW(W) / 1000 × 사용시간
```
* MySQL `EnergyLog` 테이블에 자동 저장
* 기간별 / 디바이스별 에너지 사용량 조회
* 일자별 합계 및 TOP 사용 디바이스 제공


---

## 🖥 **프론트엔드 UI**

* React + Tailwind CSS 기반 반응형 UI
* 로그인 / 회원가입
* 방 / 디바이스 / 센서 CRUD
* 스케줄 설정 UI
* Scene(모드) 관리 화면
* 에너지 사용량 분석 페이지

---

# 🛠 **2. 기술 스택 (Tech Stack)**

## Frontend

* **React**
* **Vite**
* **Tailwind CSS**
* React Router

## Backend

* **Node.js + Express**
* **Sequelize ORM**
* **MySQL**
* Background Scheduler (`setInterval` 기반)

## Database

* MySQL 8.x
* Sequelize 모델 및 관계 정의

---

# 📁 **3. 프로젝트 구조 (Project Structure)**

```txt
IoT-SweetHome/
│
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Room.js
│   │   ├── Device.js
│   │   ├── Sensor.js
│   │   ├── Schedule.js
│   │   ├── Scene.js
│   │   ├── EnergyLog.js
│   │   └── index.js
│   │
│   ├── routes/
│   │   ├── userRouter.js
│   │   ├── roomRouter.js
│   │   ├── deviceRouter.js
│   │   ├── sensorRouter.js
│   │   ├── scheduleRouter.js
│   │   ├── sceneRouter.js
│   │   └── energyRouter.js
│   │
│   ├── server.js
│   └── config/config.json
│
└── frontend/
    ├── src/
    │   ├── api.js
    │   ├── App.jsx
    │   ├── pages/
    │   └── components/
    └── tailwind.config.js
```

---

# 🔗 **4. ERD (Entity Relationship Diagram)**

```txt
User (1) ─── (N) Room ─── (N) Device ─── (N) Sensor
                         │
                         └── (N) EnergyLog

Room (1) ─── (N) Schedule
User (1) ─── (N) Scene
```

### 📊 모델 관계 요약

| 관계                 | 설명    |
| ------------------ | ----- |
| User – Room        | 1 : N |
| Room – Device      | 1 : N |
| Device – Sensor    | 1 : N |
| Device – EnergyLog | 1 : N |
| Room – Schedule    | 1 : N |
| User – Scene       | 1 : N |

---

# 📡 **5. API 명세 (API Specification)**

## 👤 Users (`/users`)

| Method | Endpoint          | 설명     |
| ------ | ----------------- | ------ |
| POST   | `/users/register` | 회원가입   |
| POST   | `/users/login`    | 로그인    |
| GET    | `/users/'         | 사용자 목록 |
| GET    | `/users/:id`      | 사용자 상세 |

---

## 🏠 Rooms (`/rooms`)

| Method | Endpoint             | 설명           |
| ------ | -------------------- | ------------ |
| GET    | `/rooms`             | 방 목록        |
| POST   | `/rooms`             | 방 생성        |
| GET    | `/rooms/:id`         | 방 상세        |
| GET    | `/rooms/:id/devices` | 방 디바이스 목록 |
| PUT    | `/rooms/:id`         | 방 수정        |
| DELETE | `/rooms/:id`         | 방 삭제        |
---

## 💡 Devices (`/devices`)

| Method | Endpoint              | 설명                 |
| ------ | --------------------- | ------------------ |
| GET    | `/devices`            | 디바이스 목록            |
| POST   | `/devices`            | 디바이스 생성            |
| GET    | `/devices/:id`        | 디바이스 상세(센서 포함)           |
| PUT    | `/devices/:id`        | 디바이스 수정            |
| PATCH  | `/devices/:id/toggle` | ON/OFF 토글 + 에너지 자동 기록 |
| DELETE  | `/devices/:id` | 디바이스 삭제 |
---

## 🌡 Sensors (`/sensors`)

| Method | Endpoint              | 설명        |
| ------ | --------------------- | --------- |
| GET   | `/sensors`            | 센서 목록 |
| POST   | `/sensors`            | 센서 생성 (타입 기반 단위/범위 자동) |
| GET    | `/sensors/:id`        | 센서 상세 |
| PUT    | `/sensors/:id`        | 센서 값 수정 (범위 강제) |
| PATCH  | `/sensors/:id/toggle` | 센서 ON/OFF |
| DELETE | `/sensors/:id         | 센서 삭제 |
---

## ⏰ Schedules (`/schedules`)

| Method | Endpoint                | 설명     |
| ------ | ----------------------- | ------ |
| GET   | `/schedules`            | 스케줄 목록 |
| PATCH  | `/schedules/:id/toggle` | 활성/비활성 |
| GET  | `/schedules/:id` | 스케줄 상세 |
| GET | `/schedules/room/:roomId` | 방별 스케줄 목록 |
| POST | `/schedules`            | 스케줄 생성 |
| PUT |` /schedules/:id` | 스케줄 수정 |
| DELETE |` /schedules/:id` | 스케줄 삭제 |

---

## 🎬 Scenes (`/scenes`)

| Method | Endpoint            | 설명       |
| ------ | ------------------- | -------- |
| POST   | `/scenes`           | Scene 생성 |
| POST   | `/scenes/:id/apply` | Scene 적용 |
| GET | `/scenes` | Scene 목록 |
| GET | `/scenes/:id` | Scene 상세 |
| GET | `/scenes/:id/preview` | Scene 구성 미리보기 |
| PUT | `/scenes/:id` | Scene 수정 |
| DELETE | `/scenes/:id` | Scene 삭제 |
---

## ⚡ Energy (`/energy`)

| Method | Endpoint            | 설명       |
| ------ | ------------------- | -------- |
| GET | `/energy/logs` | 에너지 로그 목록 |
| POST | `/energy/logs` | 에너지 로그 수동 추가(테스트용) |
| GET | `/energy/summary` | 전체 요약 |
| GET | `/energy/device/:deviceId/summary` | 디바이스별 요약 |
| GET | `/energy/daily` | 일자별 합계 |
| GET | `/energy/top/limit` | TOP5 사용 디바이스 |

## ▶ 디바이스 상태 변경

```txt
PATCH /devices/:id/toggle
    ↓
Device.status 변경
    ↓
ON → OFF 인 경우
    사용시간 계산
    kWh 계산
    ↓
EnergyLog INSERT
```

---

## ▶ 스케줄 자동화 흐름

```txt
server.js
setInterval (1분):
    현재 HH:MM 확인
    ↓
활성 Schedule 조회
    ↓
Room 내 Device 상태 변경
    ↓
OFF 시 에너지 기록
```

---

# 🚀 **7. 로컬 실행 방법 (Run Local Development)**

## 🔧 Backend

```bash
cd backend
npm install
npm run dev
```

* 기본 포트: **4000**

## 🎨 Frontend

```bash
cd frontend
npm install
npm run dev
```

* 기본 포트: **5173**
* API 프록시 설정 필요
  `/restapi/api → localhost:4000/restapi/api`

---

# 📸 **8. 화면 (Screenshots)**

### 🔐 대시보드

![대시보드](assets/dashboard.png)

### 🏠 방 목록

![방 목록](assets/room.png)

### 💡 디바이스 관리

![디바이스](assets/device.png)

### 🌡 센서 데이터

![센서](assets/sensor.png)

### 🎬 Scene 관리

![Scene](assets/scene.png)

### ⏰ 스케줄 설정

![스케줄](assets/schedule.png)

### ⚡ 에너지 사용량 분석

![에너지](assets/energy.png)


---

# 🧪 IoT-SweetHome API 통합 테스트

본 프로젝트는 IoT 기반 스마트홈 백엔드 API에 대해
명세 기반 통합 테스트 + 실행 결과 집계를 수행한다.

Supertest + Mocha를 사용하여 실제 Express 앱을 대상으로 API를 검증하며,
테스트 종료 시 명세 표 + 라우터별/전체 성공률 요약을 콘솔에 출력한다.

```txt
npm install

npm start
```

### 테스트 결과
테스트 종료 시 다음 정보가 콘솔 테이블로 출력된다:

1. 전체 API 명세 + 실행 결과
2. 라우터별 성공/실패 집계
3. 전체 테스트 요약

```txt
================= API 테스트 결과 (명세 포함) =================
| USER | GET /users | 성공 | 200 | count=1 |
| ROOM | POST /rooms | 성공 | 201 | roomId=3 |
...

================= 라우터별 테스트 집계 =================
| router | total | success | fail |
| user   | 3     | 3       | 0    |
| room   | 6     | 6       | 0    |
...

================= 전체 테스트 집계 =================
| total | success | fail |
| 38    | 38      | 0    |

```
