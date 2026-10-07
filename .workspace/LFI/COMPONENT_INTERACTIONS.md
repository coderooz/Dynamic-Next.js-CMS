# Component Interactions

```yaml
reference:
  name: COMPONENT_INTERACTIONS
  version: 1.0
  status: active
  created: 2026-10-07
  last_verified: 2026-10-07
```

> All components in this repository are **React Server Components** — grep found zero
> `"use client"` directives (2026-10-07). No hooks, no client state, no event handlers;
> everything exchanges plain serializable props server-side.

---

## Component Registry

| Component | Purpose | File:Line | Diagram Node |
|---|---|---|---|
| `RootLayout` | Root layout: html/body, Geist fonts, globals.css, base metadata | `app/layout.tsx:20` | — (wraps all flows) |
| `HomePage` | `/` index: lists all DB pages, empty-DB fallback | `app/page.tsx:12` | `HOM1:Entry` |
| `DynamicPage` | `/[slug]`: loads doc, dispatches sections, notFound on miss | `app/[slug]/page.tsx:39` | `REQ1:Entry` |
| `SectionRenderer` | component-string → React component dispatcher + fallback | `components/SectionRenderer.tsx:11` | `SEC1:Entry` |
| `Hero` | Hero block (title/subtitle/align/bgImage) | `components/dynamic/Hero.tsx:10` | `SEC4:Process` |
| `FeatureGrid` | Card grid block (items/columns) | `components/dynamic/FeatureGrid.tsx:3` | `SEC5:Process` |
| `connectToDatabase` | MongoDB singleton connection (not a component — infra) | `lib/db.ts:16` | `DB1:Entry` |
| `ensureDbReady` | readyState guard helper — **defined but never called** (grep) | `lib/db.ts:56` | — |
| `PageModel` (Mongoose model) | `pages` collection access | `models/Model.ts:30-31` | — (data layer) |

---

## Interaction Map

### `HomePage`

**Purpose:** Serves `/`; fetches every page doc and renders a Link-card grid, or the
"No Pages Found" empty state when the collection is empty.
**Source:** `app/page.tsx:12`

#### Inputs

| Input | Type | Source | File:Line |
|---|---|---|---|
| (none — route takes no props/params) | — | Next.js router | `app/page.tsx:12` |

#### Outputs

| Output | Type | Destination | File:Line |
|---|---|---|---|
| Empty-state screen | JSX | HTTP `/` response | `app/page.tsx:16-24` |
| Grid of `<Link href="/{slug}">` cards | JSX | HTTP `/` response → navigates to `/[slug]` | `app/page.tsx:33-50` |

#### Dependencies (What It Calls)

| Dependency | Purpose | File:Line | Diagram |
|---|---|---|---|
| `connectToDatabase` | open/verify Mongo connection | `app/page.tsx:7` | `DB1:Entry` |
| `PageModel.find({})` | fetch all docs | `app/page.tsx:8` | — (data layer) |
| `next/link` `Link` | client navigation to `/[slug]` | `app/page.tsx:1,34` | — |

#### Dependents (What Calls It)

| Caller | Purpose | File:Line | Diagram |
|---|---|---|---|
| Next.js App Router | route `/` | `app/page.tsx` (route file) | `HOM1:Entry` |

#### Error Behavior

| Error Type | Handling | Recovery | File:Line |
|---|---|---|---|
| DB/query throws | none — propagates, no `error.tsx` exists → Next default error page | user retries / fix DB | `app/page.tsx:7-8` (ERROR_PATHS 5.2) |
| Zero results | deliberate empty-state UI (not an exception) | seed DB | `app/page.tsx:15-24` (ERROR_PATHS 5.5) |

---

### `DynamicPage`

**Purpose:** Serves `/[slug]`; loads the slug's document and renders its ordered
sections; triggers 404 when the slug does not exist.
**Source:** `app/[slug]/page.tsx:39`

#### Inputs

| Input | Type | Source | File:Line |
|---|---|---|---|
| `params.slug` | `Promise<{slug: string}>` | Next.js router (awaited) | `app/[slug]/page.tsx:40` |

#### Outputs

