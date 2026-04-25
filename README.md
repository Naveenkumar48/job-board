# Job Board & ATS

A full-stack Job Board and Applicant Tracking System (ATS) built with React, Node.js, and PostgreSQL. Features role-based dashboards for candidates, recruiters, and admins with a complete hiring pipeline.

## Features

### Candidate
- Browse and search job listings
- View detailed job descriptions
- Apply to jobs with resume upload (PDF) and cover letter
- Track application status in real-time
- Manage profile and view application history

### Recruiter
- Post new job openings
- Edit and manage job listings
- Kanban pipeline to track applicants through stages (Applied → Screening → Interview → Offer → Hired)
- View candidate applications and resumes
- Update application stages with notes

### Admin
- Dashboard overview
- User management (view, create, update, delete users)
- System-wide settings and monitoring

### Shared
- JWT-based authentication with access/refresh tokens
- Role-based access control (Candidate, Recruiter, Admin)
- File upload support (AWS S3 or local storage fallback)
- Email notifications for application updates
- Rate limiting and security headers (Helmet)
- Responsive UI with Tailwind CSS

## Tech Stack

### Frontend
- **React 18** with Vite
- **React Router DOM** - Client-side routing
- **Zustand** - State management
- **TanStack Query (React Query)** - Data fetching/caching
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Hook Form / React Dropzone** - File uploads
- **React Hot Toast** - Notifications

### Backend
- **Node.js** with Express 5
- **PostgreSQL** (via `pg` client)
- **JWT** (jsonwebtoken) - Authentication
- **bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **Multer** - File upload handling
- **Helmet** + **CORS** - Security
- **Nodemailer** - Email sending
- **AWS SDK v3** - S3 file storage

### Infrastructure
- **Docker** - PostgreSQL 15 via Docker Compose
- **dotenvx** - Environment variable management

## Prerequisites

- Node.js >= 18
- Docker & Docker Compose
- PostgreSQL (or use the provided Docker setup)
- AWS S3 bucket (optional - falls back to local storage)

## Quick Start

### 1. Clone & Install

```bash
cd job-board
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment

Copy the example env file and update values:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
# Required
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/jobboard
ACCESS_TOKEN_SECRET=your-access-secret-here
REFRESH_TOKEN_SECRET=your-refresh-secret-here

# Optional (for production)
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_S3_BUCKET=your-bucket
AWS_REGION=ap-south-1

# Optional (for email notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@email.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@jobboard.com
```

> **Note:** If AWS/SMTP are not configured, the app uses local file storage and skips email notifications (development-friendly).

### 3. Start PostgreSQL

```bash
docker compose up -d
```

### 4. Run Migrations & Seed

```bash
cd backend
npm run migrate
npm run seed
```

This creates demo data:
- 3 users (admin, recruiter, candidate)
- 1 company
- 6 jobs (various statuses)
- 3 sample applications

### 5. Start Development Servers

From the project root:

```bash
npm run dev
```

Or start separately:

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

### 6. Access the App

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 (or 5174 if 5173 is taken) |
| Backend API | http://localhost:8000 |
| Health Check | http://localhost:8000/api/health |

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@demo.com` | `Password123!` |
| Recruiter | `recruiter@demo.com` | `Password123!` |
| Candidate | `candidate@demo.com` | `Password123!` |

## Project Structure

```
job-board/
├── backend/
│   ├── src/
│   │   ├── config/          # DB, env, S3 config
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Auth, validation, rate limiting
│   │   ├── routes/          # API route definitions
│   │   ├── services/        # Business logic
│   │   └── db/
│   │       ├── migrations/   # SQL migration files
│   │       ├── migrate.js    # Migration runner
│   │       └── seed.js       # Demo data seeder
│   ├── uploads/             # Local file storage (dev)
│   ├── .env                 # Environment variables
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   │   ├── layout/      # Layout wrappers
│   │   │   └── shared/     # Shared UI components
│   │   ├── pages/           # Route pages
│   │   │   ├── public/      # Public pages (Home, Jobs, Login)
│   │   │   ├── candidate/   # Candidate pages
│   │   │   ├── recruiter/   # Recruiter pages
│   │   │   └── admin/       # Admin pages
│   │   ├── hooks/           # Custom React hooks
│   │   ├── api/             # API client functions
│   │   ├── store/           # Zustand stores
│   │   └── utils/           # Utilities (toast, etc.)
│   ├── index.html
│   └── package.json
│
├── docker-compose.yml        # PostgreSQL service
├── package.json              # Root workspace config
└── README.md
```

## API Endpoints

### Authentication
| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| POST | `/api/auth/refresh` | Refresh access token | Public |
| GET | `/api/auth/me` | Get current user | Authenticated |

### Jobs
| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/api/jobs` | List jobs (paginated, filterable) | Public |
| GET | `/api/jobs/:id` | Get job details | Public |
| POST | `/api/jobs` | Create job | Recruiter/Admin |
| PUT | `/api/jobs/:id` | Update job | Recruiter/Admin |
| DELETE | `/api/jobs/:id` | Delete job | Recruiter/Admin |
| PATCH | `/api/jobs/:id/status` | Update job status | Recruiter/Admin |

