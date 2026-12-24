# ClinicCare — Clinic Appointment Management System

ClinicCare is a full-stack outpatient appointment management system built for small and medium-sized clinics. It brings **Patients**, **Doctors**, and **Clinic Administrators** together on one unified scheduling platform with role-based access control, real SQLite persistence, live slot availability, double-booking prevention, and audit-logged status workflows.

> **Disclaimer:** ClinicCare is a demonstration/portfolio project seeded with sample data. It is **not** HIPAA-certified or intended for real patient medical records.

## Key Features

- **Public Clinic Portal**
  - Responsive landing page with live clinic summary metrics pulled from the database.
  - Doctor directory with live search by name/qualifications and specialization filtering.
  - Doctor profile modal showing biography, fee, working days, and live open appointment slots.
- **Patient Role**
  - Register, sign in, sign out, and update personal/emergency contact details.
  - Book real open appointment slots (past times, clinic closed hours, and already-booked slots blocked on the backend).
  - Track upcoming visits, search/filter/sort/paginate appointment history, view status timelines, and cancel appointments honoring clinic cancellation-window rules.
- **Doctor Role**
  - View today's schedule, pending requests queue, and appointment breakdown chart.
  - Approve or decline pending requests, mark confirmed visits completed or no-show, and record notes.
  - Configure weekly availability windows and slot lengths (`15 / 20 / 30 / 45 / 60 min`) and edit public biography.
- **Administrator Role**
  - Live dashboard KPIs and analytics charts (appointment volume by date and by specialization).
  - Manage doctors (add new accounts, edit profiles/fees/rooms, deactivate/reactivate).
  - Manage medical specializations and patient account status.
  - Search, filter, reschedule, cancel, or override any appointment with full status history tracking.
  - Configure clinic name, contact details, weekday/Saturday hours, Sunday closure, and cancellation notice window.

## Architecture & Project Structure

The hosted preview runs the React/TypeScript frontend paired with an Express + native SQLite (`node:sqlite`) REST API on port 3000. A matching Python **FastAPI + SQLAlchemy + Pydantic + pytest** backend is also provided in `backend/` for local Python development and PostgreSQL migration.

```text
cliniccare/
├── src/                        # React 19 + TypeScript + Tailwind CSS v4 frontend
│   ├── components/             # AuthModal, BookingModal, ConfirmDialog, DoctorAvatar, DetailModal
│   ├── context/                # AuthContext, ToastContext
│   ├── layouts/                # DashboardLayout (responsive sidebar + breadcrumb header)
│   ├── pages/                  # LandingPage, PatientDashboard, DoctorDashboard, AdminDashboard
│   ├── services/               # Typed fetch API client (credentials + CSRF header)
│   ├── types/                  # Shared TypeScript interfaces
│   └── utils/                  # Date, time, currency, working day, and status helpers
├── server/                     # Live Express + SQLite REST API (runs on port 3000)
│   ├── db.ts                   # 8-table SQLite schema, FK constraints, partial unique double-booking index
│   ├── seed.ts                 # Idempotent demo data seeder
│   ├── auth.ts                 # bcryptjs, HTTP-only JWT cookies, CSRF check, rate limiter, RBAC
│   ├── validation.ts           # Zod request validation schemas
│   ├── slots.ts                # Live slot calculator
│   └── routes/                 # authRoutes, clinicRoutes, appointmentRoutes, dashboardRoutes
├── server.ts                   # Express + Vite middleware entrypoint
└── backend/                    # Reference Python FastAPI + SQLAlchemy + pytest backend
    ├── app/
    │   ├── core/security.py    # bcrypt, JWT HTTP-only cookie auth, RBAC dependencies
    │   ├── database/session.py # SQLAlchemy session (SQLite -> PostgreSQL ready)
    │   ├── models/models.py    # 8 relational ORM models + double-booking unique index
    │   ├── schemas/schemas.py  # Pydantic v2 validation schemas
    │   └── main.py             # FastAPI REST endpoints + Swagger UI at /docs
    ├── tests/test_cliniccare.py# Pytest integration tests
    └── requirements.txt
```

## Database Schema (8 Tables)

1. `users` — accounts, bcrypt password hashes, roles (`patient`, `doctor`, `admin`), active flag
2. `patients` — optional patient profile fields linked 1:1 to `users`
3. `specializations` — clinic departments and visibility
4. `doctors` — qualifications, experience, consultation fee, suite, bio, avatar
5. `doctor_availability` — recurring weekday windows and slot duration
6. `appointments` — booking code, date/time, reason, notes, workflow status, cancellation info
7. `appointment_status_history` — immutable audit trail of every status transition
8. `clinic_settings` — working hours, Sunday toggle, default slot length, cancellation window

Double-booking prevention is enforced both inside atomic database transactions and via a partial unique index on `(doctor_id, appointment_date, start_time) WHERE status IN ('pending', 'confirmed', 'completed')`.

## Demo Credentials

Demo accounts are seeded automatically on first launch (passwords are hashed with bcrypt in SQLite and never sent to the client):

| Role | Email | Password |
| :--- | :--- | :--- |
| Patient | `sarah.johnson@cliniccare.demo` | `PatientDemo!23` |
| Doctor | `elena.vance@cliniccare.demo` | `DoctorDemo!23` |
| Admin | `admin@cliniccare.demo` | `AdminDemo!23` |

You can override demo seed passwords via `DEMO_PATIENT_PASSWORD`, `DEMO_DOCTOR_PASSWORD`, and `DEMO_ADMIN_PASSWORD` in `.env`. Before deploying publicly, set a strong `JWT_SECRET` and replace demo accounts.

## Running Locally

### 1. Live Full-Stack App (Node.js 22 + Express + SQLite + Vite)

```bash
cp .env.example .env
npm install
npm run dev
```

Visit `http://localhost:3000`.

### 2. Optional FastAPI Reference Backend & Pytest Suite

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Interactive Swagger documentation is available at `http://localhost:8000/docs`. To switch from SQLite to PostgreSQL later, set `DATABASE_URL=postgresql+psycopg://user:pass@host:5432/cliniccare`.

Run backend tests with:

```bash
cd backend
pytest -v
```

## Security Highlights

- Passwords hashed with `bcryptjs` (Node) / `bcrypt` (Python); never exposed via API.
- JWT sessions issued in `HttpOnly; Secure; SameSite=None; Partitioned` cookies (live iframe server) with CSRF `Origin` / `X-Requested-With` checks on mutations.
- Sliding-window rate limiting on login and registration endpoints.
- Parameterized prepared statements / ORM queries across all endpoints.
- Server-side role and record-ownership authorization on every protected route.

## Future Improvements

- Automated email/SMS appointment reminders via background worker.
- Multi-location clinic rooms and resource scheduling.
- Exportable CSV/PDF monthly operations reports.
- Alembic migrations for production PostgreSQL deployments.
