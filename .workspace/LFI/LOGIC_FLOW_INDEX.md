# Logic Flow Index

```yaml
reference:
  name: LOGIC_FLOW_INDEX
  version: 1.0
  status: active
  created: 2026-10-07
  last_verified: 2026-10-07
  verification_scope: full
```

> **Scope:** Behavioural map of Dynamic-CMS. All flows traced by reading source on
> 2026-10-07; every step carries a `file:line` reference. Claims about framework-internal
> behaviour (Next.js ISR cache internals, build-time prerender) are marked **INFERRED** —
> they were not runtime-tested. Companion structural map: `../PRI/PROJECT_REFERENCE_INDEX.md`.

---

## 1. System Overview

### What This Project Does

Server-Driven UI starter: **it turns MongoDB documents into web pages at request/build
time.** Each document in the `pages` collection has a `slug` and an ordered `sections[]`
array; each section names a React component (`"Hero"`, `"FeatureGrid"`) plus props. The
server loads the document, walks the sections, and renders the matching Server Components
— so layouts and content can change in the DB **without redeploying code**. The home page
(`/`) is a plain index of all slugs. ISR keeps every page fresh for 10 seconds.

### Primary Entry Points

| Entry Point | Trigger | File:Line |
|---|---|---|
| Home page render | HTTP `GET /` | `app/page.tsx:12` |
| Dynamic page render | HTTP `GET /<slug>` | `app/[slug]/page.tsx:39` |
| Static param enumeration | `next build` | `app/[slug]/page.tsx:19` |
| Metadata generation | page render / build | `app/[slug]/page.tsx:26` |
| ISR revalidation | every 10 s after first render | `app/[slug]/page.tsx:11` |
| DB connection | first import/call in any flow | `lib/db.ts:16` |
| Section dispatch | per section during page render | `components/SectionRenderer.tsx:11` |
| Root layout (wraps all) | every route | `app/layout.tsx:20` |

### Data Flow Summary

```text
HTTP request
   ↓
Next.js App Router (route match: / or /[slug])
   ↓
Server Component page (app/*/page.tsx)
   ↓
connectToDatabase()  ──────────────→  MongoDB (collection `pages`)
   ↓                                     ↑
Page.findOne / Page.find  ───────────────┘   (Mongoose, model PageModel)
   ↓
sections[] loop  →  SectionRenderer  →  COMPONENT_MAP[name]  →  Hero | FeatureGrid
   ↓
HTML response (Server Components — no client JS bundle for these blocks)

Side outputs: generateMetadata → <title>/<meta>; ISR cache refreshed every 10 s.
```

---

## 2. Execution Paths

### 2.1 Dynamic page request flow (`/[slug]`)

**Entry:** `app/[slug]/page.tsx:39` (`DynamicPage`)
**Trigger:** Browser requests any `/<slug>` (dev, prod, or ISR cache hit/miss)

```text
Step 1: Match route /[slug] → DynamicPage invoked (app/[slug]/page.tsx:39)
  ↓
Step 2: await params → extract slug (app/[slug]/page.tsx:40)
  ↓
Step 3: connectToDatabase() (app/[slug]/page.tsx:41 → lib/db.ts:16)
  ├─ fresh/failed → see §2.7 (DB connection flow)
  ↓
Step 4: Page.findOne({ slug }).lean() (app/[slug]/page.tsx:43)
  ↓
Step 5: {Decision} page found? (app/[slug]/page.tsx:45)
  ├─ No  → notFound() → Next.js default 404 (§2.8)
  └─ Yes → continue
  ↓
Step 6: page.sections.map(...) (app/[slug]/page.tsx:49)
  ↓
Step 7: SectionRenderer per section (app/[slug]/page.tsx:50 → components/SectionRenderer.tsx:11)
  ↓ (see §2.6)
Step 8: Output — <main> of rendered sections (app/[slug]/page.tsx:47-53)
```

**Error Path:** Any throw in steps 3–4 (DB down, bad URI) propagates out of the page —
there is **no** `app/error.tsx` boundary (glob-verified 2026-10-07), so Next.js serves its
default error page (§5.2, `ERROR_PATHS.md`).

---

### 2.2 Home page flow (`/`), including empty-DB state

**Entry:** `app/page.tsx:12` (`HomePage`)
**Trigger:** Browser requests `/`

