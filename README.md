# AegisScan

Lightweight SAST & AI Remediation Workbench for Node.js projects. Upload a `.zip` archive, scan it asynchronously with Semgrep (`p/javascript`, `p/nodejs`), triage findings, and generate cached, secret-redacted AI explanations and read-only fix diffs.

## Stack
- **Frontend:** React.js + Vite SPA (`react-router-dom`) with plain semantic CSS variables.
- **Backend:** Node.js + Express.js + `pg` (parameterized raw SQL, no ORM) with an in-process async worker (`setImmediate`) and `zod` request/AI-response validation.

## Prerequisites
- Node.js 20+
- PostgreSQL 14+
- Semgrep CLI (`semgrep --version`)

## Setup

### 1. Database
Create the `code_sentinel` database (matching `backend/.env.example`) and apply the schema:
```bash
createdb code_sentinel
psql -d code_sentinel -f backend/sql/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Configure DATABASE_URL, optional SEMGREP_PATH, AI_PROVIDER (gemini or openrouter), AI_API_KEY, AI_MODEL
npm install
npm run dev
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.

## Environment Variables
- `backend/.env`:
  - `PORT` (default `4000`)
  - `FRONTEND_ORIGIN` (default `http://localhost:5173`)
  - `DATABASE_URL` (e.g. `postgresql://postgres:postgres@localhost:5432/code_sentinel`)
  - `SEMGREP_PATH` (optional path to `semgrep` binary; falls back to `semgrep` on `PATH`)
  - `AI_PROVIDER` (`gemini` or `openrouter`)
  - `AI_API_KEY` (provider API key, read from env only)
  - `AI_MODEL` (Gemini or OpenRouter model ID)
- `frontend/.env`:
  - `VITE_API_BASE_URL` (default `http://localhost:4000`)

## API Endpoints
- `GET /api/dashboard/stats` — KPI counts, severity breakdown, recent scans, recent findings
- `GET /api/projects` — List projects with scan counts and open findings count
- `POST /api/projects` — Create a project (`name`, optional `description`)
- `GET /api/projects/:id` — Project details and scan history
- `POST /api/projects/:id/scans` — Upload `.zip` archive (`file` multipart field, max 10 MB) and queue async scan (`202 Accepted`)
- `GET /api/scans/:id` — Scan status, severity counts, and metadata
- `GET /api/scans/:id/findings` — List findings (supports `severity`, `status`, `file` query filters)
- `PATCH /api/findings/:id` — Update finding status (`Open`, `Resolved`, `Ignored`)
- `GET /api/findings/:id/ai` — Fetch cached AI explanation and fix diff
- `POST /api/findings/:id/ai/explain` — Generate (or return cached) AI vulnerability explanation
- `POST /api/findings/:id/ai/fix` — Generate (or return cached) AI read-only fix diff
