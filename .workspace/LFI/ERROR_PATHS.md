# Error Paths

```yaml
reference:
  name: ERROR_PATHS
  version: 1.0
  status: active
  created: 2026-10-07
  last_verified: 2026-10-07
```

---

## 1. Error Registry

| Error Code | Type | Severity | Description |
|---|---|---|---|
| `DB-MISSING-ENV-001` | Configuration | Critical | `MONGO_URI` not set → module-load throw, nothing can import `lib/db.ts` |
| `DB-CONNECT-002` | Database | Critical | `mongoose.connect` rejects → generic "Failed to connect to MongoDB" thrown to caller |
| `DB-CONNECT-WAIT-003` | Database | High | Caller waiting on readyState 2 receives promise rejection when `"error"` fires |
| `DB-QUERY-008` | Database | High | Query-time failure after connect (auth/network drop) — unhandled, no boundary (general handling, §4) |
| `ROUTE-NOTFOUND-004` | Routing | Low | Slug not in `pages` → `notFound()` → HTTP 404 (expected control flow) |
| `HOME-EMPTY-005` | Data state | Medium | `pages` collection empty → deliberate "No Pages Found" screen (HTTP 200, degraded UX) |
| `RENDER-UNKNOWN-COMP-006` | Data integrity | Medium | Section `component` not in `COMPONENT_MAP` → per-section fallback box, page continues |
| `RENDER-PROPS-007` | Rendering | High | FeatureGrid `items` prop missing → unguarded `.map` TypeError → render crash (**INFERRED**, not runtime-tested) |

---

## 2. Error Categories

### Configuration Errors

| Error | Trigger | Handling | User Message |
|---|---|---|---|
| `DB-MISSING-ENV-001` | `.env.local` lacks `MONGO_URI` | throw at import (`lib/db.ts:6`) | terminal: `❌ MONGO_URI is not defined in environment`; server/build fails before any page |

### Database Errors

| Error | Trigger | Handling | User Message |
|---|---|---|---|
| `DB-CONNECT-002` | bad URI, MongoDB down, network blocked, 10 s timeout | catch → log → throw (`lib/db.ts:47-50`) | browser: Next.js default error page (no custom `error.tsx`) |
| `DB-CONNECT-WAIT-003` | `"error"` while a 2nd caller waits on readyState 2 | promise reject (`lib/db.ts:24`) | same default error page; **no explicit log on this branch** |
| `DB-QUERY-008` | auth/network failure during `find`/`findOne` | none — propagates | default error page (§4) |

### Routing / Not-Found Errors

| Error | Trigger | Handling | User Message |
|---|---|---|---|
| `ROUTE-NOTFOUND-004` | unknown or deleted slug | `notFound()` (`app/[slug]/page.tsx:45`) | Next.js default 404 (no `app/not-found.tsx`) |
| Metadata variant | slug miss during `generateMetadata` | `return {}` (`app/[slug]/page.tsx:30`) — silent, no 404 here | layout default title (`app/layout.tsx:15-18`) |

### Rendering Errors

| Error | Trigger | Handling | User Message |
|---|---|---|---|
| `RENDER-UNKNOWN-COMP-006` | DB `component` string unregistered | fallback `<div>` (`SectionRenderer.tsx:15-19`) | dashed red box: `Unknown Component: <name>` — rest of page renders |
| `RENDER-PROPS-007` | FeatureGrid section without `items` | none (INFERRED) | default error page |
| `HOME-EMPTY-005` | zero docs in `pages` | explicit empty state (`app/page.tsx:16-24`) | "No Pages Found — Run your seed script or check your MongoDB connection." (HTTP 200) |

### Authentication Errors

**None** — the project has no auth layer (no middleware, sessions, or guards).

### External Service Errors

| Error | Trigger | Handling | User Message |
|---|---|---|---|
| Google Fonts fetch failure | build/layout time (`next/font/google`, `app/layout.tsx:2,5-13`) | framework-managed fallback — **UNVERIFIED** (not tested) | degraded fonts at worst |

### Validation Errors

**None at runtime** — no validation library (no zod/yup) and no API layer. Data-shape
safety relies on TypeScript types only. Note: Mongoose options are written as
`require:` instead of `required:` (`models/Model.ts:14,20`) — **INFERRED** to be inert,
so even DB-side required-validation is likely absent (PRI §22).

---

## 3. Logging & Monitoring (global)

- **Logging:** `console.log`/`console.error` only in `lib/db.ts` —
  `"[MongoDB] Connecting..."` (`:30`), `"[MongoDB] Connected: <host>"` (`:45`),
  `"[MongoDB] Connection error:"` (`:48`). No other file logs anything.