```text
Step 1: HomePage invoked (app/page.tsx:12)
  ↓
Step 2: getAllPages() (app/page.tsx:6)
  Step 2a: connectToDatabase() (app/page.tsx:7 → lib/db.ts:16)
  Step 2b: Page.find({}).lean<ModelSchemaType[]>() (app/page.tsx:8)
  Step 2c: JSON.parse(JSON.stringify(pages)) — deep clone, Dates → strings (app/page.tsx:9)
  ↓
Step 3: {Decision} pages.length === 0? (app/page.tsx:15)
  ├─ Yes → EMPTY-STATE branch: render "No Pages Found" +
  │        "Run your seed script or check your MongoDB connection."
  │        (app/page.tsx:16-24) → END
  └─ No  → continue
  ↓
Step 4: Grid of <Link href={`/${page.slug}`}> cards showing
        meta.title (fallback "Untitled Page"), slug, layout, section count
        (app/page.tsx:32-51)
  ↓
Step 5: Output — index page (app/page.tsx:26-53)
```

**Note:** Home does **not** revalidate — no route segment config is exported
(verified: only `revalidate` occurrence in `app/` is `[slug]/page.tsx:11`). Whether `/`
is prerendered at build or rendered per-request is **INFERRED/UNVERIFIED** (not built);
either way a missing `MONGO_URI` fails it at module load (§5.1).

---

### 2.3 `generateStaticParams` (build-time slug enumeration)

**Entry:** `app/[slug]/page.tsx:19`
**Trigger:** `next build` (also called during dev for type generation — **INFERRED**)

```text
Step 1: generateStaticParams() invoked (app/[slug]/page.tsx:19)
  ↓
Step 2: connectToDatabase() (app/[slug]/page.tsx:20)
  ↓
Step 3: Page.find({}, 'slug').lean() — projection: slug only (app/[slug]/page.tsx:21)
  ↓
Step 4: map → [{ slug: "home" }, { slug: "pricing" }, ...] (app/[slug]/page.tsx:22)
  ↓
Step 5: Output — static params; Next prerenders one page per slug.
        Slugs added to the DB later are covered because
        dynamicParams = true (app/[slug]/page.tsx:12) allows
        on-demand rendering + caching of unknown slugs (INFERRED).
```

**Error Path:** Empty collection → empty array → **no** static pages generated; requests
then render on demand (via `dynamicParams`) and hit `notFound()` if the slug never exists
(§2.8). DB unreachable at build → `connectToDatabase()` throws → build fails (§5.2).

---

### 2.4 `generateMetadata`

**Entry:** `app/[slug]/page.tsx:26`
**Trigger:** Next resolves `<head>` for `/[slug]` (build or request time)

```text
Step 1: generateMetadata({ params }) invoked (app/[slug]/page.tsx:26)
  ↓
Step 2: await params → slug (app/[slug]/page.tsx:27)
  ↓
Step 3: connectToDatabase() (app/[slug]/page.tsx:28)
  ↓
Step 4: Page.findOne({ slug }).lean() (app/[slug]/page.tsx:29)
  ↓
Step 5: {Decision} page found? (app/[slug]/page.tsx:30)
  ├─ No  → return {} — no title/description (app/page returns empty metadata; app/[slug]/page.tsx:30)
  └─ Yes → return { title: meta.title, description: meta.description }
           (app/[slug]/page.tsx:32-35)
```

**Note:** The missing-page case here does **not** call `notFound()` — metadata silently
returns `{}`; the 404 decision belongs to the page component (§2.1 step 5). Result:
unknown slugs can briefly render `<title>` from the root layout (`app/layout.tsx:15-18`)
before the page component triggers 404 — **INFERRED** ordering, not runtime-verified.

---

### 2.5 ISR / revalidate flow (10-second window)

**Entry:** `app/[slug]/page.tsx:11` (`export const revalidate = 10`)
**Trigger:** First render of a slug starts the 10 s freshness window; subsequent requests
within the window are served from the ISR cache (**INFERRED** — Next.js ISR semantics,
not observed at runtime).

```text
Step 1: First request for /<slug> renders live (§2.1) → HTML cached by Next
  ↓
Step 2: Next request arrives (app entry again app/[slug]/page.tsx:39)
  ↓
Step 3: {Decision} cache entry older than 10 s? (config: [slug]/page.tsx:11)
  ├─ No  → serve cached HTML → END (framework-internal, INFERRED)
  └─ Yes → serve stale HTML immediately AND regenerate in background (INFERRED)
           ↓
Step 4: Re-run §2.1 steps 2-8 (connect → findOne → sections → render)
  ↓
Step 5: {Decision} regeneration result
  ├─ doc found      → new HTML replaces cache → END
  └─ doc deleted/404 → notFound() path (§2.8) — cache updated accordingly (INFERRED)
```

**Side effect:** Every regeneration also runs `generateMetadata`'s query (§2.4) → up to
2 DB reads per page per revalidation window (INFERRED). No webhook/ISR invalidation hook
exists — DB edits become visible within ≤10 s automatically.

