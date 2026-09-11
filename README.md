# AI Med Diagnostic Application

## Overview
A HIPAA-aware, AI-driven medical diagnostic platform integrating Next.js with localized Generative AI to provide secure, preliminary symptom analysis.

## Tech Stack
- **Framework:** Next.js & TypeScript
- **AI Integration:** Ollama / Gemini (Local Generative AI)
- **End-to-End Testing:** Playwright
- **CI/CD:** GitHub Actions

## Key Features
- **PII Data Anonymization:** A custom middleware strips Emails, Phone Numbers, SSNs, and Dates of Birth *before* transmission to AI models, strictly protecting patient data sovereignty.
- **Legal Compliance:** Architected with un-dismissible disclaimers clarifying its non-FDA (SaMD) status.
- **Automated E2E Testing:** A fully automated Playwright CI/CD pipeline validates critical user flows in headless browsers on every GitHub push, mathematically optimized with strict CI timeouts.
- **Strict Typing:** A highly rigorous TypeScript configuration ensuring zero `any` types and high runtime stability.

## Getting Started
```bash
npm install
npm run dev
```

## Testing
Run the End-to-End test suite locally:
```bash
npm run test
```
