# Diagrams

```yaml
reference:
  name: DIAGRAMS
  version: 1.0
  status: active
  created: 2026-10-07
  last_verified: 2026-10-07
```

---

## Node ID Convention

All diagrams use stable node IDs traceable to LFI entries and source code:

```text
[Component][SequentialNumber]:[Type][Name]

Types:
  Entry    — Starting point (rounded rectangle)
  Process  — Processing step (rectangle)
  Decision — Branching point (diamond)
  Output   — Result/return (stadium shape)
  Error    — Error handling (double circle)
  External — External service (hexagon)
```

**Component prefixes used in this project:**

| Prefix | Meaning | LFI section |
|---|---|---|
| `REQ` | Dynamic page request flow (`/[slug]`) | `LOGIC_FLOW_INDEX.md` §2.1 |
| `HOM` | Home page flow (`/`), incl. empty-DB state | §2.2 |
| `GEN` | `generateStaticParams` + `generateMetadata` (build) | §2.3, §2.4 |
| `ISR` | 10-second ISR revalidation | §2.5 |
| `SEC` | Section dispatch / `COMPONENT_MAP` | §2.6 |
| `DB` | `connectToDatabase` branches + connection state | §2.7 |
| `ERR` | Consolidated failure & fallback map | `ERROR_PATHS.md` |

Node IDs are **stable**: renumber only when the underlying flow changes; never reuse an
ID for a different step.

---

## Dynamic Page Request Flow

**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.1

```mermaid
flowchart TD
    REQ1:Entry["GET /slug — HTTP request"] --> REQ2:Process["Await params — extract slug"]
    REQ2:Process --> REQ3:Process["connectToDatabase"]
    REQ3:Process --> REQ4:Process["Page findOne by slug — lean"]
    REQ4:Process --> REQ5:Decision{"Page found?"}
    REQ5:Decision -->|No| REQ6:Error["notFound — default 404"]
    REQ5:Decision -->|Yes| REQ7:Process["Iterate page.sections"]
    REQ7:Process --> REQ8:Process["SectionRenderer per section"]
    REQ8:Process --> REQ9:Output["Rendered HTML page"]
```

**Node Traceability:**

| Node ID | Source File:Line | LFI Section |
|---|---|---|
| REQ1:Entry | `app/[slug]/page.tsx:39` | §2.1 |
| REQ2:Process | `app/[slug]/page.tsx:40` | §2.1 |
| REQ3:Process | `app/[slug]/page.tsx:41` → `lib/db.ts:16` | §2.1, §2.7 |
| REQ4:Process | `app/[slug]/page.tsx:43` | §2.1 |
| REQ5:Decision | `app/[slug]/page.tsx:45` | §2.1, §2.8 |
| REQ6:Error | `app/[slug]/page.tsx:45` (Next `notFound()`, default UI — no `not-found.tsx`) | §2.8, ERROR_PATHS 5.4 |
| REQ7:Process | `app/[slug]/page.tsx:49` | §2.1 |
| REQ8:Process | `app/[slug]/page.tsx:50` → `components/SectionRenderer.tsx:11` | §2.6 |
| REQ9:Output | `app/[slug]/page.tsx:47-53` | §2.1 |

---

## Home Page Flow (incl. empty-DB state)

**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.2

```mermaid
flowchart TD
    HOM1:Entry["GET / — HTTP request"] --> HOM2:Process["getAllPages — connect + find all"]
    HOM2:Process --> HOM3:Decision{"pages.length === 0?"}
    HOM3:Decision -->|Yes| HOM4:Output["Empty state — No Pages Found"]
    HOM3:Decision -->|No| HOM5:Process["Map pages to Link cards"]
    HOM5:Process --> HOM6:Output["Rendered index grid"]
```

**Node Traceability:**

| Node ID | Source File:Line | LFI Section |
|---|---|---|
| HOM1:Entry | `app/page.tsx:12` | §2.2 |
| HOM2:Process | `app/page.tsx:6-10` (connect at `:7`, query at `:8`) | §2.2 |
| HOM3:Decision | `app/page.tsx:15` | §2.2, ERROR_PATHS 5.5 |
| HOM4:Output | `app/page.tsx:16-24` | §2.2, ERROR_PATHS 5.5 |
| HOM5:Process | `app/page.tsx:32-51` | §2.2 |
| HOM6:Output | `app/page.tsx:26-53` | §2.2 |