| Output | Type | Destination | File:Line |
|---|---|---|---|
| `<main>` with mapped `SectionRenderer`s | JSX | HTTP `/{slug}` response | `app/[slug]/page.tsx:47-53` |
| `notFound()` → 404 | control flow | Next default not-found UI | `app/[slug]/page.tsx:45` |

#### Dependencies (What It Calls)

| Dependency | Purpose | File:Line | Diagram |
|---|---|---|---|
| `connectToDatabase` | Mongo connection | `app/[slug]/page.tsx:41` | `DB1:Entry` |
| `PageModel.findOne({slug})` | fetch the doc | `app/[slug]/page.tsx:43` | REQ flow |
| `SectionRenderer` | render each section | `app/[slug]/page.tsx:50` | `SEC1:Entry` |
| `notFound` (next/navigation) | 404 control flow | `app/[slug]/page.tsx:4,45` | `REQ6:Error` |

#### Dependents (What Calls It)

| Caller | Purpose | File:Line | Diagram |
|---|---|---|---|
| Next.js App Router | route `/[slug]` (+ `generateStaticParams`/`generateMetadata` in same file) | `app/[slug]/page.tsx` | `REQ1:Entry`, `GEN1:Entry` |

#### Error Behavior

| Error Type | Handling | Recovery | File:Line |
|---|---|---|---|
| DB failure | unhandled → Next default error page (no `error.tsx`) | fix DB, retry | `app/[slug]/page.tsx:41-43` (ERROR_PATHS 5.2) |
| Slug miss | `notFound()` → 404 | correct URL / seed doc | `app/[slug]/page.tsx:45` (ERROR_PATHS 5.4) |
| Unknown `component` string | per-section fallback (page still renders) | fix DB value or register component | `SectionRenderer.tsx:14-20` (ERROR_PATHS 5.6) |
| Missing `items` on FeatureGrid | unguarded `items.map` → render TypeError (**INFERRED**) | fix DB props | `FeatureGrid.tsx:7` (ERROR_PATHS 5.7) |

---

### `SectionRenderer`

**Purpose:** The SDUI dispatcher — looks the section's `component` name up in
`COMPONENT_MAP` and either renders the registered block (spreading DB `props`) or shows
the dashed "Unknown Component" fallback so one bad section cannot blank the page.
**Source:** `components/SectionRenderer.tsx:11`

#### Inputs

| Input | Type | Source | File:Line |
|---|---|---|---|
| `section.component` | `string` | DB document section | `types/Models.ts:11` |
| `section.props` | `unknown` (DB Mixed) | DB document section | `types/Models.ts:12`, default `{}` at `SectionRenderer.tsx:22` |

#### Outputs

| Output | Type | Destination | File:Line |
|---|---|---|---|
| `<Hero {...props} />` or `<FeatureGrid {...props} />` | element | parent `DynamicPage` | `SectionRenderer.tsx:24` |
| Unknown-component fallback `<div>` | element | parent `DynamicPage` | `SectionRenderer.tsx:15-19` |

#### Dependencies (What It Calls)

| Dependency | Purpose | File:Line | Diagram |
|---|---|---|---|
| `COMPONENT_MAP["Hero"]` | registered block | `SectionRenderer.tsx:7` | `SEC4:Process` |
| `COMPONENT_MAP["FeatureGrid"]` | registered block | `SectionRenderer.tsx:8` | `SEC5:Process` |

#### Dependents (What Calls It)

| Caller | Purpose | File:Line | Diagram |
|---|---|---|---|
| `DynamicPage` | per-section render | `app/[slug]/page.tsx:50` | `REQ8:Process` |

#### Error Behavior

| Error Type | Handling | Recovery | File:Line |
|---|---|---|---|
| `COMPONENT_MAP` miss | intentional fallback UI, page continues | register block / fix DB | `SectionRenderer.tsx:14-20` (ERROR_PATHS 5.6) |
| Thrown inside a block | none (no boundary) → bubbles to Next default error page | fix block | (ERROR_PATHS 5.7) |

---

### `Hero`

**Purpose:** Renders the hero section — big title, subtitle, optional full-bleed
background image, left/center alignment.
**Source:** `components/dynamic/Hero.tsx:10`

