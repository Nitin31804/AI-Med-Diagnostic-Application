# AI Med Diagnostic Application

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/E2E_Tests-Playwright-green?style=for-the-badge&logo=playwright)
![CI](https://github.com/Nitin31804/AI-Med-Diagnostic-Application/actions/workflows/playwright.yml/badge.svg)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

> A HIPAA-aware AI-powered hospital management platform with patient records, doctor scheduling, appointment management and AI-driven medical insights.

![AetherMed Pro Sign In](docs/login-preview.webp)

---

> [!WARNING]
> This system is for informational purposes only. It is **NOT FDA approved** as a Software as a Medical Device (SaMD) and must not be used as a substitute for professional medical advice.

---

## Features

- **Multi-Role Authentication** — Separate dashboards for Patients, Doctors, and Admins (public signup restricted to `PATIENT`)
- **AI Triage Insights** — Google Gemini (`gemini-3.5-flash-lite`) via `GEMINI_API_KEY`, falling back to local Ollama (`llama3.2:1b`) and an explicitly labeled rule-based fallback
- **Security Hardening** — Mandatory production `JWT_SECRET`, strict CORS allowlist, per-IP rate limiting, security headers, ownership checks on refills, and safe user projections (no `passwordHash` leaks)
- **PII Anonymization** — Strips Emails, Phone Numbers, SSNs and DOBs before any AI call
- **Appointment Management** — Full CRUD for scheduling and managing clinical appointments
- **Automated E2E Tests** — Playwright test suite runs on every GitHub push via CI/CD
- **Legal Compliance** — Un-dismissible FDA disclaimer on every page

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 + React 19 (App Router) |
| Language | TypeScript |
| AI Integration | Google Gemini (`gemini-3.5-flash-lite`) → Ollama → labeled fallback |
| Styling | Tailwind CSS |
| Testing | Playwright (E2E) |
| CI/CD | GitHub Actions |

---

## Getting Started

```bash
# Clone the repository
git clone https://github.com/Nitin31804/AI-Med-Diagnostic-Application.git
cd AI-Med-Diagnostic-Application

# Copy environment templates
cp .env.example .env.local
cp backend/.env.example backend/.env

# Install frontend & backend dependencies
npm ci
npm --prefix backend ci
npx --prefix backend prisma generate

# Start both frontend (:4000) and backend (:3001)
npm run dev:all
```

Open [http://localhost:4000](http://localhost:4000) (API runs at [http://localhost:3001](http://localhost:3001)).

## Running Tests

```bash
# Backend security & RBAC integration tests (isolated temp SQLite DB)
npm --prefix backend run build && npm --prefix backend test

# Frontend Playwright E2E tests
npm run test
```

## Screenshots

| Sign In | Registration |
| --- | --- |
| ![Sign In](docs/login-preview.webp) | ![Register](docs/register-preview.webp) |

---

## User Roles

| Role | Access |
|---|---|
| **Patient** | Book appointments, view prescriptions, AI symptom checker |
| **Doctor** | Manage schedules, write prescriptions, view patient history |
| **Admin** | Full user management, system analytics dashboard |

---

## Project Structure

```
src/
|-- app/
|   |-- login/       # Auth page (login + register)
|   |-- patient/     # Patient dashboard
|   |-- doctor/      # Doctor dashboard
|   |-- admin/       # Admin control panel
|-- lib/
|   |-- anonymizer.ts  # HIPAA PII scrubber
|   |-- store.ts       # Zustand auth state
|-- components/        # Shared UI components
e2e/                   # Playwright E2E tests
backend/               # Express.js REST API + Prisma ORM
```

