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

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` with your credentials:
- `VITE_ANTHROPIC_API_KEY` — from [console.anthropic.com](https://console.anthropic.com/)
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` — from your [Supabase project](https://supabase.com/)

> **Note:** The app works without Supabase — data is stored in localStorage. The AI features require an Anthropic API key.

### 3. Set up Supabase (optional)

Run `supabase-schema.sql` in your Supabase SQL editor to create tables and policies.

### 4. Start development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Production Deployment

```bash
npm run build
```

Deploy the `dist/` folder to any static hosting (Vercel, Netlify, etc.).

> ⚠️ **Security note:** For production, proxy Anthropic API calls through a backend server (Supabase Edge Functions, Vercel API routes, etc.) to protect your API key. The `dangerouslyAllowBrowser: true` option in `src/services/claude.ts` is for development/demo use only.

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
