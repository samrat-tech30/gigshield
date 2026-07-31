# GigShield

AI companion for fair wages, worker safety, and weekly earnings insight for gig workers.

## Features

- Email/password auth with Supabase.
- Manual job logging for delivery, ride, and other gig platforms.
- Screenshot OCR job capture with Tesseract.js.
- Voice-based job logging and chatbot input using the browser Web Speech API.
- Fairness check using plain JavaScript OLS regression, with no ML dependency.
- Weekly dashboard for earnings, flagged underpayments, total jobs, and hours worked.
- Multi-platform earnings aggregation by platform or app name.
- AI rights advisor for fare fairness, complaints, and worker support questions.
- AI weekly insight summary.
- Multilingual AI responses for English, Hindi, and Kannada.
- AI complaint draft for possible underpayment.
- AI safety score based on time of day, area tag, and platform.
- Fatigue detector using deterministic shift-hour and short-gap checks.
- "I feel unsafe" alert draft with location and SMS deep link.
- Savings goal tracker and AI savings projection.
- Community benchmark from simulated crowdsourced fare data.

## Setup

Install Node.js 20 or newer. If you use `nvm`, run this from the project folder:

```bash
nvm use
```

Clone the project, then create `.env.local` from the committed example file:

```bash
cp .env.example .env.local
```

Fill in the values:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4o-mini
```

Install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Do not commit `.env.local`; it contains real API keys. Your friends should each create their own local copy from `.env.example`.

If `npm run dev` says `next: command not found`, run `npm install` again from the same folder that contains `package.json`. The `node_modules` folder is intentionally not uploaded to GitHub; npm rebuilds it from `package-lock.json`.

If Next says `Couldn't find a pages directory`, you are usually in the wrong folder, missing the `app` folder, or using stale dependencies. From the folder that contains `package.json`, check that `app/page.js` exists, then run:

```bash
rm -rf node_modules .next
npm install
npm run dev
```

On Windows PowerShell, use:

```powershell
Remove-Item -Recurse -Force node_modules, .next
npm install
npm run dev
```

## Demo Flow

1. Sign up or sign in.
2. Open Settings and add preferred language, trusted contact, and savings goal.
3. Log a job manually, by voice, or by uploading a payout screenshot.
4. Show the fairness flag and predicted fair fare.
5. Open Community Benchmark and compare similar simulated fares.
6. Generate a weekly insight on the dashboard.
7. Ask the AI Advisor how to raise a complaint.
8. Draft a complaint from a flagged job.
9. Open Safety and run the unsafe alert and fatigue check.

## Data Notes

The fairness model uses a small hardcoded reference dataset and plain JavaScript matrix math. The community benchmark uses synthetic rows in `community_fares`, simulating crowdsourced reports for hackathon/demo purposes.

The safety score is an AI proxy estimate from time of day, area tag, and platform. It is not based on real-time crime, traffic, or GPS risk data.
