# MediBook — Smart Healthcare Platform

A full-featured medical appointment booking SaaS built with React + TypeScript + Vite.

## Quick Start

```bash
cd frontend
npm install
npm run dev
```

Runs at **http://localhost:5179**

## Demo Credentials

Any email and password works. Select a role to explore different views:
- **Patient** — book appointments, view health records, track vitals
- **Doctor** — patient management (coming in full backend version)
- **Admin** — platform analytics

## Pages

| Route | Description |
|-------|-------------|
| `/` | Public landing page with doctor search |
| `/doctors` | Browse & book specialists |
| `/departments` | Medical departments overview |
| `/login` | Sign in |
| `/register` | Create account |
| `/dashboard` | Patient dashboard with vitals & calendar |
| `/appointments` | Appointment history & management |
| `/records` | Health records & downloads |

## Tech Stack (Frontend)

- React 18 + TypeScript
- Vite (runs on port 5179)
- Framer Motion (animations)
- Lucide React (icons)
- React Router v6
- Tailwind CSS
- Fraunces + Plus Jakarta Sans + JetBrains Mono fonts

## Full Stack Version

The full backend version includes Django 5, PostgreSQL, WebSockets, Celery, Stripe, and Docker.
See `medibook_fullstack_v4.zip` for the complete stack.
