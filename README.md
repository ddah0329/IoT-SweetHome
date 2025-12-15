# 🏠 **IoT-SweetHome – 스마트홈 자동 제어 시스템**

**IoT-SweetHome**은 **React + Node.js + MySQL** 기반의
**스마트홈 자동화 및 관리 플랫폼**입니다.

사용자는 방(Room)을 생성하고, 방 안에 **디바이스(Device)** 및
**센서(Sensor)** 를 추가하여 스마트홈 환경을 구성할 수 있습니다.

디바이스는 **전력 소비량(powerW)** 을 기준으로
ON/OFF 시 실제 **에너지 사용량(kWh)** 이 자동 계산되며,
**스케줄(Schedule)** 과 **씬(Scene)** 을 통해 자동 제어가 가능합니다.

---

# 📌 **1. 주요 기능 (Features)**

## 🌟 **스마트홈 구성 기능**

* 방(Room) 생성 및 관리
* 디바이스(Device) 추가 및 관리
  → 전력 소비량(W) 설정
* 센서(Sensor) 연결
  → 온도 / 습도 / 조도 / 모션 등
* Scene(모드) 생성
  → 여러 디바이스 상태를 한 번에 제어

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

## ⏰ **스케줄 자동화 엔진**

백엔드에서 **1분 주기**로 실행되는 자동화 로직:

* 현재 시간(HH:MM)과 일치하는 스케줄 조회
* 방(Room) 내 모든 디바이스 자동 ON / OFF
* OFF 시 에너지 사용량 자동 기록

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
| GET    | `/users/:id`      | 사용자 조회 |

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
| GET    | `/devices/:id`        | 디바이스 상세            |
| PUT    | `/devices/:id`        | 디바이스 수정            |
| PATCH  | `/devices/:id/toggle` | ON/OFF 토글 + 에너지 기록 |
| DELETE  | `/devices/:id` | 디바이스 삭제 |
---

## 🌡 Sensors (`/sensors`)

| Method | Endpoint              | 설명        |
| ------ | --------------------- | --------- |
| GET   | `/sensors`            | 센서 목록 조회 (+ 디바이스 이름)     |
| POST   | `/sensors`            | 센서 생성     |
| GET    | `/sensors/:id`        | 센서 상세 조회   |
| PUT    | `/sensors/:id`        | 센서 값 수정   |
| PATCH  | `/sensors/:id/toggle` | 센서 ON/OFF |

---

## ⏰ Schedules (`/schedules`)

| Method | Endpoint                | 설명     |
| ------ | ----------------------- | ------ |
| POST   | `/schedules`            | 스케줄 생성 |
| PATCH  | `/schedules/:id/toggle` | 활성/비활성 |

---

## 🎬 Scenes (`/scenes`)

| Method | Endpoint            | 설명       |
| ------ | ------------------- | -------- |
| POST   | `/scenes`           | Scene 생성 |
| POST   | `/scenes/:id/apply` | Scene 적용 |

---

## ⚡ Energy (`/energy`)

| Method | Endpoint          | 설명          |
| ------ | ----------------- | ----------- |
| GET    | `/energy/logs`    | 에너지 로그      |
| GET    | `/energy/summary` | 에너지 요약      |
| GET    | `/energy/daily`   | 일자별 합계      |
| GET    | `/energy/top`     | TOP 사용 디바이스 |

---

# ⚙️ **6. 시스템 동작 흐름 (System Flow)**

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
