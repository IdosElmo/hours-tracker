# CLAUDE.md — Hours Tracker (root)

This file gives LLM agents a working mental model of the repository so they can make changes confidently without misreading the architecture.

## What this project is

A single-user local tool for tracking cumulative work hours and calculating pay. No authentication, no database, no multi-tenancy. Simplicity is a deliberate design goal — do not over-engineer.

## Repository layout

```
hours-tracker/
├── CLAUDE.md              ← you are here
├── README.md              ← user-facing docs
├── package.json           ← root orchestration scripts only (no source code)
├── .gitignore
├── backend/               ← Node.js/Express API (port 3001)
│   └── CLAUDE.md          ← backend-specific agent guide
└── frontend/              ← React/Vite SPA (port 5173)
    └── CLAUDE.md          ← frontend-specific agent guide
```

There is **no shared source directory** between backend and frontend. The two packages are completely independent — they share no `node_modules`, no tsconfig, and no source imports across the boundary. The only contract between them is the HTTP API.

## How to run

```bash
npm run install:all    # install deps in both packages (run once)
npm run dev:backend    # start Express on :3001
npm run dev:frontend   # start Vite on :5173
npm run build          # compile both for production
```

Both servers must be running for the frontend to work. The frontend proxies all `/api/*` requests to the backend via Vite's dev server proxy (see `frontend/vite.config.ts`).

## Architecture in one paragraph

The **backend** reads and writes a single JSON file (`backend/src/data/data.json`) that holds raw sessions, a pay rate, and direct amounts. It exposes 6 REST endpoints. All computed values (total hours, pay, grand total) are derived fresh on every `GET /api/state` call — nothing computed is ever persisted. The **frontend** is a single-page React app. A single custom hook (`useTracker`) fetches state on mount and re-fetches after every mutation (fetch-on-mutation pattern). All components are presentational and receive data and callbacks as props from `App`.

## Key design decisions

| Decision | Rationale |
|---|---|
| JSON file storage | No database setup needed for a local single-user tool |
| Computed values never stored | Pay rate changes retroactively apply to all sessions; no stale computed fields |
| Synchronous file I/O in backend | Single-user tool — no concurrent writes, no need for async I/O |
| Fetch-on-mutation (no optimistic updates) | Eliminates any possibility of UI/backend state divergence; file I/O is fast enough locally |
| Single `useTracker` hook | All state in one place; components stay simple and testable |
| No UI component library | App is small enough that native HTML elements + a single CSS file are sufficient |
| Vite proxy for `/api` | Frontend never hardcodes backend port; no CORS config needed in the browser |

## What does NOT exist (intentionally)

- No authentication or sessions
- No database (Postgres, SQLite, etc.)
- No ORM
- No test files (add them if needed, but don't add placeholder test stubs)
- No shared `packages/` workspace — backend and frontend are standalone
- No state management library (Redux, Zustand, etc.)
- No UI component library (MUI, Shadcn, etc.)
- No routing (React Router, etc.) — the app is a single view

## Where to look for things

| You want to... | Go to |
|---|---|
| Change the data model | `backend/src/types.ts` then `frontend/src/types.ts` |
| Add or modify an API endpoint | `backend/src/router.ts` |
| Change how data is persisted | `backend/src/store.ts` |
| Add a new UI section or feature | `frontend/src/components/` + wire up in `App.tsx` |
| Add a new API call from the frontend | `frontend/src/api.ts` |
| Add new state or actions | `frontend/src/hooks/useTracker.ts` |
| Change styles | `frontend/src/index.css` |

## Making changes — checklist

When adding a new resource (e.g. a "project" field on sessions):
1. Update `TrackerData` in `backend/src/types.ts`
2. Mirror the type change in `frontend/src/types.ts`
3. Add the route(s) in `backend/src/router.ts`
4. Add the API call(s) in `frontend/src/api.ts`
5. Add the action(s) in `frontend/src/hooks/useTracker.ts`
6. Add or update the component(s) in `frontend/src/components/`
7. Wire up in `App.tsx` if a new component is added

## TypeScript

Both packages use TypeScript 5 in strict mode. Run type checks with:

```bash
cd backend  && npx tsc --noEmit
cd frontend && npx tsc --noEmit
```

There are no test scripts configured. Add tests at the package level if needed.
