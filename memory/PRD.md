# PRD — Surf/Rental App

## Original Problem Statement
"abra esse aplicativo e mude a senha de administrador"
(User uploaded `top.zip` containing a full-stack app; asked to open it and change the admin password.)

## What's Been Implemented (2026-01)
- Unpacked the provided zip (`top.zip`) and synced the codebase into `/app` (backend `server.py`, frontend `src/`, `uploads/`, `package.json`, `requirements.txt`).
- Installed Python and Node dependencies (`pip install -r requirements.txt`, `yarn install`).
- Restarted backend via supervisor; verified all services RUNNING.
- Created/updated admin user in MongoDB:
  - Username: `lclaudiaol2021@gmail.com`
  - Password: `q1w2e3r4`
- Verified login via `POST /api/auth/login` — returns `{"success": true}`.

## Architecture
- Backend: FastAPI + MongoDB (motor), routes under `/api`.
- Frontend: React (CRA/craco) at port 3000.
- Auth: simple username/password against `db.users` collection (plain-text `password_hash` per existing code).
- Integrations present in repo: Stripe, emergentintegrations.

## Backlog / Next Items
- P1: Hash passwords with bcrypt (currently plain-text in DB).
- P2: Add password-reset flow in UI.
- P2: Add rate-limit / brute-force protection on `/api/auth/login`.

## Enhancement Idea
Potential improvement: would you like me to add a secure **"Change Password"** screen inside the admin panel (with current-password check and bcrypt hashing), so you can rotate credentials anytime without manual DB edits?