- **Monitoring/alerting:** none (no APM, no metrics, no error tracking).
- **Cleanup:** none — no shutdown/disconnect handler; `global._mongooseConnection` is
  never cleared (`lib/db.ts:43`).
- **Browser-side:** errors surface via Next.js default error page because the repo has
  **no** `app/error.tsx`, `app/not-found.tsx`, or `app/loading.tsx`
  (glob-verified 2026-10-07).

---

## 4. General Handling Characteristic

Every uncaught server error follows the same path, regardless of origin:

```text
throw in page/DB code  →  React Server Component render fails
                       →  no custom error boundary (verified absent)
                       →  Next.js default error page (HTTP 500 in prod; error overlay in dev)
                       →  terminal shows stack (plus [MongoDB] log lines if DB-related)
```

There is no try/catch in any route file — `connectToDatabase()` and the queries are
called bare (`app/page.tsx:7-8`, `app/[slug]/page.tsx:20-21,28-29,41-43`). Recovery is
always operator-driven: fix the environment and retry the request.

---

## 5. Error Handling Flows

### 5.1 `MONGO_URI` missing (module-load throw)

**Trigger:** `process.env.MONGO_URI` undefined/empty when `lib/db.ts` is first imported
**Severity:** Critical
**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.7 (Step 0)
**Diagram Node:** `DB10:Error`, `ERR3:Error` (`DIAGRAMS.md`)

#### Error Path

```text
process start / build → import lib/db.ts → env guard fails → THROW at module load
→ every importer fails → server never serves a page / build aborts
```

#### Detailed Flow

| Step | Action | File:Line | Description |
|---|---|---|---|
| 1 | Read env | `lib/db.ts:5` | `const MONGO_URI = process.env.MONGO_URI!` (non-null assertion) |
| 2 | Guard | `lib/db.ts:6` | `if (!MONGO_URI) throw new Error("❌ MONGO_URI is not defined in environment")` |
| 3 | Propagate | importers | `app/page.tsx:2`, `app/[slug]/page.tsx:5` — module graph fails to load |

#### User-Facing Behavior

- **Message:** none in browser — the process dies during boot/build (terminal error only).
- **Action:** create `.env.local` with `MONGO_URI` (README §Environment Setup), restart.
- **Documentation:** `README.md` ("Environment Setup")

#### Internal Behavior

- **Logging:** the thrown error itself (no `[MongoDB]` prefix on this branch).
- **Monitoring:** none.
- **Cleanup:** n/a — fails before any resource is acquired.

---

### 5.2 MongoDB connection failure (`mongoose.connect` rejects)

**Trigger:** unreachable host, bad credentials, DNS failure, or 10 s server-selection timeout
**Severity:** Critical
**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.7 (Step 5, failure branch)
**Diagram Node:** `DB9:Error`, `ERR5:Error`

#### Error Path

```text
connectToDatabase → mongoose.connect rejects → catch → console.error →
throw new Error("Failed to connect to MongoDB") → page render aborts →
no error.tsx → Next default error page
```

#### Detailed Flow

| Step | Action | File:Line | Description |
|---|---|---|---|
| 1 | Attempt connect | `lib/db.ts:32-41` | options: `maxPoolSize 10`, `serverSelectionTimeoutMS 10000`, `connectTimeoutMS 10000`, `socketTimeoutMS 45000`, `bufferCommands false` |
| 2 | Catch | `lib/db.ts:47` | `catch (err)` |
| 3 | Log | `lib/db.ts:48` | `console.error("[MongoDB] Connection error:", err)` — full driver error in terminal |
| 4 | Throw | `lib/db.ts:49` | generic `new Error("Failed to connect to MongoDB")` (original error **not** chained) |
| 5 | Render failure | `app/page.tsx:7` / `app/[slug]/page.tsx:41` | caller has no try/catch → bubbles (§4) |

#### User-Facing Behavior

- **Message:** Next.js default error page (prod); dev overlay with stack.
- **Action:** verify MongoDB reachable and `MONGO_URI`/`MONGO_DB_NAME` correct, retry request.
- **Documentation:** `README.md` (Prerequisites / Environment Setup)

#### Internal Behavior

- **Logging:** `[MongoDB] Connection error:` + driver detail (`lib/db.ts:48`).
- **Monitoring:** none.
- **Cleanup:** connection object discarded on failure; `global._mongooseConnection` stays
  unset (`lib/db.ts:43` not reached) → next request retries connect (**implicit single-shot
  retry per request** — see §5.8).