#### Inputs

| Input | Type | Source | File:Line |
|---|---|---|---|
| `title` | `string` | DB `section.props.title` | `Hero.tsx:4,24` |
| `subtitle` | `string` | DB `section.props.subtitle` | `Hero.tsx:5,25` |
| `align` | `"center" \| "left" \| "right"` (default `center`) | DB props | `Hero.tsx:6,10,14` |
| `bgImage` | `string` (URL; falsy → no bg layer) | DB props | `Hero.tsx:7,17-22` |

#### Outputs

| Output | Type | Destination | File:Line |
|---|---|---|---|
| `<section>` hero markup (Tailwind + `clsx`) | element | `SectionRenderer` → page | `Hero.tsx:11-28` |

#### Dependencies (What It Calls)

| Dependency | Purpose | File:Line | Diagram |
|---|---|---|---|
| `clsx` | conditional class join | `Hero.tsx:1,12` | — |

#### Dependents (What Calls It)

| Caller | Purpose | File:Line | Diagram |
|---|---|---|---|
| `SectionRenderer` via `COMPONENT_MAP` | render `"Hero"` sections | `SectionRenderer.tsx:7` | `SEC4:Process` |

#### Error Behavior

| Error Type | Handling | Recovery | File:Line |
|---|---|---|---|
| Missing `title`/`subtitle` | renders empty `<h1>/<p>` (no guard, no throw — strings only) | fix DB props | `Hero.tsx:24-25` |
| `bgImage` falsy | background layer omitted (intentional) | n/a | `Hero.tsx:17` |

---

### `FeatureGrid`

**Purpose:** Renders a grid of `{title, description}` cards from DB props, nominally
responsive via a `columns` count.
**Source:** `components/dynamic/FeatureGrid.tsx:3`

#### Inputs

| Input | Type | Source | File:Line |
|---|---|---|---|
| `items` | `MetaProps[]` | DB `section.props.items` | `FeatureGrid.tsx:3,7` |
| `columns` | `number` (default 3) | DB `section.props.columns` | `FeatureGrid.tsx:3,6` |

#### Outputs

| Output | Type | Destination | File:Line |
|---|---|---|---|
| `<section>` responsive grid of cards | element | `SectionRenderer` → page | `FeatureGrid.tsx:4-15` |

#### Dependencies (What It Calls)

| Dependency | Purpose | File:Line | Diagram |
|---|---|---|---|
| (none — pure markup) | — | — | — |

#### Dependents (What Calls It)

| Caller | Purpose | File:Line | Diagram |
|---|---|---|---|
| `SectionRenderer` via `COMPONENT_MAP` | render `"FeatureGrid"` sections | `SectionRenderer.tsx:8` | `SEC5:Process` |

#### Error Behavior

| Error Type | Handling | Recovery | File:Line |
|---|---|---|---|
| `items` undefined | **unguarded** `items.map` → TypeError → Next default error page (**INFERRED**, not runtime-tested) | add `items` to DB props | `FeatureGrid.tsx:7` (ERROR_PATHS 5.7) |
| Dynamic class `md:grid-cols-${columns}` | Tailwind v4 scanner can't see interpolated class (**INFERRED**) → md+ columns likely not generated | use safelist/static classes | `FeatureGrid.tsx:6` (PRI §22) |

---

### `connectToDatabase` (infrastructure, called by all data flows)

**Purpose:** Guarantees one Mongoose connection per process; short-circuits when already
connected; queues concurrent callers while connecting; throws typed failures.
**Source:** `lib/db.ts:16`

#### Inputs

| Input | Type | Source | File:Line |
|---|---|---|---|
| `MONGO_URI` | env var (required) | `.env.local` (gitignored) | `lib/db.ts:5-6` |
| `MONGO_DB_NAME` | env var (optional) | `.env.local` | `lib/db.ts:33` |

#### Outputs

| Output | Type | Destination | File:Line |
|---|---|---|---|
| `mongoose.connection` | connection object | returned to callers (mostly unused return value) | `lib/db.ts:18,26,46` |
| `global._mongooseConnection` | process-global cache | next callers / dev hot reload | `lib/db.ts:43` |