---

### 2.6 Section render + unknown-component fallback

**Entry:** `components/SectionRenderer.tsx:11`
**Trigger:** Per `section` in `page.sections[]` (called from `app/[slug]/page.tsx:50`)

```text
Step 1: SectionRenderer({ section }) invoked (components/SectionRenderer.tsx:11)
  ↓
Step 2: lookup COMPONENT_MAP[section.component] (SectionRenderer.tsx:12; map at :6-9)
  ↓
Step 3: {Decision} component registered? (SectionRenderer.tsx:14)
  ├─ No  → FALLBACK: dashed red box "Unknown Component: <name>"
  │        (SectionRenderer.tsx:15-19) — page CONTINUES, next sections still render
  └─ Yes → continue
  ↓
Step 4: componentProps = section.props || {} (SectionRenderer.tsx:22)
  ↓
Step 5: <Component {...componentProps} /> (SectionRenderer.tsx:24)
  ├─ "Hero"        → components/dynamic/Hero.tsx:10 (needs title/subtitle; optional align/bgImage)
  └─ "FeatureGrid" → components/dynamic/FeatureGrid.tsx:3
        ⚠ items.map(...) at FeatureGrid.tsx:7 throws TypeError if DB props
          omit `items` (no guard) → UNHANDLED render error (§5.7, INFERRED)
  ↓
Step 6: Output — rendered block (or fallback div)
```

**Current registry:** only `Hero` and `FeatureGrid` (`SectionRenderer.tsx:6-9`). Any other
DB string (`"Banner"`, `"Hero "` with typo, etc.) → fallback box.

---

### 2.7 DB connection flow (`connectToDatabase`) — all branches

**Entry:** `lib/db.ts:16`
**Trigger:** Called by every page/metadata/static-params flow (4 call sites:
`app/page.tsx:7`, `app/[slug]/page.tsx:20,28,41`)

```text
Step 0 (PRE-ENTRY): module load evaluates env guard —
        MONGO_URI = process.env.MONGO_URI! (lib/db.ts:5)
        {Decision} MONGO_URI set? (lib/db.ts:6)
        └─ No → THROW "❌ MONGO_URI is not defined in environment" at IMPORT TIME
                (before any function runs — §5.1)
  ↓
Step 1: connectToDatabase() invoked (lib/db.ts:16)
  ↓
Step 2: {Decision} global._mongooseConnection set AND readyState === 1? (lib/db.ts:17)
  ├─ Yes → Output: return existing mongoose.connection (lib/db.ts:18) — fast path
  └─ No  → continue
  ↓
Step 3: {Decision} readyState === 2 (already connecting)? (lib/db.ts:21)
  ├─ Yes → await Promise: resolve on "connected" (lib/db.ts:23),
  │        reject on "error" (lib/db.ts:24) → on resolve return connection (lib/db.ts:26)
  │        ⚠ one-shot listener: a later error after "connected" is NOT caught here
  └─ No  → continue
  ↓
Step 4: console.log "[MongoDB] Connecting..." (lib/db.ts:30)
  ↓
Step 5: mongoose.connect(MONGO_URI, { dbName, autoIndex:false, maxPoolSize:10,
        serverSelectionTimeoutMS:10000, socketTimeoutMS:45000,
        connectTimeoutMS:10000, retryWrites:true, bufferCommands:false })
        (lib/db.ts:32-41)
  ├─ Success → cache global._mongooseConnection = mongoose (lib/db.ts:43),
  │            log host (lib/db.ts:45), Output: return connection (lib/db.ts:46)
  └─ Reject  → console.error "[MongoDB] Connection error" (lib/db.ts:48),
               THROW new Error("Failed to connect to MongoDB") (lib/db.ts:49) — §5.2
```

**No application-level retry:** a failed `mongoose.connect` rejects immediately after the
10 s server-selection/connect timeouts above — the caller never re-invokes
`connectToDatabase()` within the same request (§5.8 Retry Logic).

---

### 2.8 `notFound()` path (unknown slug)

**Entry:** `app/[slug]/page.tsx:45`
**Trigger:** `Page.findOne({ slug })` returned null (slug not in `pages`)

```text
Step 1: findOne miss (app/[slug]/page.tsx:43 → null)
  ↓
Step 2: if (!page) notFound() (app/[slug]/page.tsx:45)
  ↓
Step 3: Next.js halts rendering → serves 404
        (no custom app/not-found.tsx — glob-verified → Next DEFAULT not-found UI)
  ↓
Step 4: Output — HTTP 404 (layout still wraps default 404: app/layout.tsx:20-34)
```

