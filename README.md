# HealthTrack — Patient Symptom Tracking & Visualization

**HealthTrack** is a full-stack patient symptom tracking application built with **React + Vite**, **Node.js + Express**, and **PostgreSQL**. It enables patients to log symptoms over time, review chronological history, and visualize 30-day severity trends to share with healthcare providers.

---

## Key Features

- **Patient Symptom Logging**: Record `patient_id`, non-empty symptom `description` (1–1000 chars), `severity` (`1–10`), and `recorded_at` timestamp.
- **REST API with Validation & Security**: Express REST endpoints validated via `zod`, hardened with `helmet` and explicit CORS rules, and backed by parameterized SQL queries via `pg`.
- **Patient-Scoped Chronological History**: Retrieve symptom logs for a given patient sorted in **ascending order by timestamp** (`recorded_at ASC`), so the latest entries appear at the bottom of the history table.
- **Frontend Error Feedback**: Form and banner error handling captures validation errors, HTTP server errors, non-JSON proxy failures, and offline network errors.
- **Interactive 30-Day Trend Dashboard**: Recharts composed line/area trend chart displaying daily average severity, peak severity, and a clinical high-severity threshold (`7/10`) across 7D, 14D, and 30D windows.

---

## Key Design Decisions

1. **Three-Tier Architecture (`React + Vite → Node.js + Express → PostgreSQL`)**:
   - Keeps the system simple, maintainable, and reliable without external microservice dependencies.
2. **Ascending Chronological Ordering by Default**:
   - Both `GET /api/patients/:patientId/symptoms` and `GET /api/symptoms` default to `ORDER BY s.recorded_at ASC, s.id ASC`, and the frontend table defaults to ascending timestamp order so patients and providers read symptom progression chronologically with the latest entry at the bottom.
3. **Defense-in-Depth Validation & Parameterized Queries**:
   - All request params, query strings, and payloads pass through `zod` schemas before reaching controllers.
   - All SQL queries use `$1, $2, ...` placeholders and an allowlisted column/direction map (`SORT_COLUMNS`, `SORT_DIRECTIONS`) so user input can never alter SQL structure.
4. **Resilient 30-Day Trend Aggregation in SQL**:
   - `getSeverityTrends` uses PostgreSQL `generate_series` to emit all 30 calendar days even on days with zero logs, avoiding gaps in the chart timeline.

---

## Architecture

```text
+-----------------------+       REST / JSON        +-------------------------+       Parameterized SQL       +------------------+
|  React + Vite UI      | -----------------------> |  Node.js + Express API  | ----------------------------> |   PostgreSQL     |
|  (Port 5173)          |                          |  (Port 4000)            |                               |   (Port 5432)    |
+-----------------------+                          +-------------------------+                               +------------------+
                                                                                                               - symptoms
```

---

## Project Structure

```text
HealthTrack/
├── database/
│   ├── schema.sql               # PostgreSQL `symptoms` table & indexes
│   └── seed.sql                 # 33-entry multi-patient 30-day sample dataset
├── backend/
│   ├── src/
│   │   ├── config/env.js
│   │   ├── controllers/symptomController.js
│   │   ├── db/
│   │   │   ├── pool.js
│   │   │   └── setup.js         # Node-based schema & seed runner
│   │   ├── middleware/
│   │   ├── routes/symptomRoutes.js
│   │   ├── services/symptomService.js
│   │   ├── utils/errors.js
│   │   ├── validators/symptomValidators.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/symptoms.test.js
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js
│   │   ├── api/client.test.js
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── KpiCards.jsx
│   │   │   ├── SymptomForm.jsx
│   │   │   ├── SymptomHistoryTable.jsx
│   │   │   └── TrendChart.jsx
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

---

## Setup Instructions

### Prerequisites
- **Node.js** `>= 20.0.0` and `npm`
- **PostgreSQL** `>= 14` (local installation or Docker)

---

### Option A: Quickstart with Docker Compose

1. From the `HealthTrack` directory, start all three services (PostgreSQL with auto-seeded 30-day sample data, Express API, and Nginx-served React frontend):
   ```bash
   docker compose up --build
   ```
2. Open the app:
   - Frontend Dashboard: `http://localhost:5173`
   - Backend Health: `http://localhost:4000/api/health`

