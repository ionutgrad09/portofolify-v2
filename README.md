# 💰 Wealthify v2

A modern, full-stack personal finance dashboard — the evolved version of [portofolify](https://github.com/ionutgrad09/portofolify).

![Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react) ![Stack](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript) ![Stack](https://img.shields.io/badge/MUI-v6-007FFF?logo=mui) ![Stack](https://img.shields.io/badge/Supabase-2-3ECF8E?logo=supabase) ![Stack](https://img.shields.io/badge/Netlify-Functions-00C7B7?logo=netlify)

---

## ✨ What's New vs. Portofolify

| Feature | Before | Now |
|---|---|---|
| Auth | None | Supabase Auth (email + Google OAuth) |
| Data storage | localStorage | Supabase PostgreSQL (per-user, persistent) |
| Charts | Basic Recharts | Enhanced area/bar/pie with custom tooltips |
| Data import | Manual entry | Excel drag-drop + **Netlify scheduled sync** |
| Portfolio breakdown | Basic | Investments, Cash, Real Estate, Other Assets |
| New pages | — | ETF Management, Transactions, Goals, Compound Calculator |
| Design | TailwindCSS | Material UI v6 (dark theme, custom fonts) |
| Mobile | Basic | Fully responsive with collapsible sidebar |

---

## 🗂️ Project Structure

```
wealthify/
├── src/
│   ├── components/
│   │   ├── auth/         # Login/signup page
│   │   ├── charts/       # Recharts components
│   │   ├── layout/       # Sidebar + app shell
│   │   ├── pages/        # Dashboard, Wealth, ETF, Transactions, Goals, Calculator, Import
│   │   └── ui/           # Reusable StatCard etc.
│   ├── context/          # AuthContext (Supabase)
│   ├── hooks/            # useWealthEntries, useEtfHoldings, etc.
│   ├── lib/              # supabase.ts, theme.ts, utils.ts
│   └── types/            # TypeScript types
├── netlify/functions/
│   └── sync-wealth-data.ts  # Scheduled daily sync function
├── supabase/migrations/
│   └── 001_initial_schema.sql
└── netlify.toml
```

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/migrations/001_initial_schema.sql` in the SQL editor
3. Enable **Email** and **Google** providers in Authentication > Providers
4. Copy your project URL and anon key

### 3. Configure environment

```bash
cp .env.example .env.local
# Fill in your Supabase credentials
```

### 4. Run locally

```bash
# Frontend only
npm run dev

# With Netlify Functions (recommended)
npm install -g netlify-cli
netlify dev
```

---

## 🗄️ Supabase Schema

Four tables, all with Row Level Security:

- **`wealth_entries`** — monthly net worth snapshots (total, investments, cash, real estate, liabilities)
- **`etf_holdings`** — ETF/stock portfolio with ticker, shares, avg price
- **`transactions`** — income, expenses, investments, transfers
- **`goals`** — financial goals with progress tracking

---

## ⚡ Netlify Scheduled Sync

The `netlify/functions/sync-wealth-data.ts` function runs **daily at midnight** to automatically pull data from your Excel file into Supabase.

### Two sync modes:

**Mode 1: Auto-sync from URL** (set these env vars in Netlify):
```
EXCEL_SOURCE_URL=https://drive.google.com/uc?export=download&id=YOUR_FILE_ID
SYNC_USER_ID=your-supabase-user-uuid
SUPABASE_SERVICE_KEY=your-service-role-key
```

**Mode 2: Manual trigger via POST**:
```bash
curl -X POST https://your-site.netlify.app/.netlify/functions/sync-wealth-data \
  -H "Content-Type: application/json" \
  -d '{"excelBase64": "<base64>", "userId": "<uid>"}'
```

### Schedule configuration

Add to `netlify.toml`:
```toml
[functions."sync-wealth-data"]
  schedule = "0 0 * * *"  # every day at midnight UTC
```

---

## 📱 Pages

| Route | Page | Description |
|---|---|---|
| `/dashboard` | Overview | Net worth, allocation, P&L charts |
| `/wealth` | Wealth Tracker | Monthly snapshots + history chart |
| `/etfs` | ETF Portfolio | Holdings table + allocation pie |
| `/transactions` | Transactions | Income/expense/investment log |
| `/goals` | Goals | Progress cards with target dates |
| `/calculator` | Compound Interest | Interactive investment calculator |
| `/import` | Import Data | Excel upload with preview |

---

## 🔮 Suggested Future Features

- [ ] Currency conversion (live FX rates via exchangerate-api)
- [ ] Stock price auto-refresh (Alpha Vantage / Yahoo Finance)
- [ ] PDF/Excel export of reports
- [ ] Budget planning page
- [ ] FIRE number calculator (Financial Independence)
- [ ] Dividend tracker
- [ ] Tax estimation helper
- [ ] Multi-currency support
- [ ] Notification system (goal milestones, monthly review reminders)
- [ ] Dark/light theme toggle

---

## 🛠️ Tech Stack

- **React 18** + **TypeScript 5** + **Vite 5**
- **Material UI v6** (dark theme, Syne + DM Sans fonts)
- **Recharts** (area, bar, pie charts)
- **Supabase** (PostgreSQL + Auth + RLS)
- **Netlify Functions** (serverless + scheduled jobs)
- **React Router v6**
- **Zustand** (available for global state if needed)
- **react-dropzone** (file upload)
- **xlsx** (Excel parsing)
- **date-fns** (date utilities)

---

## 📄 License

MIT