**Reachable when:** slug typo'd by user; doc deleted after `generateStaticParams`
(enrichment of ISR behaviour **INFERRED**); direct visit before any seed data exists.

---

## 3. State Management

The app has **no client state** (zero `"use client"`, no hooks/stores — grep-verified).
All state is server-side:

| State | Description | Transitions |
|---|---|---|
| `MONGO readyState 0` (disconnected) | fresh process | → `2` on first `connectToDatabase()` (`lib/db.ts:32`) |
| `MONGO readyState 2` (connecting) | `mongoose.connect` in flight | → `1` on `"connected"`; → `0/3` on failure (caller throws, `lib/db.ts:49`) |
| `MONGO readyState 1` (connected) | steady state | fast-path returns (`lib/db.ts:17-19`); → `0` on network drop (driver-internal, **INFERRED**) |
| `global._mongooseConnection` | cross-hot-reload singleton (`lib/db.ts:8-10,43`) | set after successful connect (`lib/db.ts:43`); never cleared (no disconnect call in repo) |
| ISR cache per slug | freshness window 10 s (`[slug]/page.tsx:11`) | fresh → stale after 10 s → background regen (**INFERRED**) |
| `dynamicParams` flag | always `true` (`[slug]/page.tsx:12`) | unknown slug → live render → cached (**INFERRED**) |

Persistence: none in-app (MongoDB is the only durable store). No cookies/sessions/auth.

---

## 4. External Interactions

### API Calls (Outbound)

**None.** No `fetch()` calls in the repo (grep-verified); the only network client is the
MongoDB driver inside Mongoose.

### Webhook Handlers (Inbound)

**None.** No `route.ts` / `middleware.ts` (glob-verified). ISR is the only invalidation
mechanism — there is no `revalidatePath`/`revalidateTag` call anywhere.

### Database Operations

| Operation | Collection | Purpose | File:Line |
|---|---|---|---|
| `Page.find({}).lean()` | `pages` | list all pages for home index | `app/page.tsx:8` |
| `Page.find({}, 'slug').lean()` | `pages` | build-time slug enumeration | `app/[slug]/page.tsx:21` |
| `Page.findOne({ slug }).lean()` | `pages` | metadata lookup | `app/[slug]/page.tsx:29` |
| `Page.findOne({ slug }).lean()` | `pages` | page body lookup | `app/[slug]/page.tsx:43` |
| `mongoose.connect(MONGO_URI, …)` | — | singleton connection, pool 10, `autoIndex:false` | `lib/db.ts:32-41` |

### Authentication / Authorization

**None.** No session, middleware, or route guards — every route is public.

### Third-Party Services

| Service | When | File:Line |
|---|---|---|
| Google Fonts (Geist, Geist_Mono via `next/font/google`) | build/layout | `app/layout.tsx:2,5-13` |

---

## 5. Cross-References

- **Diagrams (Mermaid, stable node IDs):** `DIAGRAMS.md` — prefixes `REQ`, `HOM`, `GEN`,
  `ISR`, `SEC`, `DB`, `ERR`
- **Component interactions:** `COMPONENT_INTERACTIONS.md`
- **Error handling:** `ERROR_PATHS.md` (§5.1–§5.8 referenced above map to its scenarios)
- **Structural map:** `../PRI/PROJECT_REFERENCE_INDEX.md` (§19 shows the same chains as
  structure; §12 = `pages` collection contract)

### Flow ↔ Diagram ↔ Error index

| LFI Section | Diagram node prefix | ERROR_PATHS scenario |
|---|---|---|
| §2.1 Dynamic page request | `REQ1..REQ9` | 5.2, 5.4 |
| §2.2 Home / empty DB | `HOM1..HOM6` | 5.5 |
| §2.3 generateStaticParams | `GEN1..GEN4` | 5.2 |
| §2.4 generateMetadata | `GEN5..GEN8` | 5.4 (metadata variant) |
| §2.5 ISR revalidate | `ISR1..ISR6` | 5.4 |
| §2.6 Section dispatch | `SEC1..SEC5` | 5.6, 5.7 |
| §2.7 DB connection | `DB1..DB11` + state diagram | 5.1, 5.2, 5.3 |
| §2.8 notFound | `REQ5→REQ6`, `ISR6` | 5.4 |

---

## Reference Maintenance Log

### 2026-10-07
Change: Initial LFI creation (master index, 8 execution paths, state table, interaction tables) covering request flow, ISR, generateStaticParams/Metadata, empty-DB home, unknown-component fallback, DB connection failure branches and notFound.
Classification: ADDED
Verification: FULL (source-read for all file:line refs; framework-internal ISR/build behaviour explicitly marked INFERRED — not runtime-tested)