#### Dependencies (What It Calls)

| Dependency | Purpose | File:Line | Diagram |
|---|---|---|---|
| `mongoose.connect` | driver connect with pool/timeouts | `lib/db.ts:32-41` | `DB6:Process` |

#### Dependents (What Calls It)

| Caller | Purpose | File:Line | Diagram |
|---|---|---|---|
| `HomePage.getAllPages` | home query precondition | `app/page.tsx:7` | `HOM2:Process` |
| `generateStaticParams` | build slug list | `app/[slug]/page.tsx:20` | `GEN2:Process` |
| `generateMetadata` | metadata query precondition | `app/[slug]/page.tsx:28` | `GEN5:Process` |
| `DynamicPage` | page query precondition | `app/[slug]/page.tsx:41` | `REQ3:Process` |
| `ensureDbReady` (internal, unused elsewhere) | readyState guard | `lib/db.ts:58` | — |

#### Error Behavior

| Error Type | Handling | Recovery | File:Line |
|---|---|---|---|
| `MONGO_URI` missing | **throws at module load** — every import fails | set env, restart | `lib/db.ts:6` (ERROR_PATHS 5.1) |
| `mongoose.connect` rejects | log + `throw new Error("Failed to connect to MongoDB")` | fix URI/network; caller must retry via new request | `lib/db.ts:47-50` (ERROR_PATHS 5.2) |
| `"error"` during readyState-2 wait | promise rejects → propagates to caller | as above | `lib/db.ts:24` (ERROR_PATHS 5.3) |

---

### `PageModel` (Mongoose model — data-layer participant)

**Purpose:** Typed access to the `pages` collection; registers schema once
(re-registration safe on dev hot reload).
**Source:** `models/Model.ts:30-31`

#### Inputs / Outputs

| Input | Type | Source | File:Line |
|---|---|---|---|
| Queries from pages | `find` / `findOne` | `app/page.tsx:8`, `app/[slug]/page.tsx:21,29,43` | — |

| Output | Type | Destination | File:Line |
|---|---|---|---|
| lean docs → `ModelSchemaType[]` | plain objects | page components (JSON-cloned on home) | `app/page.tsx:8-9` |

#### Error Behavior

| Error Type | Handling | Recovery | File:Line |
|---|---|---|---|
| Not connected (buffering disabled `bufferCommands:false`) | query rejects fast instead of buffering | ensure `connectToDatabase()` ran | `lib/db.ts:40` |
| Duplicate slug insert | unique index **not auto-built** (`autoIndex:false`) → duplicates possible unless index created manually | create index manually | `lib/db.ts:34`, `models/Model.ts:20` |

---

## Data Flow Diagram

```text
                        [MongoDB `pages` collection]
                                   ▲
                                   │ find / findOne
     [Next.js Router] ──route──> [Page Component] ──connect──> [connectToDatabase]
        │                     │        │                            │
        │  GET /              │        │ sections[]                 └─ MONGO_URI env
        │                     ▼        ▼
        │              [HomePage]   [DynamicPage] ──per section──> [SectionRenderer]
        │                  │              │                              │
        │                  │              │                    COMPONENT_MAP lookup
        │                  │              │                     ├─ "Hero" ──> [Hero]
        │                  │              │                     ├─ "FeatureGrid" ──> [FeatureGrid]
        │                  ▼              ▼                     └─ miss ──> [Unknown Component box]
        │            [Link cards /    [Section HTML]
        │             Empty state]
        └─────────────── HTTP response (Server-Rendered HTML) ────────────┘
```

Dependency direction is strictly one-way: **routes → (lib | models | components) → types**.
`components/*` never import routes or `lib/db`; `models/*` never import components.

---

## Reference Maintenance Log

### 2026-10-07
Change: Initial creation — registry (9 entries) + interaction maps for HomePage, DynamicPage, SectionRenderer, Hero, FeatureGrid, connectToDatabase, PageModel with inputs/outputs/dependencies/dependents/error tables and data-flow diagram.
Classification: ADDED
Verification: FULL — every table cell sourced from reading the file (grep used for "callers/non-callers" claims); FeatureGrid `items` crash and Tailwind interpolation marked INFERRED.
