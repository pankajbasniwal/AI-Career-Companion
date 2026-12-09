# CareerIQ – AI Career Companion

> **Discover your potential. Bridge your skill gaps. Become career-ready.**

CareerIQ is a full-stack AI career guidance platform built for college students, fresh graduates, and early-career job seekers. It combines client-side PDF text extraction (`pdfjs-dist`), deterministic weighted skill-matching across 15 tech/data/design roles, transparent ATS evaluation, personalized 30/60/90-day career roadmaps, interactive mock interviews, a What-If Career Simulator, and server-side Google Gemini AI integration with resilient fallback and Demo Mode.

---

## Architecture Overview

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Recharts, `pdfjs-dist`, `jspdf`
- **Backend**: Node.js + Express (`server.ts`) exposing REST endpoints (`/api/resume/*`, `/api/career/*`, `/api/interview/*`, `/api/job/*`, `/api/chat`)
- **AI Layer**: Server-side `@google/genai` SDK wrapped in a modular `AIProvider` interface (`server/aiProvider.ts`) so additional providers (e.g., Groq) can be added cleanly
- **Persistence**: Modular `localStorage` service (`src/services/storageService.ts`) designed for seamless future migration to Firebase Firestore and Auth

---

## 1. Prerequisites

- **Node.js**: v20.x or v22.x (developed and verified on Node v22.23)
- **npm**: v10+
- **Optional**: A Google Gemini API key (free or paid key from Google AI Studio). Without a key, CareerIQ automatically operates cleanly in **Demo / Deterministic Fallback Mode**.

---

## 2. Install Dependencies (VS Code / Local Setup)

```bash
git clone <your-repository-url>
cd careeriq
npm install
```

---

## 3. Configure Gemini API Keys

Copy `.env.example` to `.env` in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your server-side Gemini API key:

```env
GEMINI_API_KEY="your_actual_gemini_api_key_here"
AI_PROVIDER="gemini"
PORT=3000
APP_URL="http://localhost:3000"
```

> **Security Note**: Never place `GEMINI_API_KEY` inside frontend files or prefix it with `VITE_`. All Gemini requests execute exclusively inside `server.ts` and `server/aiProvider.ts`.

---

## 4. Run Locally in Development (Unified Backend + Frontend)

CareerIQ runs both the Express REST API and Vite frontend together on port `3000`:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 5. Build and Run in Production

```bash
npm run build
NODE_ENV=production npm start
```

---

## 6. How to Use Demo Mode

1. Open the app at `http://localhost:3000`.
2. Click **Load Sample Candidate** on the Landing Page, Onboarding Modal, or Sidebar.
3. This loads **Aarav Sharma** (B.Tech CSE student with Python, JavaScript, HTML, CSS, SQL, 3 projects, and 1 internship) so you can immediately explore all 15 modules—even if no `GEMINI_API_KEY` is configured.
4. When `GEMINI_API_KEY` is absent or quota-limited, the top bar clearly indicates **Demo Mode** or **AI Temporarily Unavailable** and switches cleanly to the deterministic fallback engine (`server/fallbackService.ts`).

---

## 7. Troubleshooting Common Errors

- **Port 3000 already in use**: Set `PORT=3001` in `.env` and restart `npm run dev`.
- **PDF upload returns "Could not extract readable text"**: Scanned image-only PDFs have no embedded text layer; paste your resume text directly into the Resume Analyzer text box instead.
- **TypeScript or build errors**: Run `npm run lint` and `npm run build` to verify types and bundle compilation.
- **AI status shows "Demo Mode" when you added a key**: Verify `.env` is in the root folder, has no extra spaces around `=`, and restart the server (`npm run dev`).
