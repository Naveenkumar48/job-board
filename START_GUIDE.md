# Job Board - Start Guide

This guide shows you how to start the Job Board & ATS project from scratch.

## Prerequisites

- **Node.js** >= 18
- **Docker** & **Docker Compose** (for PostgreSQL)
- **npm** (comes with Node.js)

## Step 1: Clone & Install Dependencies

```bash
cd job-board

# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

## Step 2: Configure Environment

Copy the example env file and update values:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and update at least these **required** values:

```env
# REQUIRED - Change these!
ACCESS_TOKEN_SECRET=your-access-secret-here
REFRESH_TOKEN_SECRET=your-refresh-secret-here

# Optional - Leave as-is for development
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/jobboard
FRONTEND_URL=http://localhost:5173
```

> **Note:** For `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`, generate secure random strings:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```
> Run twice, once for each secret.

## Step 3: Start PostgreSQL Database

```bash
cd job-board
docker compose up -d
```

This starts a PostgreSQL 15 container on port **5433**.

Verify it's running:
```bash
docker compose ps
```

## Step 4: Run Database Migrations

```bash
cd backend
npm run migrate
```

This creates all tables: `users`, `companies`, `jobs`, `applications`, `pipeline_stages`, `notifications`, `refresh_tokens`.

## Step 5: Seed Demo Data (Optional)

```bash
cd backend
npm run seed
```

This creates demo accounts and sample data:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@demo.com` | `Password123!` |
| Recruiter | `recruiter@demo.com` | `Password123!` |
| Candidate | `candidate@demo.com` | `Password123!` |

## Step 6: Start Development Servers

From the project root (`/home/naveenkumar/job-board`):

```bash
npm run dev
```

This starts both servers:
- **Backend**: http://localhost:8000
- **Frontend**: http://localhost:5173 (or 5174 if 5173 is taken)

## Step 7: Access the Application

Open your browser:

| URL | Description |
|-----|-------------|
| http://localhost:5174/ | Frontend home page |
| http://localhost:5174/login | Login page |
| http://localhost:8000/api/health | Backend health check |

## Quick Verification

1. Open http://localhost:5174/login
2. Login with `candidate@demo.com` / `Password123!`
3. Browse jobs at http://localhost:5174/jobs
4. Click a job to view details
5. Click **"Apply Now"** to apply (upload a PDF resume)

## Stopping the Project

### Stop dev servers:
Press `Ctrl+C` in the terminal running `npm run dev`.

### Stop PostgreSQL:
```bash
cd job-board
docker compose down
```

## Project Structure

```
job-board/
├── backend/          # Node.js + Express API
│   ├── src/
│   │   ├── config/      # DB, env configs
│   │   ├── controllers/  # Request handlers
│   │   ├── middleware/  # Auth, validation
│   │   ├── routes/      # API routes
│   │   ├── services/    # Business logic
│   │   └── db/          # Migrations & seed
│   └── .env             # Environment variables
│
├── frontend/         # React + Vite
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Route pages
│   │   ├── hooks/       # Custom React hooks
│   │   ├── api/         # API client
│   │   └── store/       # Zustand state
│   └── ...
│
├── docker-compose.yml   # PostgreSQL service
├── package.json           # Root workspace
└── START_GUIDE.md       # This file
```

## Common Issues

### Port already in use
- **5173 taken**: Frontend will use 5174
- **8000 taken**: Change `PORT` in `backend/.env`

### Database connection failed
- Ensure Docker is running: `docker compose ps`
- Check logs: `docker compose logs postgres`

### Backend crashed
- Check logs: `tail -f /tmp/backend.log`
- Common fix: `cd backend && npm run dev`

### Frontend crashed
- Check logs: `tail -f /tmp/frontend.log`
- Common fix: `cd frontend && npm run dev`

## Scripts Reference

### Root
| Command | Description |
|---------|-------------|
| `npm run dev` | Start both backend + frontend |

### Backend (`cd backend`)
| Command | Description |
|---------|-------------|
| `npm run dev` | Start with auto-reload (nodemon) |
| `npm start` | Start production server |
| `npm run migrate` | Run DB migrations |
| `npm run seed` | Seed demo data |

### Frontend (`cd frontend`)
| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
