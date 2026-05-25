# EduGuide AI (KalKiOre)

EduGuide AI represents a highly polished, full-stack student career advisor and dashboard. Designed for professional academic counseling, it helps students discover qualified scholarships and entrance examinations, receive AI-generated sequential milestones, scan marksheets using OCR, and chat in real-time with an expert AI Counselor.

A full-blown **Dark Mode** toggle and notification state alerts have been built-in, making academic management accessible in low-light environments.

---

## 🚀 How to Run the Website Locally (VS Code & Brave Browser)

Follow these direct, simple steps to run and launch the application on your local computer to inspect the dashboard, OCR, and AI elements.

### 📋 Prerequisites
Before you start, make sure you have **Node.js** installed:
* [Download Node.js (Long Term Support version)](https://nodejs.org/)

---

### Step 1: Open the Project in VS Code
1. Launch **Visual Studio Code**.
2. Press `Ctrl + O` (or `Cmd + O` on macOS), navigate to the downloaded and extracted project folder, and click **Open**.
3. Toggle the integrated terminal inside VS Code by pressing **`Ctrl + ~`** (or selecting *Terminal > New Terminal* from the top menu).

---

### Step 2: Install Project Dependencies
In the VS Code terminal window, run the following command to securely download and set up all required NPM packages:
```bash
npm install
```
*(This downloads React, Vite, Tesseract OCR, Express, Lucide Icons, and jsPDF utilities into your project environment).*

---

### Step 3: Configure Environment Settings (Optional)
This template includes support for full-scale AI processing. If you have a Gemini API key and want to power real-time AI roadmap compilation or natural chats, configure it as follows:
1. Locate the `.env.example` file in the root directory.
2. Duplicate or rename `.env.example` to `.env`.
3. Fill in your Gemini key inside the file:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```
   *(If left blank, the system will offer rich mock paths, making local exploration fully functional without active API credentials).*

---

### Step 4: Launch the Development Server
In your terminal, execute the following script:
```bash
npm run dev
```

The terminal will boot the full-stack server and display connection lines similar to:
```text
Server running on http://localhost:3000
```

---

### Step 5: Open in Brave Browser
1. Launch **Brave Browser**.
2. Navigate to the following address:
   ```text
   http://localhost:3000
   ```
3. Complete the login or register pages, run mark sheet scans, query counselor chats, toggle dark mode, or export career roadmaps to PDF smoothly!

---

## 🎨 Key Features Implemented

1. **Progressive Profiling Wizard & Marksheet OCR**
   * Pre-fill board metrics automatically using **Tesseract.js OCR** or choose a custom manual entry form.
   * Avoid information fatigue by progressive onboarding (only asks for detailed criteria like casts/incomes when relevant).

2. **Sequential AI Career Pathway Roadmap**
   * Dynamic visual flowcharts of academic stages.
   * Tailored advisor tips, milestone checklists, and a direct **jsPDF PDF exporter** to compile worksheets instantly.

3. **Smart Eligibility Filters**
   * Logical stream constraints restrict inappropriate views (e.g. Science / Arts stream matching logic).
   * Verified household income caps match relevant state/provincial scholarships.

4. **Real-time AI Counselling Assistant**
   * Sidebar chat bot that answers exam, college, or stream questions based on your profile context.

5. **Integrated Immersive Dark Mode [NEW]**
   * Accessible Sun/Moon switch on the header of all pages (Home, Login, Signup, Profile Wizard, and Dashboard).
   * Persists color scheme selections securely inside `localStorage` for responsive state rehydration on refresh.

6. **Notification Reminder Bells [NEW]**
   * Interactive bell overlays on each Entrance Exam card.
   * Real-time confirmational toast slide-ins on action thresholds.

---

## ⚙️ Technical Architecture Overview

* **Front-end UI**: React (functional hooks, `useState`, `useEffect`) and elegant display cards styled with custom Olive / Cashmere Stone Tailwind variables.
* **Icons & Animation**: Lucide React vectors paired with CSS cubic-bezier transition sweeps.
* **Server Middleware**: Node.js Express server to handle Gemini API and authentication mock routes behind single-origin paths.
* **Storage / Persistence**: `db.json` local store with standard browser `localStorage` bookmark catalogs.
