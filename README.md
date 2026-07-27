# AI Growth Coach

A code-review platform that gives structured AI feedback on code submissions, detects recurring mistake patterns over time using a custom rule-based engine, and generates monthly growth reports.

## Live App

- **Frontend (Vercel):** https://ai-growth-coach-neon.vercel.app
- **Backend (Render):** https://ai-growth-coach.onrender.com

## Tech Stack

- **Frontend:** React + TypeScript + Recharts, deployed to Vercel
- **Backend:** FastAPI (Python), permanently hosted on Render
- **Database:** Supabase (Postgres, free tier) with Row Level Security
- **Authentication:** Supabase Auth (email/password)
- **AI Inference:** Groq (llama-3.1-8b-instant) — originally built and tested with self-hosted Ollama + Gemma; migrated to a hosted free-tier model for always-on availability. See the full project report for details on this architecture decision.
- **CI/CD:** GitHub Actions (tests on PR + monthly report CRON) + Vercel/Render auto-deploy

## Features

- AI-powered code review with structured feedback (what's wrong, why it matters, how to fix, concept to study)
- Pattern detection engine that flags recurring mistake categories after 3+ submissions
- Member dashboard with submission history
- Peer review community feed with upvote/downvote and comments
- Monthly growth reports with charts (mistake frequency, submissions over time, improvement score)
- Mentor dashboard showing all members' activity
- Full authentication system with per-user growth tracking

## Project Structure
ai-growth-coach/
├── backend/ # FastAPI app, pattern detection engine, tests
├── frontend/ # React + TypeScript app
├── eda-notebook/ # Phase 1 EDA on Gemma outputs
├── docs/ # Project report
└── .github/workflows/ # CI/CD pipelines


## Project Report

Full methodology, deployment architecture, challenges, and EDA insights are documented in [`docs/AI-Growth-Coach-Project-Report.docx`](docs/AI-Growth-Coach-Project-Report.docx).

## Running Locally

**Backend:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```