---

### 5.3 Rejection while waiting on a connecting connection (readyState 2)

**Trigger:** second request arrives while a first `mongoose.connect` is in flight, then
that connection attempt errors
**Severity:** High
**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.7 (Step 3)
**Diagram Node:** `DB11:Error`, `ERR6:Error`

#### Error Path

```text
readyState === 2 → await Promise → "error" event fires → reject →
throws out of connectToDatabase → page render aborts → default error page
```

#### Detailed Flow

| Step | Action | File:Line | Description |
|---|---|---|---|
| 1 | Detect connecting | `lib/db.ts:21` | `if (mongoose.connection.readyState === 2)` |
| 2 | Register one-shot listeners | `lib/db.ts:22-25` | resolve on `"connected"` (`:23`), reject on `"error"` (`:24`) |
| 3 | Reject propagates | caller frame | rejection surfaces at the original call site (`app/*/page.tsx`) |

#### User-Facing Behavior

- **Message:** default error page (same family as 5.2).
- **Action:** fix DB availability, retry.
- **Documentation:** —

#### Internal Behavior

- **Logging:** **no log on this branch** (the `lib/db.ts:48` catch belongs to the
  `mongoose.connect` try/catch only — a driver-level log may still appear from Mongoose
  itself, UNVERIFIED).
- **Monitoring:** none.
- **Cleanup:** listeners are one-shot (`once`) and auto-remove; if `"connected"` fires
  later, nothing awaits it.

---

### 5.4 Unknown slug → `notFound()` 404

**Trigger:** `Page.findOne({ slug })` returns null — typo'd URL, deleted/never-seeded doc
**Severity:** Low (designed control flow)
**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.8, § 2.5 (regeneration variant), § 2.4 (metadata variant)
**Diagram Node:** `REQ6:Error`, `ERR8:Error`, `ISR7:Error`

#### Error Path

```text
findOne → null → if (!page) notFound() → Next halts render → default 404 UI → HTTP 404
```

#### Detailed Flow

| Step | Action | File:Line | Description |
|---|---|---|---|
| 1 | Query | `app/[slug]/page.tsx:43` | `Page.findOne({ slug }).lean()` |
| 2 | Branch | `app/[slug]/page.tsx:45` | `if (!page) notFound();` |
| 3 | Framework 404 | — | no `app/not-found.tsx` → Next default not-found page, still wrapped by `app/layout.tsx` |
| — | Metadata side-branch | `app/[slug]/page.tsx:30` | `generateMetadata` returns `{}` instead of calling `notFound()` |

#### User-Facing Behavior

- **Message:** Next.js default 404 page.
- **Action:** check spelling / visit `/` for the index of valid slugs / seed the DB.
- **Documentation:** `README.md` (routes section)

#### Internal Behavior

- **Logging:** none (no logger in the route).
- **Monitoring:** none.
- **Cleanup:** n/a. ISR variant: a deleted doc becomes 404 after the next revalidation
  (INFERRED, §2.5).

---

### 5.5 Empty database home state

**Trigger:** `pages` collection has zero documents
**Severity:** Medium (degraded UX, not an exception)
**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.2 (Step 3 Yes-branch)
**Diagram Node:** `HOM4:Output`, `ERR9:Error`

#### Error Path

```text
find({}) → [] → pages.length === 0 → deliberate empty-state JSX → HTTP 200
```

#### Detailed Flow

| Step | Action | File:Line | Description |
|---|---|---|---|
| 1 | Query | `app/page.tsx:8` | `Page.find({}).lean()` |
| 2 | Check | `app/page.tsx:15` | `if (pages.length === 0)` |
| 3 | Render fallback | `app/page.tsx:16-24` | centered "No Pages Found" + guidance text |

#### User-Facing Behavior

- **Message:** "No Pages Found — Run your seed script or check your MongoDB connection."
- **Action:** seed MongoDB (**caveat: the referenced seed script does not exist in the
  repo** — PRI §22) or fix `MONGO_URI`.
- **Documentation:** `README.md` (Getting Started)

#### Internal Behavior

- **Logging:** only the `[MongoDB] Connecting.../Connected` lines (`lib/db.ts:30,45`).
- **Monitoring:** none.
- **Recovery:** insert a doc into `pages`; next request shows the index (no restart needed
  outside ISR concerns).

---

### 5.6 Unknown component fallback

