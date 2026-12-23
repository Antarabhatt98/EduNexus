# EduNexus

**"Learn Beyond Marks. Prove Beyond Degrees."**

EduNexus is an AI-powered education and real-world skill discovery platform built with React, Vite, Tailwind CSS, Recharts, Express, and the Google Gemini API (`@google/genai`).

## Key Capabilities

1. **Landing Page** — Clear value proposition, Student Mode & CEO Mode entry points, Why EduNexus, and 5-step How It Works.
2. **Student Dashboard & Profile** — Instant local student profile creation/editing, progress tracking, skill overview, and LocalStorage persistence.
3. **Practical Real-World Challenges**:
   - *Save the Local Business* (Business Thinking)
   - *Build a Plastic-Free Campus* (Creative Problem Solving)
   - *Understand the Missing Customers* (Analytical Thinking)
4. **AI-Powered Skill Evaluation** — Structured JSON rubric scoring across 5 dimensions (Creativity, Critical Thinking, Problem-Solving, Practical Feasibility, Communication) with Radar Chart, score explanations, 3 strengths, 2 improvements, evidence quotes from the student's actual submission, and preserved original submission text.
5. **Student Skill Identity Profile** — Aggregated "MY SKILL IDENTITY" card, radar chart, and complete challenge history.
6. **Multilingual EduNexus AI Tutor** — *"Understand Anything. In Your Language."* Supports English, বাংলা (Bengali), and हिन्दी (Hindi) via text and Web Speech API voice input/output (with graceful browser fallbacks and cross-language context retention).
7. **CEO / Recruiter Portal** — Searchable talent discovery, skill threshold & education filters, cohort analytics, and full evidence inspection (original submission + AI rationale). Any sample profiles are explicitly labelled `DEMO DATA`.

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional — enable Live Gemini AI (`gemini-4-hydrogen`) by copying `.env.example` to `.env` and adding your server-side key:
   ```env
   GEMINI_API_KEY=your_key_here
   PORT=3001
   ```
   > If no `GEMINI_API_KEY` is provided, EduNexus automatically runs in a clearly labelled **DEMO MODE** with realistic deterministic responses. API keys are never exposed in frontend code.
3. Start both the Express API proxy and Vite dev server:
   ```bash
   npm run dev
   ```
   Or build and serve the production bundle:
   ```bash
   npm run build
   npm start
   ```
