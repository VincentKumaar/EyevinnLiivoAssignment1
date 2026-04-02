# Post-Mortem Desk

A focused Next.js app that generates startup post-mortem first drafts in a structured editorial format.

## What It Does

- Input: company name or URL
- Generate: structured analysis draft
- Display: article-style layout with clear sections
- Save: every draft is stored automatically
- Reopen/Share: each analysis has a stable URL (`/analysis/<id>`)
- Export: print-optimized page + browser Save as PDF

Required sections in each output:

- Timeline
- What Went Wrong
- What Could Have Saved It
- Lessons for Founders

## Tech Stack

- Next.js (App Router)
- TypeScript
- Local JSON file persistence (`.data/analyses.json`)

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env.local
```

3. Add your API key in `.env.local`:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4.1-mini
```

4. Start dev server:

```bash
npm run dev
```

5. Open:

[http://localhost:3000](http://localhost:3000)

## Production Build

```bash
npm run build
npm start
```

## How Generation Works

- If a URL is provided, the server fetches and extracts page context.
- The app prompts the model for strict JSON output with explicit facts, assumptions, and uncertainties.
- If no API key is configured (or model call fails), the app still returns a deterministic structured draft so the full workflow remains functional.

## Persistence Notes

Saved analyses are written to:

- `.data/analyses.json`

For local usage this works out of the box.
For production, deploy where this file can persist across restarts (for example a VM/container with mounted volume), or replace the store with a database.

## Deploy

### Option A: Any Node host with persistent disk (recommended)

1. Deploy this repository.
2. Set environment variables:
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL` (optional)
3. Ensure `.data/` is on persistent storage.
4. Run:

```bash
npm install
npm run build
npm start
```

### Option B: Vercel

Works for UI/API immediately, but local-file persistence is ephemeral on serverless runtimes.
If you deploy to Vercel, replace `lib/store.ts` with a managed database for durable saved links.

## Core Files

- `app/page.tsx` - input + saved list UI
- `app/api/analyze/route.ts` - generate + save endpoint
- `app/analysis/[id]/page.tsx` - article view
- `app/analysis/[id]/print/page.tsx` - print/PDF view
- `lib/analyzer.ts` - structured generation logic
- `lib/store.ts` - save/load analyses

