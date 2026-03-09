# Good Days 🐾

**Every day counts. We help you make the most of them.**

An AI-powered companion app for pet owners navigating end-of-life care. Good Days helps you track quality of life, find patterns in the good and difficult days, prepare for vet visits, and preserve your memories.

## Stack

- **React + TypeScript** (Vite)
- **Tailwind CSS** — custom design system with warm, organic aesthetics
- **Supabase** — auth + PostgreSQL database
- **Anthropic Claude API** — compassionate AI guidance after each check-in

## Features

- 🏠 **Dashboard** — Daily status, AI insights, and suggested actions
- ✓ **Daily Check-in** — 8-question flow tracking appetite, pain, joy, mobility, and more
- 📈 **Insights** — Quality of life trend charts, weekly AI summaries
- 🩺 **Vet Prep** — Auto-generated summaries and suggested questions for appointments
- 💛 **Quality of Life** — HHHHHMM scale assessment from check-in data
- 📖 **Memory Book** — Timeline of joy moments and milestones

## Deploy to Vercel

### 1. Push to GitHub and import into Vercel

In [vercel.com/new](https://vercel.com/new), import your GitHub repo. Vercel auto-detects Vite.

### 2. Add environment variables in Vercel

In your project → **Settings → Environment Variables**, add:

| Name | Value | Note |
|------|-------|------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` | **Server-side only** — never exposed to browser |
| `VITE_SUPABASE_URL` | `https://xxx.supabase.co` | Optional — for cloud sync |
| `VITE_SUPABASE_ANON_KEY` | `eyJ...` | Optional — for cloud sync |

### 3. Deploy

Vercel deploys automatically on every push. The build command is `npm run build`, output directory is `dist`.

---

## Local Development

```bash
npm install
cp .env.example .env   # add your ANTHROPIC_API_KEY
npm run dev            # http://localhost:5173
```

For local dev, the Vite dev server proxies `/api/*` to the Vercel functions automatically via `vite.config.ts`.

> **Note:** The app works without Supabase — data is stored in localStorage. AI features require `ANTHROPIC_API_KEY`.

### Supabase setup (optional)

Run `supabase-schema.sql` in your Supabase SQL editor to create tables and RLS policies.

## Design System

The app uses a warm, editorial aesthetic inspired by Kinfolk magazine:

- **Colors:** Warm taupe, terracotta accent, sage green for good days, muted rose for difficult days
- **Typography:** Lora (serif) for headings, DM Sans for UI
- **Philosophy:** Compassionate, never clinical. Warm, not cheerful.

## Claude API Usage

Five AI endpoints power the app:

1. **Daily Insight** — After each check-in, generates a title, body, and suggested actions
2. **Weekly Summary** — 4-6 sentence narrative of the past week
3. **Condition Overview** — What to expect based on diagnosis and time elapsed
4. **Vet Prep** — Summary bullets and suggested questions for appointments
5. **Quality of Life Interpretation** — Per-category and overall HHHHHMM commentary

All prompts use `claude-opus-4-6` with a compassionate system prompt that ensures warm, non-clinical language.
