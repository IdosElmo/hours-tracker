# CLAUDE.md — Backend

Express 4 + TypeScript API for the hours tracker. Runs on port 3001. Persists data to a JSON file.

## File map

```
backend/
├── src/
│   ├── index.ts      # Express app bootstrap — CORS, JSON middleware, mounts router
│   ├── router.ts     # All 6 routes + computeSummary() — business logic lives here
│   ├── store.ts      # readData() / writeData() — JSON file I/O, no business logic
│   ├── types.ts      # TypeScript interfaces — source of truth for the data model
│   └── data/
│       └── data.json # Runtime persistence file (auto-created, gitignored)
├── package.json
└── tsconfig.json
```

## Dev commands

```bash
npm run dev    # ts-node-dev with --respawn --transpile-only (hot reload)
npm run build  # tsc → dist/
npm start      # node dist/index.js (production)
```

## Data model (`src/types.ts`)

```ts
interface WorkSession {
  id: string;        // crypto.randomUUID()
  startTime: string; // ISO 8601 UTC
  endTime: string;   // ISO 8601 UTC
}

interface DirectAmount {
  id: string;
  label: string;     // optional free-text, trimmed, may be empty string
  amount: number;    // must be > 0
}

interface TrackerData {          // shape stored in data.json
  sessions: WorkSession[];
  payRatePerHour: number;        // >= 0, default 0
  directAmounts: DirectAmount[];
}

interface ComputedSummary {      // derived at request time, never stored
  totalHours: number;
  sessionsPay: number;           // totalHours * payRatePerHour
  directTotal: number;           // sum of directAmounts[].amount
  grandTotal: number;            // sessionsPay + directTotal
}
```

**Rule:** Never add computed fields to `TrackerData`. Computed values belong in `ComputedSummary`, derived in `computeSummary()` inside `router.ts`.

## API endpoints (`src/router.ts`)

All responses: `{ data: T }` on success, `{ error: string }` with matching HTTP status on failure.

### GET /api/state
Returns the full `TrackerData` merged with `ComputedSummary`.
```json
{
  "data": {
    "sessions": [...],
    "payRatePerHour": 50,
    "directAmounts": [...],
    "computed": { "totalHours": 8, "sessionsPay": 400, "directTotal": 200, "grandTotal": 600 }
  }
}
```

### POST /api/sessions
Body: `{ startTime: string, endTime: string }` (any format parseable by `new Date()`)
- 400 if either field missing or invalid date
- 400 if `endTime <= startTime`
- Stores as ISO 8601 UTC strings
- Returns `{ data: WorkSession }`

### DELETE /api/sessions/:id
- 404 if session not found
- Returns `{ data: { id } }`

### PUT /api/pay-rate
Body: `{ payRatePerHour: number }`
- 400 if not a non-negative number
- Returns `{ data: { payRatePerHour } }`

### POST /api/direct-amounts
Body: `{ label?: string, amount: number }`
- 400 if `amount` is not a positive number
- `label` defaults to empty string if absent or not a string
- Returns `{ data: DirectAmount }`

### DELETE /api/direct-amounts/:id
- 404 if not found
- Returns `{ data: { id } }`

## Storage layer (`src/store.ts`)

Two functions only:

```ts
readData(): TrackerData   // reads data.json; returns DEFAULT_DATA if file missing or corrupt
writeData(data: TrackerData): void  // writes whole file atomically (JSON.stringify + writeFileSync)
                                    // creates data/ dir if it doesn't exist yet
```

**Intentional choices:**
- Synchronous I/O — single-user local tool, no concurrent access
- Whole-file replace on every write — simple, no partial-write corruption
- No caching — always reads from disk; keeps the in-process state trivially simple

**Do not** add any business logic to `store.ts`. It is a pure I/O adapter.

## `computeSummary()` function

Located in `router.ts` (not exported). Pure function: `(data: TrackerData) => ComputedSummary`.

```ts
function computeSummary(data: TrackerData): ComputedSummary {
  const totalHours = data.sessions.reduce((acc, s) => {
    const ms = new Date(s.endTime).getTime() - new Date(s.startTime).getTime();
    return acc + ms / 3_600_000;
  }, 0);
  const sessionsPay = totalHours * data.payRatePerHour;
  const directTotal = data.directAmounts.reduce((acc, d) => acc + d.amount, 0);
  return { totalHours, sessionsPay, directTotal, grandTotal: sessionsPay + directTotal };
}
```

All monetary formatting is the frontend's job. The backend returns raw numbers.

## Express setup (`src/index.ts`)

```ts
app.use(cors({ origin: 'http://localhost:5173' }));  // dev only
app.use(express.json());
app.use('/api', router);
// port 3001
```

CORS is configured for the Vite dev server origin. In production (if frontend is served separately), update the `origin` value.

## Adding a new endpoint

1. Add the type to `src/types.ts` if the data model changes
2. Add the route to `src/router.ts` following the existing pattern:
   - Validate inputs, return 400 with `{ error }` on failure
   - `readData()` → mutate → `writeData(data)` → `res.json({ data: result })`
3. No need to touch `store.ts` or `index.ts` for new endpoints

## Validation rules summary

| Field | Rule |
|---|---|
| `startTime` / `endTime` | Required, must parse as a valid date, `endTime > startTime` |
| `payRatePerHour` | Must be a `number`, not NaN, >= 0 |
| `amount` (direct) | Must be a `number`, not NaN, > 0 |
| `label` (direct) | Optional string; trimmed; defaults to `''` |
| IDs | Generated server-side with `crypto.randomUUID()` — never accepted from client |

## Type-check

```bash
npx tsc --noEmit
```
