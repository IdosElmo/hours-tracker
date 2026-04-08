# Hours Tracker

A simple full-stack TypeScript app for tracking cumulative work hours and calculating earnings.

## Features

- Add work sessions with a start and end time — hours accumulate automatically
- Set an hourly pay rate to see the monetary value of logged hours
- Add direct monetary amounts (bonuses, expenses, flat fees) on top of hours-based pay
- Delete individual sessions or direct amounts
- All data persists across page refreshes via a local JSON file

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express 4, TypeScript 5 |
| Frontend | React 19, Vite 6, TypeScript 5 |
| Persistence | JSON file (`backend/src/data/data.json`) |

## Getting Started

### Prerequisites

- Node.js 18+

### Install dependencies

```bash
npm run install:all
```

### Run in development

Open two terminals:

```bash
# Terminal 1 — backend on http://localhost:3001
npm run dev:backend

# Terminal 2 — frontend on http://localhost:5173
npm run dev:frontend
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for production

```bash
npm run build
```

Compiled backend output goes to `backend/dist/`. Frontend static assets go to `frontend/dist/`.

## Project Structure

```
hours-tracker/
├── package.json          # Root scripts (dev, install, build)
├── backend/
│   ├── src/
│   │   ├── index.ts      # Express bootstrap (port 3001)
│   │   ├── router.ts     # All API routes + computeSummary()
│   │   ├── store.ts      # JSON file read/write
│   │   ├── types.ts      # Shared TypeScript interfaces
│   │   └── data/
│   │       └── data.json # Runtime data (auto-created, gitignored)
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── main.tsx
    │   ├── App.tsx
    │   ├── api.ts         # All fetch calls
    │   ├── types.ts       # TypeScript interfaces (mirrors backend)
    │   ├── index.css      # All styles (single flat file)
    │   ├── hooks/
    │   │   └── useTracker.ts  # Central state hook
    │   └── components/
    │       ├── SessionForm.tsx
    │       ├── SessionList.tsx
    │       ├── PayRateSelector.tsx
    │       ├── DirectAmountForm.tsx
    │       └── Summary.tsx
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts     # Proxies /api → localhost:3001
```

## API Reference

Base URL: `http://localhost:3001/api`

All responses are `{ data: T }` on success or `{ error: string }` with a non-2xx status on failure.

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/state` | Full state + computed summary |
| `POST` | `/api/sessions` | Add a work session `{ startTime, endTime }` |
| `DELETE` | `/api/sessions/:id` | Remove a session |
| `PUT` | `/api/pay-rate` | Set hourly rate `{ payRatePerHour }` |
| `POST` | `/api/direct-amounts` | Add a direct amount `{ label, amount }` |
| `DELETE` | `/api/direct-amounts/:id` | Remove a direct amount |

### GET /api/state — response shape

```json
{
  "data": {
    "sessions": [
      { "id": "uuid", "startTime": "2026-04-08T09:00:00.000Z", "endTime": "2026-04-08T17:00:00.000Z" }
    ],
    "payRatePerHour": 50,
    "directAmounts": [
      { "id": "uuid", "label": "Bonus", "amount": 200 }
    ],
    "computed": {
      "totalHours": 8,
      "sessionsPay": 400,
      "directTotal": 200,
      "grandTotal": 600
    }
  }
}
```

## Data Model

Only raw data is persisted. All computed values (`totalHours`, `sessionsPay`, `directTotal`, `grandTotal`) are derived at request time and never written to disk. Changing the pay rate retroactively recalculates all previously logged sessions.

```
data.json
└── TrackerData
    ├── sessions[]        WorkSession { id, startTime, endTime }
    ├── payRatePerHour    number
    └── directAmounts[]   DirectAmount { id, label, amount }
```
