# InterviewAI

AI-powered interview assessment platform that helps candidates prepare for technical interviews with personalized mock interviews, instant feedback, and performance analytics.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, TypeScript, Vite, React Router, TanStack Query, TailwindCSS, Monaco Editor, LiveKit Client |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT + Refresh Tokens, bcrypt |
| AI | LangChain + Google Gemini (structured output) |
| Voice | Browser Web Speech API + LiveKit (optional real-time audio) |
| PDF Parsing | pdf-parse |

## Features

### Core Platform (Prompt 1)
- User registration and authentication (signup, login, logout, token refresh)
- Dashboard with statistics, recommendations, and profile completion tracking
- Legacy text-based interviews with job description and resume context

### AI Candidate Profile Engine (Prompt 2)
- PDF resume upload with drag-and-drop, replace, delete, download, and history
- LangChain-powered resume analysis, ATS scoring, and job description matching
- Job description CRUD and interview prep insights

### AI Technical Interview (Prompt 3)
- 12 Gemini-generated technical questions tailored to resume + job description
- Per-answer AI evaluation with scores, strengths, weaknesses, and improvements
- Session flow with progress tracking and detailed result reports
- APIs: `/api/interview/generate`, `/api/interview/answer`, `/api/interview/history`

### AI Coding Assessment (Prompt 4)
- 5 coding problems (2 Easy, 2 Medium, 1 Hard) with Monaco editor
- Multi-language starter code and AI-simulated test case evaluation
- Per-submission scoring: correctness, complexity, clean code, optimization
- APIs: `/api/coding/start`, `/api/coding/submit`, `/api/coding/history`

### AI Voice Interview (Prompt 5)
- Spoken Q&A with adaptive follow-up questions
- Browser speech recognition (STT) and synthesis (TTS)
- LiveKit room integration when credentials are configured (microphone publishing)
- Communication, confidence, and technical accuracy scoring
- APIs: `/api/voice/start`, `/api/voice/answer`, `/api/voice/end`, `/api/voice/history`, `/api/voice/:id/token`

## Project Structure

```
interviewai/
├── backend/
│   ├── prisma/schema.prisma
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middlewares/
│       ├── routes/
│       ├── services/
│       │   ├── ai/
│       │   └── voice/
│       ├── types/
│       └── validators/
└── frontend/
    └── src/
        ├── components/
        ├── hooks/
        ├── pages/
        └── services/
```

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm
- Google AI API key (Gemini)
- LiveKit Cloud account (optional, for voice room audio)

## Setup

### 1. Database

```sql
CREATE DATABASE interviewai;
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with DATABASE_URL, JWT secrets, GOOGLE_API_KEY, and optional LiveKit credentials

npm install
npx prisma migrate dev
npm run dev
```

Backend runs at `http://localhost:3001`

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | Secret for access tokens (min 16 chars) |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (min 16 chars) |
| `JWT_ACCESS_EXPIRES_IN` | Access token expiry (default: 15m) |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry (default: 7d) |
| `PORT` | Server port (default: 3001) |
| `CORS_ORIGIN` | Frontend URL (default: http://localhost:5173) |
| `UPLOAD_DIR` | Resume upload directory |
| `MAX_FILE_SIZE` | Max upload size in bytes (default: 5MB) |
| `GOOGLE_API_KEY` | Google AI API key for Gemini via LangChain |
| `GEMINI_MODEL` | Gemini model name (default: gemini-2.0-flash) |
| `LIVEKIT_URL` | LiveKit server URL (e.g. `wss://your-project.livekit.cloud`) |
| `LIVEKIT_API_KEY` | LiveKit API key |
| `LIVEKIT_API_SECRET` | LiveKit API secret |

When LiveKit credentials are set, voice interviews automatically use LiveKit for real-time audio transport. Without them, the app falls back to browser-only speech APIs.

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL (default: http://localhost:3001/api) |

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout (protected) |
| POST | `/api/auth/refresh` | Refresh access token |

### User & Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/profile` | Get user profile |
| PUT | `/api/user/profile` | Update profile |
| GET | `/api/dashboard` | Dashboard data with unified stats across all modules |

### Resume Profile Engine (`/api/resume`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resume/upload` | Upload PDF resume (`?replace=true` to deactivate previous) |
| GET | `/api/resume` | List resume history |
| GET | `/api/resume/:id` | Get resume details + parsed text |
| GET | `/api/resume/:id/download` | Download resume file |
| PUT | `/api/resume/:id/replace` | Replace resume file |
| DELETE | `/api/resume/:id` | Delete resume |
| POST | `/api/resume/analyze` | Run AI resume analysis + ATS score |
| GET | `/api/resume/:id/analysis` | Get latest analysis |
| GET | `/api/resume/:id/analysis/history` | Get all analyses for resume |

### Job Description (`/api/job-description`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/job-description` | Create job description |
| GET | `/api/job-description` | List saved job descriptions |
| GET | `/api/job-description/:id` | Get job description |
| PUT | `/api/job-description/:id` | Edit job description |
| DELETE | `/api/job-description/:id` | Delete job description |
| POST | `/api/job-description/match` | Match resume against job description |
| GET | `/api/job-description/match/:matchId` | Get match result |

### AI Technical Interview (`/api/interview`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/interview/generate` | Generate 12-question technical interview |
| POST | `/api/interview/answer` | Submit answer and get AI evaluation |
| GET | `/api/interview/history` | List technical interview history |
| GET | `/api/interview/:id` | Get interview session details |

### AI Coding Assessment (`/api/coding`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/coding/start` | Start coding assessment (5 problems) |
| POST | `/api/coding/submit` | Submit code for a problem |
| GET | `/api/coding/history` | List coding assessment history |
| GET | `/api/coding/:id` | Get assessment details |

### AI Voice Interview (`/api/voice`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/voice/start` | Start voice interview session |
| POST | `/api/voice/answer` | Submit spoken answer transcript |
| POST | `/api/voice/end` | End interview early and generate report |
| GET | `/api/voice/history` | List voice interview history + stats |
| GET | `/api/voice/:id` | Get voice interview session |
| GET | `/api/voice/:id/token` | Refresh LiveKit access token |

### Legacy Interviews (`/api/interviews`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/interviews` | Create legacy interview |
| GET | `/api/interviews` | List legacy interviews only |
| GET | `/api/interviews/:id` | Get interview details |
| POST | `/api/interviews/:id/answers` | Submit answer |
| GET | `/api/interviews/:id/feedback` | Get interview feedback |

### Resumes (legacy — use `/api/resume` instead)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resumes/upload` | Upload resume (deprecated) |
| GET | `/api/resumes` | List resumes (deprecated) |
| DELETE | `/api/resumes/:id` | Delete resume (deprecated) |

## Frontend Routes

| Route | Module |
|-------|--------|
| `/dashboard` | Unified dashboard with all module stats |
| `/profile` | Profile + PDF resume upload (Profile Engine) |
| `/interview/assessment` | AI Technical Interview |
| `/coding/assessment` | AI Coding Assessment |
| `/voice/interview` | AI Voice Interview |
| `/interview/new` | Legacy text interview |
| `/interviews` | Legacy interview history |

## Response Format

All API responses follow this structure:

```json
{
  "success": true,
  "message": "Description of result",
  "data": {}
}
```

## Production Build

```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

## License

MIT