### Applications
| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| POST | `/api/applications` | Apply to job (with resume) | Candidate |
| GET | `/api/applications/mine` | My applications | Candidate |
| GET | `/api/applications/job/:jobId` | Get job applications (Kanban) | Recruiter/Admin |
| PATCH | `/api/applications/:id/stage` | Update application stage | Recruiter/Admin |
| GET | `/api/applications/:id` | Get application by ID | Owner/Recruiter/Admin |
| DELETE | `/api/applications/:id` | Delete application | Owner/Admin |

### Companies
| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/api/companies` | List companies | Public |
| GET | `/api/companies/:id` | Get company details | Public |
| POST | `/api/companies` | Create company | Admin |
| PUT | `/api/companies/:id` | Update company | Admin |
| DELETE | `/api/companies/:id` | Delete company | Admin |

### Users (Admin)
| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/api/users` | List all users | Admin |
| GET | `/api/users/:id` | Get user details | Admin |
| POST | `/api/users` | Create user | Admin |
| PUT | `/api/users/:id` | Update user | Admin |
| DELETE | `/api/users/:id` | Delete user | Admin |

### Notifications
| Method | Endpoint | Description | Access |
|--------|-----------|-------------|--------|
| GET | `/api/notifications` | Get my notifications | Authenticated |
| PATCH | `/api/notifications/:id/read` | Mark as read | Authenticated |

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 8000 | Server port |
| `NODE_ENV` | No | development | Environment mode |
| `DATABASE_URL` | Yes | - | PostgreSQL connection string |
| `ACCESS_TOKEN_SECRET` | Yes | - | JWT secret for access tokens |
| `REFRESH_TOKEN_SECRET` | Yes | - | JWT secret for refresh tokens |
| `FRONTEND_URL` | No | http://localhost:5173 | CORS allowed origin |
| `AWS_REGION` | No | ap-south-1 | AWS S3 region |
| `AWS_ACCESS_KEY_ID` | No | - | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | No | - | AWS secret key |
| `AWS_S3_BUCKET` | No | - | S3 bucket name |
| `SMTP_HOST` | No | - | SMTP server host |
| `SMTP_PORT` | No | 587 | SMTP server port |
| `SMTP_USER` | No | - | SMTP username |
| `SMTP_PASS` | No | - | SMTP password |
| `EMAIL_FROM` | No | noreply@jobboard.com | Default sender email |

## Database Schema

- **users** - User accounts (candidate, recruiter, admin)
- **companies** - Company profiles
- **jobs** - Job postings
- **applications** - Job applications with pipeline stages
- **pipeline_stages** - Stage change history
- **notifications** - User notifications
- **refresh_tokens** - JWT refresh token storage

## Available Scripts

### Root
| Script | Description |
|--------|-------------|
| `npm run dev` | Start both backend and frontend |

### Backend (`cd backend`)
| Script | Description |
|--------|-------------|
| `npm run dev` | Start with nodemon (auto-reload) |
| `npm start` | Start production server |
| `npm run migrate` | Run database migrations |
| `npm run seed` | Seed demo data |

### Frontend (`cd frontend`)
| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

## License

ISC
