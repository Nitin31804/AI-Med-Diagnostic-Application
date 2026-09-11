# AI Med Diagnostic Application

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/E2E_Tests-Playwright-green?style=for-the-badge&logo=playwright)
![CI](https://github.com/Nitin31804/AI-Med-Diagnostic-Application/actions/workflows/playwright.yml/badge.svg)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

> A HIPAA-aware AI-powered hospital management platform with patient records, doctor scheduling, appointment management and AI-driven medical insights.

---

> [!WARNING]
> This system is for informational purposes only. It is **NOT FDA approved** as a Software as a Medical Device (SaMD) and must not be used as a substitute for professional medical advice.

---

## Features

- **Multi-Role Authentication** — Separate dashboards for Patients, Doctors, and Admins
- **AI Diagnostic Insights** — Powered by Google Gemini for preliminary symptom analysis
- **PII Anonymization** — Strips Emails, Phone Numbers, SSNs and DOBs before any AI call
- **Appointment Management** — Full CRUD for scheduling and managing clinical appointments
- **Automated E2E Tests** — Playwright test suite runs on every GitHub push via CI/CD
- **Legal Compliance** — Un-dismissible FDA disclaimer on every page

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| AI Integration | Google Gemini / Ollama |
| Styling | Tailwind CSS |
| Testing | Playwright (E2E) |
| CI/CD | GitHub Actions |

---

## Getting Started

```bash
# Clone the repository
git clone https://github.com/Nitin31804/AI-Med-Diagnostic-Application.git
cd AI-Med-Diagnostic-Application

# Install dependencies
npm install --legacy-peer-deps

# Start the development server
npm run dev
```

Open [http://localhost:4000](http://localhost:4000)

## Running E2E Tests

```bash
npm run test
```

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