---

## Build-Time Flows: generateStaticParams + generateMetadata

**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.3, § 2.4

```mermaid
flowchart TD
    GEN1:Entry["next build"] --> GEN2:Process["generateStaticParams"]
    GEN2:Process --> GEN3:Process["find all slugs — projection slug only"]
    GEN3:Process --> GEN4:Output["params list — one static page per slug"]
    GEN1:Entry --> GEN5:Process["generateMetadata for slug"]
    GEN5:Process --> GEN6:Process["findOne by slug"]
    GEN6:Process --> GEN7:Decision{"Page found?"}
    GEN7:Decision -->|No| GEN8:Output["Return empty metadata"]
    GEN7:Decision -->|Yes| GEN9:Output["Return title and description"]
```

**Node Traceability:**

| Node ID | Source File:Line | LFI Section |
|---|---|---|
| GEN1:Entry | `next build` (script: `package.json:7`) | §2.3, §2.4 |
| GEN2:Process | `app/[slug]/page.tsx:19-23` | §2.3 |
| GEN3:Process | `app/[slug]/page.tsx:20-21` | §2.3 |
| GEN4:Output | `app/[slug]/page.tsx:22` (+ `dynamicParams` at `:12`) | §2.3 |
| GEN5:Process | `app/[slug]/page.tsx:26-28` | §2.4 |
| GEN6:Process | `app/[slug]/page.tsx:29` | §2.4 |
| GEN7:Decision | `app/[slug]/page.tsx:30` | §2.4 |
| GEN8:Output | `app/[slug]/page.tsx:30` (`return {}`) | §2.4 |
| GEN9:Output | `app/[slug]/page.tsx:32-35` | §2.4 |

---

## ISR Revalidation (revalidate = 10)

**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.5
**Caveat:** Cache-hit/regeneration internals are framework behaviour — marked INFERRED.

```mermaid
flowchart TD
    ISR1:Entry["Request /slug arrives"] --> ISR2:Decision{"Cache entry fresh — under 10s?"}
    ISR2:Decision -->|Yes — INFERRED| ISR3:Output["Serve cached HTML"]
    ISR2:Decision -->|No or missing — INFERRED| ISR4:Process["Re-run page flow — connect + findOne"]
    ISR4:Process --> ISR5:Decision{"Doc still exists?"}
    ISR5:Decision -->|Yes| ISR6:Output["Replace cache with new HTML"]
    ISR5:Decision -->|No — INFERRED| ISR7:Error["notFound path — 404"]
```

**Node Traceability:**

| Node ID | Source File:Line | LFI Section |
|---|---|---|
| ISR1:Entry | `app/[slug]/page.tsx:39` | §2.5 |
| ISR2:Decision | `app/[slug]/page.tsx:11` (`export const revalidate = 10`) | §2.5 |
| ISR3:Output | framework-internal (INFERRED) | §2.5 |
| ISR4:Process | `app/[slug]/page.tsx:41-49` | §2.5, §2.1 |
| ISR5:Decision | `app/[slug]/page.tsx:45` | §2.5 |
| ISR6:Output | `app/[slug]/page.tsx:47-53` (INFERRED cache write) | §2.5 |
| ISR7:Error | `app/[slug]/page.tsx:45` | §2.5, ERROR_PATHS 5.4 |

---

## Section Dispatch (COMPONENT_MAP)

**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.6

```mermaid
flowchart TD
    SEC1:Entry["Section — component + props"] --> SEC2:Decision{"COMPONENT_MAP lookup — registered?"}
    SEC2:Decision -->|No| SEC3:Error["Fallback UI — Unknown Component box"]
    SEC2:Decision -->|Hero| SEC4:Process["Render Hero — title subtitle align bgImage"]
    SEC2:Decision -->|FeatureGrid| SEC5:Process["Render FeatureGrid — items columns"]
    SEC4:Process --> SEC6:Output["Block HTML — page continues"]
    SEC5:Process --> SEC6:Output
    SEC3:Error --> SEC6:Output
```

**Node Traceability:**

