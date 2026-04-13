# 🧭 GPS Check

A mobile-first daily productivity accountability app based on [Codie Sanchez's](https://twitter.com/Coabordie) GPS system.

**86,400 seconds. Same for everybody.**

## What It Does

GPS Check helps you audit how you spend your time, every single day. No backend, no accounts — just honest self-assessment stored in your browser.

### Core Features

- **🌙 Nightly Planning** — Set 1-3 priorities for tomorrow (not a to-do list)
- **☀️ Morning Ritual** — Track your non-negotiable morning checklist
- **⏱️ Time Logging** — Categorize every block as Leverage, Support, or Noise
- **💪 Daily Habits** — Track exercise, walking, stress breaks, nutrition
- **🧭 Weekly GPS Check** — Pie charts, bar charts, day grades, honest reflection
- **🏠 Accountability Dashboard** — Streaks, today's status, weekly ratios

### Time Categories

| Category | Color | Meaning |
|----------|-------|---------|
| ⚡ **Leverage** | 🟢 Green | Compounds — strategy, content, sales, big thinking |
| ⚙️ **Support** | 🟡 Yellow | Maintenance — emails, admin, necessary but not building |
| 🔊 **Noise** | 🔴 Red | Wasted — could have been an email, produced nothing |

## Tech Stack

- **Vite** + **React 19** + **Tailwind CSS v4**
- **Recharts** for GPS visualization
- **date-fns** for date handling
- **localStorage** for persistence (no backend)
- Vercel-ready single-page deploy

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) on your phone or browser.

## Deploy

```bash
npm run build
```

The `dist/` folder is ready for any static host (Vercel, Netlify, Cloudflare Pages).

### Vercel One-Click

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USER/gps-check)

## Data

All data lives in `localStorage`. Use **Settings → Export** to back up your data as JSON, and **Import** to restore.

No data ever leaves your device.

## License

MIT
