# Aaditya Prime — Padho Prime. Jeeto Prime.

Free **JEE Main + Advanced & NEET** Test Series, Real NTA CBT Interface, Test IQ Report, Chapter Priority Map (30-Chapter Grid), PYQ Papers, NCERT-to-PYQ Mapping, Planner & Focus Mode, Community, Mind Arena Leaderboard, and Floating **Buddy** Gemini AI Assistant.

## Tech Stack
- **Next.js 16** (App Router, Webpack build)
- **Tailwind CSS v4** (Black + Red + White theme)
- **Google Gemini API** (`/api/buddy` server route)
- **Supabase Ready** (`supabase/schema.sql`)

## Local Development
```bash
pnpm install
pnpm dev
```

## Deploy to Vercel
1. Import `badbaba850-debug/aaditya-prime-web` in [Vercel](https://vercel.com/new).
2. Set Framework Preset: **Next.js** (Build Command: `pnpm build`).
3. Add Environment Variable:
   - `GEMINI_API_KEY` = your Gemini API key from Google AI Studio.
4. Click **Deploy**.
