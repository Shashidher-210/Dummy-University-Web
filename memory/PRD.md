# Aldenwood University — Student Portal (PRD)

## Original Problem Statement
Build a complete, fully-functional, student-facing university portal for an original fictional U.S. university (from the uploaded Master Build Prompt PDF). Real navigation, persistent data, authentication, role security, complete student workflows. NO AI features, NO analytics command center, NO placeholder/stub pages. Clean navy + warm accent design, six quick-launch apps, slide-out navigation, seeded international graduate student.

## Architecture
- **Frontend**: React 19 + React Router 7, Tailwind + shadcn/ui, sonner toasts. JWT stored in localStorage (`ald_token`), sent via Authorization Bearer. AuthContext + ProtectedRoute + Layout (header w/ global search, notification bell, profile menu, slide-out nav drawer).
- **Backend**: FastAPI, JWT (bcrypt) auth, MongoDB (motor). All routes `/api`-prefixed. Seed data in `seed_data.py` / `seed_academics.py` / `seed_services.py`. RLS via `is_demo(user)` — only the seeded demo student sees seeded records; all mutations persist per `owner` user_id.
- **Identity**: Aldenwood University (fictional), navy #0F2A4A + amber #D9A441, Public Sans / Lora.

## User Personas
- International graduate student (primary) — Aarav Reddy, MSIT, F-1.
- Hidden test students (RLS verification, no data).
- Admin (support role).

## Core Requirements (static)
Auth, Home dashboard, Profile (+edit permitted fields), LMS (courses/modules/assignments/quizzes/discussions/attendance/grades), Registration (catalog/cart/conflict/holds/register/drop/waitlist), Records (degree progress/grades/transcript/calendar), Mail, Appointments, International Services, Finance (ledger + simulated payment), Service Desk, Forms, Library, Career, Campus Life, Directory, Notifications, Global Search.

## Implemented (2026-07-16)
- All modules above built and functional with realistic seeded data and persistent mutations.
- Auth (login/register/me/logout/forgot), demo + admin + 2 RLS test users seeded on startup.
- Simulated payment with receipt, quiz scoring, assignment submission, discussion posting, ticket comments, request timelines.
- Testing agent: backend 100% (53/53), frontend ~92% core flows verified. Fixes applied: ticket ID collision, no-op loop, inline cart conflict banner, hero loading guard.

## Test Credentials
- Student: `aarav.reddy@aldenwood.edu` / `Demo123!`
- Admin: `admin@aldenwood.edu` / `Admin123!`
- RLS test: `test.student1@aldenwood.edu` / `Test123!`

## Backlog / Next
- **P1**: File upload to object storage (currently metadata/filename only). Reschedule appointments. What-if degree audit. Wellness page.
- **P2**: Email-provider adapter for Mail (Microsoft 365). Login brute-force lockout. Explicit CORS origins if cookie auth adopted. Demo-reset endpoint. PDF generation for transcript/receipts (currently toast-simulated).
- **P2**: Persist more historical seed depth (full 30 mail / 40 library counts from spec).