**Trigger:** section's `component` string has no `COMPONENT_MAP` entry (typo, deleted
component, DB written for a newer/older code version)
**Severity:** Medium (page survives, one block degraded)
**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.6 (Step 3 No-branch)
**Diagram Node:** `SEC3:Error`, `ERR11:Error`

#### Error Path

```text
COMPONENT_MAP[section.component] → undefined → fallback <div> → page continues rendering
```

#### Detailed Flow

| Step | Action | File:Line | Description |
|---|---|---|---|
| 1 | Lookup | `components/SectionRenderer.tsx:12` | `COMPONENT_MAP[section.component]` |
| 2 | Guard | `components/SectionRenderer.tsx:14` | `if (!Component)` |
| 3 | Fallback UI | `components/SectionRenderer.tsx:15-19` | dashed red box with the offending name |
| 4 | Continue | `app/[slug]/page.tsx:49-51` | loop proceeds to next section |

#### User-Facing Behavior

- **Message:** `Unknown Component: <name>` (red dashed box inline in the page).
- **Action:** fix the DB `component` value, or register the component in `COMPONENT_MAP`
  (README "Adding New Components").
- **Documentation:** `README.md` § Adding New Components

#### Internal Behavior

- **Logging:** none (silent fallback — easy to miss without reading the page).
- **Monitoring:** none.
- **Cleanup:** n/a — no state mutated.

---

### 5.7 FeatureGrid missing `items` (unguarded prop crash) — INFERRED

**Trigger:** a `FeatureGrid` section exists in DB but `props.items` is absent/null
**Severity:** High (whole page fails — **claim not runtime-verified**)
**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.6 (Step 5 warning)
**Diagram Node:** `ERR13:Error`

#### Error Path

```text
props without items → items.map(...) → TypeError: Cannot read properties of undefined
→ section render throws → no boundary → default error page (HTTP 500 in prod)
```

#### Detailed Flow

| Step | Action | File:Line | Description |
|---|---|---|---|
| 1 | Props spread | `components/SectionRenderer.tsx:22-24` | `section.props || {}` only guards the *object*, not its keys |
| 2 | Unguarded access | `components/dynamic/FeatureGrid.tsx:7` | `items.map(...)` with no default (`columns` defaults, `items` does not) |
| 3 | Propagation | — | no try/catch / error boundary (§4) |

#### User-Facing Behavior

- **Message:** default error page / dev overlay (`TypeError` visible in dev).
- **Action:** add `items: [...]` to the section props in MongoDB.
- **Documentation:** README example document includes `items`.

#### Internal Behavior

- **Logging:** React/Next stack in terminal (no app logger).
- **Monitoring:** none.
- **Prevention (not implemented):** default `items = []` or props validation.
- **Status:** INFERRED from source reading — a live crash was not reproduced.

---

### 5.8 Retry & Timeout Logic

| Error Type | Max Retries | Backoff | Timeout | File:Line |
|---|---|---|---|---|
| Initial connect (`mongoose.connect`) | **0 app-level** (single attempt per request; driver resolves after server-selection timeout) | none | `serverSelectionTimeoutMS 10000`, `connectTimeoutMS 10000` | `lib/db.ts:36,38` |
| Query in-flight socket | driver-level | driver-managed | `socketTimeoutMS 45000` | `lib/db.ts:37` |
| Write operations | driver `retryWrites: true` (driver-default retry) | driver-managed | n/a | `lib/db.ts:39` |
| Wait on readyState 2 | 0 — one-shot `once` listeners | none | none (inherits the in-flight attempt's timeout) | `lib/db.ts:22-25` |
| After a failed request | implicit: the **next HTTP request** re-enters `connectToDatabase()` (fast-path bypassed because readyState ≠ 1 and global cache unset) | n/a | n/a | `lib/db.ts:17-21` |
| Buffering while disconnected | disabled — `bufferCommands: false` → queries fail fast instead of queueing | n/a | n/a | `lib/db.ts:40` |

**Net behaviour:** no exponential backoff, no circuit breaker, no cross-request retry
state. Recovery = another request after the operator fixes the environment.

---

## 6. Reference Maintenance Log

### 2026-10-07
Change: Initial creation — 8-code error registry, 6 categories (auth/external/validation explicitly "none"), general no-boundary handling characteristic, 7 documented scenarios (5.1–5.7) + retry logic (5.8), logging/monitoring inventory.
Classification: ADDED
Verification: PARTIAL — code paths and file:line verified by source reading; `RENDER-PROPS-007` crash and font-fallback behaviour are marked INFERRED/UNVERIFIED (not runtime-reproduced); absence of error/not-found/loading boundaries glob-verified.
