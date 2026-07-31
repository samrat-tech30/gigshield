# GigShield
Submission for **Synaptrix** — BMSCE IEEE Computer Society x Protocol, 8-Hour Online Hackathon

## Problem Statement Chosen
**Domain:** GigShield — Gig Economy & Informal Sector Tech

**Problem Statement:** Build an AI-powered companion for gig workers that goes beyond simple earnings tracking — one that acts as a financial coach, a safety net, and a rights advisor all in one. It should help a worker understand not just how much they earned, but whether it was fair, safe, and sustainable, and step in with real support the moment something looks wrong.

## Team
**Team Name:** Catalyst
**Members:** Harshit Kumar — Database, Samrat — Backend, Ishan Raj — Frontend

## Our Solution
GigShield is an AI companion for delivery riders and cab drivers that tells them not just what they earned, but whether it was fair. Workers log jobs manually, by scanning a screenshot with OCR, or by speaking to the app, and every job is automatically checked against a fairness model trained on realistic fare benchmarks. Underpaid jobs are flagged instantly, with an AI-drafted complaint the worker can send to platform support. A weekly dashboard aggregates earnings across multiple gig apps in one place, an AI chatbot answers plain-language questions about rights and fair pay, and an AI-generated weekly summary explains earnings patterns in specific, actionable terms — including a fatigue detector, a savings goal tracker, and an "I feel unsafe" alert trigger for worker safety.

## AI Component
The AI component is not mandatory, but it directly affects your AI Integration & Creativity score. Teams that skip it entirely, or fake/hardcode it instead of genuinely integrating it, will be scored significantly lower on this criterion.

- **What AI is used:**
  1. A custom **multiple linear regression model**, trained at runtime via ordinary least squares on a reference fair-fare dataset (self-built, zero external dependencies)
  2. **GPT API (gpt-4o-mini)** for all natural-language AI features

- **What it does in our app:**
  - The regression model predicts a fair fare for any job based on distance and duration, and flags jobs paid under 85% of that prediction as "possible underpayment"
  - The LLM powers: the rights-advisor chatbot, AI-generated weekly earnings insights, AI-drafted complaint letters for flagged jobs, AI-reasoned route safety scores, natural-language extraction of job details from voice input, and savings-goal pacing projections
  - All LLM calls are grounded in the worker's real logged data — not generic advice, but specific to their actual jobs and numbers

- **Why we chose this approach:** A trained regression model gives an honest, non-hardcoded fairness signal even with a small reference dataset, while an LLM is better suited to explaining *why* something is unfair in plain language and handling open-ended questions a fixed rule set can't. Splitting the two — deterministic math for detection, LLM for explanation — kept the AI genuinely load-bearing rather than decorative, and kept cost/latency low by using Haiku for the frequent, lightweight calls.

## Tech Stack
- **Frontend:** Next.js (React, App Router), Tailwind CSS
- **Backend:** Next.js API routes (Node.js / JavaScript)
- **AI/ML:** Custom OLS linear regression (fairness model), GPT API (gpt-4o-mini) for chatbot/insights/complaint drafts/safety reasoning/voice parsing, Tesseract.js for OCR, browser Web Speech API for voice input
- **Database/Storage:** Supabase (PostgreSQL + Auth, Row Level Security)
- **Other tools/APIs:** Vercel (deployment)

## Features Implemented

**Core Requirements:**
- [x] Job logging — manual entry, screenshot OCR, and voice input
- [x] AI fairness-check model (trained regression, flags possible underpayment)
- [x] AI chatbot — answers "is this fair?", "what are my rights?", "how do I complain?"
- [x] Dashboard — weekly earnings, flagged jobs, hours worked
- [x] Multi-platform earnings aggregator
- [x] AI-generated weekly insight summary

**Bonus Features Attempted:**
- [x] Voice-based interaction (speech-to-text job logging + chat input)
- [x] AI-generated route safety score (time/area-based reasoning)
- [x] Multilingual support (English/Hindi/Kannada via LLM prompt)
- [x] AI-generated complaint draft for flagged jobs
- [x] Fatigue/burnout detector (consecutive-hours + gap analysis, LLM-phrased check-in)
- [x] "I feel unsafe" trigger (drafts location + alert message for a trusted contact)
- [x] Savings goal tracker with AI-generated pacing projection
- [x] Community fairness benchmark (crowdsourced fare comparison)

## How to Run This Project

```bash
# Clone the repo
git clone [https://github.com/samrat-tech30/gigshield]

# Install dependencies
npm install

# Copy the example env file and fill in your own keys
cp .env.example .env.local

# Run the project
npm run dev

# if showing error use this 
Remove-Item -Recurse -Force node_modules, .next
npm install
npm run dev
```

**Database setup (one-time, before first run):** apply the schema in `supabase/schema.sql` to your own Supabase project (via the SQL editor or Supabase MCP), and enable Email/Password auth under Authentication → Providers.

## API Keys / Environment Variables

We do not hardcode API keys or upload them to GitHub. All secrets live in `.env.local`, which is excluded via `.gitignore`. A `.env.example` file listing the required variable names (no real values) is committed so judges know exactly what to add:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4o-mini
```

If judges are testing without their own keys, contact the team for a temporary demo key — do not commit real credentials to the repo under any circumstances.

## Screenshots

### Worker Login
![GigShield worker login](docs/screenshots/login.png)
### Safety
![GigShield safety screen](/Users/samrataayush/Desktop/Screenshot 2026-07-31 at 5.17.52 PM.png)

### Dashboard
![GigShield dashboard](/Users/samrataayush/Desktop/Screenshot 2026-07-31 at 5.16.58 PM.png)