| Node ID | Source File:Line | LFI Section |
|---|---|---|
| SEC1:Entry | `components/SectionRenderer.tsx:11` (invoked from `app/[slug]/page.tsx:50`) | §2.6 |
| SEC2:Decision | `components/SectionRenderer.tsx:12,14` (map at `:6-9`) | §2.6 |
| SEC3:Error | `components/SectionRenderer.tsx:15-19` | §2.6, ERROR_PATHS 5.6 |
| SEC4:Process | `components/dynamic/Hero.tsx:10-29` | §2.6 |
| SEC5:Process | `components/dynamic/FeatureGrid.tsx:3-16` (unguarded `items.map` at `:7` → ERROR_PATHS 5.7) | §2.6 |
| SEC6:Output | `components/SectionRenderer.tsx:24` | §2.6 |

---

## Database Connection Flow

**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 2.7

```mermaid
flowchart TD
    DB10:Error["Module load — MONGO_URI missing? throw"] --> DB1:Entry["connectToDatabase called"]
    DB1:Entry --> DB2:Decision{"global cached AND readyState = 1?"}
    DB2:Decision -->|Yes| DB3:Output["Return existing connection"]
    DB2:Decision -->|No| DB4:Decision{"readyState = 2 — connecting?"}
    DB4:Decision -->|Yes| DB5:Process["Await connected or error event"]
    DB5:Process --> DB11:Error["Wait rejected on error event"]
    DB5:Process --> DB3:Output
    DB4:Decision -->|No| DB6:Process["mongoose.connect with pool and timeouts"]
    DB6:Process --> DB7:Process["Cache global._mongooseConnection"]
    DB7:Process --> DB8:Output["Return connection"]
    DB6:Process --> DB9:Error["Connection error — throw Failed to connect"]
```

**Node Traceability:**

| Node ID | Source File:Line | LFI Section |
|---|---|---|
| DB10:Error | `lib/db.ts:5-6` (throws at import time) | §2.7, ERROR_PATHS 5.1 |
| DB1:Entry | `lib/db.ts:16` | §2.7 |
| DB2:Decision | `lib/db.ts:17` | §2.7 |
| DB3:Output | `lib/db.ts:18` | §2.7 |
| DB4:Decision | `lib/db.ts:21` | §2.7 |
| DB5:Process | `lib/db.ts:22-26` | §2.7 |
| DB6:Process | `lib/db.ts:29-41` (log at `:30`) | §2.7 |
| DB7:Process | `lib/db.ts:43` | §2.7 |
| DB8:Output | `lib/db.ts:45-46` | §2.7 |
| DB9:Error | `lib/db.ts:47-50` | §2.7, ERROR_PATHS 5.2 |
| DB11:Error | `lib/db.ts:24` (promise `reject` on `"error"`) | §2.7, ERROR_PATHS 5.3 |

---

## Consolidated Failure & Fallback Map

**LFI Reference:** `ERROR_PATHS.md` § 5.1–§ 5.7

```mermaid
flowchart TD
    ERR1:Entry["App import or request"] --> ERR2:Decision{"MONGO_URI set?"}
    ERR2:Decision -->|No| ERR3:Error["Throw at module load — app unusable"]
    ERR2:Decision -->|Yes| ERR4:Decision{"Connection attempt result"}
    ERR4:Decision -->|Connect rejects| ERR5:Error["Throw Failed to connect to MongoDB"]
    ERR4:Decision -->|Error during readyState 2 wait| ERR6:Error["Wait promise rejected"]
    ERR4:Decision -->|Connected| ERR7:Decision{"Query returned document?"}
    ERR7:Decision -->|No — slug route| ERR8:Error["notFound — default 404"]
    ERR7:Decision -->|No — home route| ERR9:Error["Empty state UI — No Pages Found"]
    ERR7:Decision -->|Yes| ERR10:Decision{"Section component registered?"}
    ERR10:Decision -->|No| ERR11:Error["Unknown Component fallback box"]
    ERR10:Decision -->|Yes| ERR12:Decision{"Required props present?"}
    ERR12:Decision -->|items missing — INFERRED| ERR13:Error["TypeError in FeatureGrid — unhandled → default error page"]
    ERR12:Decision -->|Yes| ERR14:Output["Rendered section"]
```

**Node Traceability:**

