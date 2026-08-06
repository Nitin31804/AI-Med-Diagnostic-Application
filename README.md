# AetherMed Pro 🏥

A Next-Generation, AI-driven Electronic Health Record (EHR) and Patient Management System. Built to replace fragmented legacy software with a unified, intelligent platform that serves Medical Professionals, Patients, and Administrators.

---

## 🌟 Core Problem Solved
Healthcare software is notoriously fragmented, ugly, and hard to use. Doctors suffer from cognitive overload trying to parse patient files, while patients are left in a "black box" regarding their own lab results and appointments. 

**AetherMed Pro** solves this by unifying the entire clinic into a single, real-time platform with a sleek, premium dark-mode interface. It directly integrates **Google Gemini AI** to act as a clinical co-pilot, reducing physician burnout and empowering patients with total transparency.

---

## ✨ Key Features

### 1. Doctor Workspace (Clinical Command Center)
* **Live Patient Queue:** Doctors can view a real-time list of all patients waiting for appointments, including their vitals and triage score.
* **Google Gemini AI Integration:** Doctors can run an instant AI Clinical Analysis on a patient's symptoms. Powered by Google Gemini 1.5 Flash, the AI generates a differential diagnosis, calculates urgency, and recommends next steps.
* **Integrated Charting:** A tabbed interface allows doctors to seamlessly switch between Clinical Notes, Prescriptions, and Lab Results for a specific patient without redundant navigation.

### 2. Patient Portal (Total Transparency)
* **Health Profile & Vitals:** Patients can view their exact health profile (Age, Blood Type, Allergies) which is dynamically calculated from the backend.
* **Appointment Booking & Reminders:** A functional appointment system backed by an automated **Cron Job Notification System**. The backend automatically checks for upcoming appointments hourly and sends real-time UI notifications to the patient (and doctor) on the day of and day before the appointment.
* **Prescription Refills:** Patients can request medication refills with a single click, instantly syncing with the doctor's dashboard.

### 3. Administrator Dashboard
* **System Oversight:** Secure routes allow administrators to view the entire user base, oversee system metrics, and manage doctor/patient accounts.

---

## 🎨 Premium UI/UX Design
* **Glassmorphism Aesthetics:** The entire platform uses a custom, sleek dark-mode theme utilizing semi-transparent glassmorphism panels.
* **Dynamic Global Backgrounds:** A highly opaque, layered gradient overlay ensures that the stunning background imagery bleeds through the transparent shells without ever sacrificing text readability.
* **Custom Typography:** Integrated system-level typography (Bradley Hand ITC) ensures a distinct, professional visual identity across all components.
* **Zero Redundancy:** The layout is strictly optimized for each role. (e.g., Doctors use a split-view chart, Patients use a centralized hub).

---

## 🏗️ Technology Stack

### Frontend (Client Tier)
- **Framework:** Next.js 14 (React)
- **Language:** TypeScript
- **Styling:** Custom Vanilla CSS (Glassmorphism, CSS Modules, CSS Variables)
- **Icons:** Lucide React

### Backend (API Tier)
- **Runtime:** Node.js v22
- **Framework:** Express.js
- **Authentication:** JWT (JSON Web Tokens) with secure bcrypt password hashing.
- **Background Tasks:** `node-cron` for automated appointment reminders.

### Database (Data Tier)
- **ORM:** Prisma ORM
- **Database Engine:** SQLite (Local for development/presentation)

### Artificial Intelligence (AI Engine)
- **Integration:** Google Gemini 1.5 Flash via REST API integration.

---

## 🚀 How to Run the Project Locally

1. **Install Dependencies:**
   Navigate into both the root folder and the `/backend` folder and run `npm install`.

2. **Database Setup:**
   Inside the `/backend` folder, run:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run seed
   ```

3. **Start the Servers:**
   Open two terminals.
   Terminal 1 (Backend):
   ```bash
   cd backend
   npm run dev
   ```
   Terminal 2 (Frontend):
   ```bash
   npm run dev
   ```

4. **Access the Application:**
   Open your web browser and navigate to:
   **http://localhost:3000** (or whatever port Next.js assigns, typically 3000 or 4000).

## 🔑 Demo Accounts
* **Admin:** `superadmin@aethermed.com` / `AetherAdmin2026!`
* **Doctor:** `dr.demo@aethermed.com` / `password123`
* **Patient:** `patient.demo@example.com` / `password123`
