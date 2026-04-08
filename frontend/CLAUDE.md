# CLAUDE.md — Frontend

React 19 + Vite 6 + TypeScript 5 SPA. Runs on port 5173 in dev. All API calls are proxied to the backend on port 3001.

## File map

```
frontend/
├── index.html
├── vite.config.ts          # Vite proxy: /api → localhost:3001
├── tsconfig.json
├── tsconfig.node.json      # For vite.config.ts compilation only
└── src/
    ├── main.tsx            # React root mount
    ├── App.tsx             # Root component — layout, passes props to all children
    ├── api.ts              # All fetch() calls — the only place that talks to the backend
    ├── types.ts            # TypeScript interfaces (mirrors backend/src/types.ts)
    ├── index.css           # All styles — single flat CSS file, no CSS modules
    ├── hooks/
    │   └── useTracker.ts   # Central state hook — owns all app state
    └── components/
        ├── SessionForm.tsx       # datetime-local inputs → addSession()
        ├── SessionList.tsx       # Table of sessions with delete buttons
        ├── PayRateSelector.tsx   # Number input → updatePayRate() on blur
        ├── DirectAmountForm.tsx  # Label + amount inputs → addDirectAmount()
        └── Summary.tsx           # Totals display + direct amounts list with delete
```

## Dev commands

```bash
npm run dev      # Vite dev server on :5173 (HMR enabled)
npm run build    # tsc + vite build → dist/
npm run preview  # Serve dist/ locally
```

## State management

All state lives in `useTracker` (`src/hooks/useTracker.ts`). This is the **only** place that calls `api.*` functions and the only place that holds React state.

**Pattern: fetch-on-mutation**
Every mutating action follows this sequence:
1. Call the relevant `api.*` function (throws on HTTP error)
2. Call `refresh()` which re-fetches `GET /api/state` and sets state

```ts
const addSession = async (startTime: string, endTime: string) => {
  await api.addSession(startTime, endTime);
  await refresh();   // re-fetches full state from backend
};
```

There are no optimistic updates. The backend is the source of truth. This keeps the hook simple and guarantees UI/backend consistency.

**What `useTracker` exposes:**
```ts
{
  // state
  sessions: WorkSession[]
  payRatePerHour: number
  directAmounts: DirectAmount[]
  computed: ComputedSummary      // { totalHours, sessionsPay, directTotal, grandTotal }
  loading: boolean
  error: string | null

  // actions (all async, throw on error)
  addSession(startTime: string, endTime: string): Promise<void>
  deleteSession(id: string): Promise<void>
  updatePayRate(rate: number): Promise<void>
  addDirectAmount(label: string, amount: number): Promise<void>
  deleteDirectAmount(id: string): Promise<void>
}
```

## API client (`src/api.ts`)

All `fetch()` calls are isolated here. Components and hooks never call `fetch()` directly.

The base URL is `/api` — Vite proxies this to `http://localhost:3001` in dev. In production, point the base URL to your deployed backend or keep the proxy in a reverse-proxy config.

Every call goes through the `request<T>()` helper which:
1. Awaits the fetch
2. Parses JSON
3. Throws an `Error` with the `body.error` message if `res.ok` is false

**Adding a new API call:** add a method to the `api` object following the existing pattern. Do not use `fetch()` anywhere else in the codebase.

## Component responsibilities

All components are **presentational** — they receive data and callbacks as props from `App` (via `useTracker`). They do not import `useTracker` or `api` directly.

| Component | Inputs | Calls |
|---|---|---|
| `SessionForm` | `onAdd(start, end)` | `onAdd` on submit |
| `SessionList` | `sessions[]`, `onDelete(id)` | `onDelete` per row |
| `PayRateSelector` | `payRatePerHour`, `onUpdate(rate)` | `onUpdate` on blur |
| `DirectAmountForm` | `onAdd(label, amount)` | `onAdd` on submit |
| `Summary` | `computed`, `payRatePerHour`, `directAmounts[]`, `onDeleteDirectAmount(id)` | `onDeleteDirectAmount` per item |

**Local state in components** is limited to form field values and per-component loading/error display. It does not represent any domain data.

## Types (`src/types.ts`)

This file mirrors `backend/src/types.ts`. When the backend data model changes, update both files.

```ts
WorkSession      { id, startTime, endTime }          // ISO 8601 strings
DirectAmount     { id, label, amount }
ComputedSummary  { totalHours, sessionsPay, directTotal, grandTotal }
TrackerState     { sessions, payRatePerHour, directAmounts, computed, loading, error }
```

`TrackerState` is frontend-only (adds `loading` and `error`). The backend has no equivalent.

## Styling (`src/index.css`)

Single flat CSS file — no CSS modules, no CSS-in-JS, no utility framework. CSS classes are:

| Class | Used on |
|---|---|
| `.container` | Root layout wrapper |
| `.layout` | Two-column grid (left: forms+list, right: pay rate+summary) |
| `.card` | White rounded box used by every section |
| `.form-row` | Flex row for form fields + submit button |
| `.btn-delete` | `×` button on session rows and direct amount items |
| `.summary-grid` | Flex column inside Summary card |
| `.summary-row` | Label + value row in Summary |
| `.grand-total` | Bold row at the bottom of Summary |
| `.direct-list` / `.direct-item` | Direct amounts breakdown inside Summary |
| `.pay-rate-input` | Wide number input in PayRateSelector |
| `.loading` / `.error` | Full-page states in App |

Add new styles at the end of `index.css`. Do not split into multiple CSS files unless the file grows beyond ~400 lines.

## Vite proxy (`vite.config.ts`)

```ts
server: {
  port: 5173,
  proxy: { '/api': 'http://localhost:3001' }
}
```

This means the frontend never needs to know the backend port. All API calls use `/api/...` as the path. Do not hardcode `http://localhost:3001` anywhere in the frontend source.

## Adding a new feature — checklist

1. Add/update types in `src/types.ts`
2. Add the API call in `src/api.ts`
3. Add the action in `src/hooks/useTracker.ts` (call api, then refresh)
4. Create or update a component in `src/components/`
5. Wire the component into `App.tsx`

## Type-check

```bash
npx tsc --noEmit
```