| Node ID | Source File:Line | ERROR_PATHS |
|---|---|---|
| ERR1:Entry | `lib/db.ts:5` (module evaluation) / any page entry | 5.1–5.7 |
| ERR2:Decision | `lib/db.ts:6` | 5.1 |
| ERR3:Error | `lib/db.ts:6` | 5.1 |
| ERR4:Decision | `lib/db.ts:21,32,47` | 5.2, 5.3 |
| ERR5:Error | `lib/db.ts:49` | 5.2 |
| ERR6:Error | `lib/db.ts:24` | 5.3 |
| ERR7:Decision | `app/[slug]/page.tsx:45`, `app/page.tsx:15` | 5.4, 5.5 |
| ERR8:Error | `app/[slug]/page.tsx:45` | 5.4 |
| ERR9:Error | `app/page.tsx:16-24` | 5.5 |
| ERR10:Decision | `components/SectionRenderer.tsx:14` | 5.6 |
| ERR11:Error | `components/SectionRenderer.tsx:15-19` | 5.6 |
| ERR12:Decision | `components/dynamic/FeatureGrid.tsx:7` | 5.7 |
| ERR13:Error | `components/dynamic/FeatureGrid.tsx:7` (INFERRED runtime throw) | 5.7 |
| ERR14:Output | `components/SectionRenderer.tsx:24` | 5.6 |

---

## Sequence Diagrams

### Request → Render (dynamic page)

**LFI Reference:** `COMPONENT_INTERACTIONS.md` § Interaction Map — DynamicPage

```mermaid
sequenceDiagram
    participant U as User / Browser
    participant NX as Next.js Router
    participant DP as DynamicPage app/[slug]/page.tsx
    participant DB as connectToDatabase lib/db.ts
    participant MG as Mongoose PageModel
    participant MO as MongoDB pages collection
    participant SR as SectionRenderer
    participant BLK as Hero or FeatureGrid

    U->>NX: GET /slug
    NX->>DP: render route with params
    DP->>DB: connectToDatabase()
    DB->>MO: connect MONGO_URI (pool 10)
    MO-->>DB: connected
    DP->>MG: findOne({slug}).lean()
    MG->>MO: find query
    MO-->>MG: page document
    alt page found
        loop each section
            DP->>SR: render section
            SR->>BLK: component from COMPONENT_MAP + props
            BLK-->>SR: section HTML
        end
        SR-->>U: 200 HTML page
    else page missing
        DP-->>U: 404 notFound default UI
    end
```

**Traceability:**

| Participant | Source File:Line | LFI Section |
|---|---|---|
| U / NX | `app/[slug]/page.tsx:39` | §2.1 |
| DP | `app/[slug]/page.tsx:40-51` | §2.1 |
| DB | `lib/db.ts:16-51` | §2.7 |
| MG / MO | `models/Model.ts:30-31` (collection `pages`), query `app/[slug]/page.tsx:43` | §2.1, PRI §12 |
| SR | `components/SectionRenderer.tsx:11-24` | §2.6 |
| BLK | `components/dynamic/Hero.tsx:10`, `components/dynamic/FeatureGrid.tsx:3` | §2.6 |

---

## State Diagrams

### MongoDB connection state (as exercised by `lib/db.ts`)

**LFI Reference:** `LOGIC_FLOW_INDEX.md` § 3

```mermaid
stateDiagram-v2
    [*] --> Disconnected: process start readyState 0
    Disconnected --> Connecting: connectToDatabase → mongoose.connect lib/db.ts:32
    Connecting --> Connected: connected event readyState 1 lib/db.ts:45
    Connecting --> Disconnected: connect throws lib/db.ts:49
    Connecting --> Disconnected: error during readyState 2 wait lib/db.ts:24
    Connected --> Disconnected: network drop driver-internal INFERRED
    Connected --> Connected: fast-path return lib/db.ts:17-19
    Connected --> [*]
```

---

## Maintenance Rules

1. **All diagrams must use stable node IDs** — never use generic labels
2. **All node IDs must be traceable** — to source code (file:line) and LFI entries
3. **Update diagrams when behavior changes** — keep in sync with source
4. **Validate diagrams render correctly** — test Mermaid syntax before committing
5. **Use consistent component prefixes** — maintain the prefix registry above
6. **Mark unverified framework behaviour** — `INFERRED` labels on ISR/build internals

---

## Reference Maintenance Log

### 2026-10-07
Change: Initial creation — 8 diagrams (7 flowcharts + 1 sequence + 1 state), all with stable node IDs, traceability tables and LFI cross-references.
Classification: ADDED
Verification: PARTIAL — every traceable node verified against source file:line; nodes labelled INFERRED (ISR cache internals) not runtime-verified; Mermaid syntax not render-tested (no renderer in this environment).
