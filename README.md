# FundLens — Mutual Fund Intelligence Dashboard

A full-stack web application for tracking Indian mutual fund investments — factsheet diffs, sector weight changes, fund manager alerts, AI-powered analysis, and live news.

Built with **Next.js 14 · TypeScript · Tailwind CSS · Claude AI (Anthropic)**.

---

## Features

| Tab | What it does |
|-----|-------------|
| **Portfolio** | Add/remove funds, track invested value, live KPIs |
| **Factsheet diff** | Month-over-month holdings comparison (new entries, exits, weight changes) |
| **Sectors** | Dual-bar sector weight comparison (prev vs current month) |
| **Performance** | Returns vs category average and index across 1M/3M/6M/1Y/3Y/5Y |
| **Alerts** | Manager changes, category changes, objective changes, new factsheets |
| **News** | Fund-specific news fetched live via Claude's web search |
| **Fund info** | Manager profiles, investment objective, full change history |
| **AI analysis** | Streaming Claude analysis — factsheet reads, portfolio Q&A |
| **Upgrades** | Roadmap of features to build next |

---

## Deploy to Vercel in 5 minutes

### 1. Clone and push to GitHub

```bash
git clone <this-repo>
cd fundlens
git remote set-url origin https://github.com/YOUR_USERNAME/fundlens.git
git push -u origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import your GitHub repo
3. Framework: **Next.js** (auto-detected)
4. Add environment variable:
   ```
   ANTHROPIC_API_KEY = sk-ant-...
   ```
   Get yours at [console.anthropic.com](https://console.anthropic.com)

5. Click **Deploy** — done in ~60 seconds.

---

## Run locally

```bash
# Install dependencies
npm install

# Create env file
cp .env.example .env.local
# Add your ANTHROPIC_API_KEY to .env.local

# Start dev server
npm run dev
# → http://localhost:3000
```

---

## Project structure

```
fundlens/
├── src/
│   ├── pages/
│   │   ├── index.tsx          # Main app page
│   │   ├── _app.tsx           # Next.js wrapper
│   │   ├── _document.tsx      # HTML + fonts
│   │   └── api/
│   │       ├── analyze.ts     # Claude streaming analysis endpoint
│   │       ├── portfolio.ts   # Portfolio CRUD (GET/PUT/PATCH)
│   │       └── news.ts        # Live news via Claude web search
│   ├── components/
│   │   ├── Header.tsx         # App header
│   │   ├── Nav.tsx            # Sliding tab nav (Emil Kowalski pattern)
│   │   ├── AIPanel.tsx        # Streaming AI chat component
│   │   ├── ui/
│   │   │   └── primitives.tsx # Button, Chip, KPI, Panel, etc.
│   │   └── tabs/
│   │       ├── Portfolio.tsx  # Portfolio tab + Add fund modal
│   │       ├── FactsheetDiff.tsx
│   │       └── AllTabs.tsx    # Sectors, Performance, Alerts, News, FundInfo, AI, Upgrades
│   ├── lib/
│   │   ├── data.ts            # Seed data (3 default funds)
│   │   ├── utils.ts           # fmtINR, streamAnalysis, API helpers
│   │   └── usePortfolio.ts    # Central state hook
│   ├── types/
│   │   └── index.ts           # All TypeScript types
│   └── styles/
│       └── globals.css        # Design tokens + animation rules
├── public/
│   └── favicon.svg
├── vercel.json
├── next.config.js
├── tailwind.config.js
└── .env.example
```

---

## Upgrading to persistent storage

The portfolio API (`/api/portfolio.ts`) currently uses **in-memory store** — data resets on server restart. To make it truly persistent:

### Option A — Vercel KV (Redis, easiest)
```bash
npm install @vercel/kv
```
Then in `api/portfolio.ts` replace `store.get/set` with:
```ts
import { kv } from '@vercel/kv'
const data = await kv.get<Portfolio>(sessionId)
await kv.set(sessionId, portfolio)
```
Enable Vercel KV in your project dashboard → Storage.

### Option B — Supabase (Postgres)
```bash
npm install @supabase/supabase-js
```
Create a `portfolios` table and use the Supabase client in the API route.

### Option C — PlanetScale (MySQL)
```bash
npm install @planetscale/database
```

---

## Adding real factsheet data

Currently holdings and sector weights are seeded from `src/lib/data.ts`. To pull live data:

1. **Value Research Online** — scrape or use their unofficial API
2. **AMFI website** — `https://www.amfiindia.com/spages/NAVAll.txt` for live NAV
3. **Morningstar India API** — for holdings data
4. Add a `/api/factsheet` route that fetches and parses the data

---

## Design principles

- **Emil Kowalski motion rules**: only `transform` + `opacity` animated, never layout props. Tab underline moves via `transform: translateX`. All press states use `scale(0.97)`.
- **Impeccable discipline**: no nested cards, no gradient glows, semantic color only (blue = interactive, amber = warning, red = critical).
- **Dense data layout**: VISUAL_DENSITY 8 — information-first, no SaaS card sprawl.

---

## Tech stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (Pages Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + custom CSS tokens |
| AI | Anthropic Claude (streaming via `@anthropic-ai/sdk`) |
| State | React hooks + API |
| Storage | In-memory (upgradeable to Vercel KV / Supabase) |
| Deploy | Vercel |

---

## License

MIT — build freely, ship fast.