---

### Option B: Local Development Setup

#### 1. Start PostgreSQL & Configure Environment Variables
Create a database named `healthtrack` (or start Postgres via Docker: `docker compose up -d postgres`).

Copy `backend/.env.example` to `backend/.env` and adjust `DATABASE_URL` if needed. (`frontend/.env` is optional in dev because Vite proxies `/api` to `http://localhost:4000`.)

#### 2. Initialize Database Schema & Sample Data
```bash
cd backend
npm install
npm run db:seed
```
`npm run db:seed` executes `database/schema.sql` and inserts the multi-patient 30-day sample dataset (`patient-001` with 28 entries, `patient-002` with 5 entries) from `database/seed.sql`.

#### 3. Start the Node.js + Express Backend API
```bash
cd backend
npm run dev
```
The API listens on `http://localhost:4000`.

#### 4. Start the React + Vite Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## REST API Reference (`http://localhost:4000/api`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API and PostgreSQL connection health check |
| `GET` | `/api/patients` | List distinct `patient_id` values present in the database |
| `GET` | `/api/patients/:patientId/symptoms` | List all symptom logs for a patient, sorted by `recorded_at ASC` by default |
| `GET` | `/api/symptoms` | List symptoms (`patientId`, `sortBy`, `sortOrder`, `minSeverity`, `maxSeverity`, `search`, `limit`, `offset`) |
| `GET` | `/api/symptoms/trends?days=30&patientId=patient-001` | Daily severity aggregations & KPI summary over the past `7–90` days |
| `GET` | `/api/symptoms/:id` | Fetch a single symptom entry |
| `POST` | `/api/symptoms` | Create a new symptom (`patient_id`, `description`, `severity` 1–10, optional `recorded_at`) |
| `PATCH` | `/api/symptoms/:id` | Update a symptom entry |
| `DELETE` | `/api/symptoms/:id` | Delete a symptom entry |

---

## Testing Instructions

1. **Node.js Backend API (`node --test`)**:
   ```bash
   cd backend
   npm test
   ```
   Covers `patient_id`, empty-description and out-of-range severity validation (`400`), missing resource errors (`404`), ascending timestamp ordering (`recorded_at ASC`), trend aggregation, delete, and parameterized query verification against SQL injection.

2. **React Frontend (`vitest` + production build)**:
   ```bash
   cd frontend
   npm test
   npm run build
   ```
   Covers severity tier mapping, date formatting, network/non-JSON server error handling (`client.test.js`), and the Vite production bundle build.

---

## AI Usage

- **AI Tools Used**: **Antigravity (Google Gemini)** was used as an AI coding assistant during development.
- **Parts of the Work Touched**: Scaffolded the modular `database/`, `backend/`, and `frontend/` codebase; drafted the PostgreSQL schema and 30-day sample data; drafted the React dashboard components, Express REST APIs, automated tests, and documentation.
- **What Was Verified and Changed Afterwards**:
  - Removed an earlier experimental ML microservice so the application remains a clean `React + Vite → Node.js + Express → PostgreSQL` architecture with zero runtime AI/ML dependencies.
  - Added explicit `patient_id` scoping and ascending chronological sorting (`recorded_at ASC`) across the database schema, API routes (`/api/patients/:patientId/symptoms`), and frontend table.
  - Hardened `frontend/src/api/client.js` to handle network failures and non-JSON server/proxy responses cleanly.
  - Verified all backend (`node --test`) and frontend (`vitest`, `vite build`) checks after final edits.
