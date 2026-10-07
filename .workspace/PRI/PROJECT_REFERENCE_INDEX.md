# Project Reference Index

```yaml
reference:
  name: PROJECT_REFERENCE_INDEX
  version: 1.0
  status: active
  created: 2026-10-07
  last_verified: 2026-10-07
  verification_scope: full
```

> **Scope note:** Every path and description below was verified by reading the actual file at
> discovery time (2026-10-07) unless explicitly marked `UNVERIFIED` or `INFERRED`.
> This project was mid-batch: `.github/`, community docs, `.vscode/` and this
> `.workspace/{PRI,LFI}` tree were being added concurrently by parallel agents —
> see §4.3 "Planned / In-flight (current task batch)".
> Companion behavioural map: `.workspace/LFI/LOGIC_FLOW_INDEX.md` (structure ≠ behaviour).

---

## 1. Reference Metadata

| Field | Value |
|---|---|
| Name | `PROJECT_REFERENCE_INDEX` |
| Location | `.workspace/PRI/PROJECT_REFERENCE_INDEX.md` |
| Version | 1.0 |
| Status | active |
| Created | 2026-10-07 |
| Last Updated | 2026-10-07 |
| Last Verified | 2026-10-07 |
| Verification Type | FULL (all documented source/config files read line-by-line; existence-checked for community docs) |
| Canonical? | Yes — first PRI for this project (no prior `.opencode/reference/` PRI existed) |

---

## 2. Project Identity

| Field | Value |
|---|---|
| Display name | Dynamic Next.js CMS (Server-Driven UI) |
| npm package name | `dynamic-nextjs` (`package.json:2`) |
| Version | 0.1.0 |
| Type | Public open-source **starter/template** — Server-Driven UI (SDUI) |
| Author / Maintainer | Ranit Saha (Coderooz) — solo maintainer (`LICENSE`, `CONTRIBUTING.md`) |
| Repository | `github.com/coderooz/Dynamic-Next.js-CMS` (referenced by `CONTRIBUTING.md` issue links — INFERRED as canonical remote; `git remote` not queried) |
| License | MIT (`LICENSE`, verified header: "Copyright (c) 2026 Ranit Saha (Coderooz)") |
| Behaviour (one line) | Fetches page documents (slug → ordered `sections[]`) from MongoDB and renders each section by mapping a DB string to a React Server Component. |

---

## 3. Technology Stack

| Layer | Technology | Version (pinned in `package.json`) | Verified In |
|---|---|---|---|
| Framework | Next.js **App Router** | `16.4.0` | `package.json:15` |
| UI runtime | React (three `"use client"` components: settings + auth forms) | `19.3.0` | `package.json:16-17`; grep 2026-10-07 |
| Language | TypeScript, `strict: true` | `^6.0.3` (workspace `typescript.tsdk`) | `package.json:30`, `tsconfig.json:7` |
| Styling | Tailwind CSS **v4** (CSS-first config, `@import "tailwindcss"`) | `^4.3.3` + `@tailwindcss/postcss ^4.3.3` | `package.json:21,28`, `app/globals.css:1`, `postcss.config.mjs` |
| ODM / Database | Mongoose → MongoDB | `^9.11.0` | `package.json:14` |
| Linting | ESLint **flat config** (`eslint.config.mjs`) + `eslint-config-next` | `eslint ^10.12.0`, `eslint-config-next 16.4.0` | `package.json:26-27`, `eslint.config.mjs` |
| Utility | `clsx` | `^2.1.1` | `package.json:13`, imported in `components/dynamic/Hero.tsx:1` |
| Unused deps (declared, no source/script usage found) | `tailwind-merge ^3.7.0` (dep), `dotenv ^18.0.6`, `ts-node ^10.9.2` (devDeps) | — | grep 2026-10-07: no imports, no script references |
| Package manager | npm (`package-lock.json` present) | lockfileVersion via npm | root listing |
| Formatting | **None** — no Prettier; ESLint is the linter of record | — | `package.json` devDependencies |
| Testing | **None** — no test framework, no test files, no test script | — | `package.json:5-11`, glob for `*.test.*` → 0 |

> **Concurrent-batch note:** dependency versions were bumped by a parallel agent during
> this task (Next 16.1.4→16.4.0, eslint 9→10, typescript 5→6, mongoose 9.1→9.11, react
> 19.2→19.3, etc.) and `package-lock.json` was regenerated. The table above reflects
> `package.json` as re-read on 2026-10-07 after the bump; `npm run lint` and
> `npm run typecheck` were both executed against this state → exit 0.

---

## 4. Root Structure

### 4.1 Top-level (verified 2026-10-07)

```text
Dynamic-CMS/
├── .git/                      # git repo (2 commits at verification: 205fc5b "[01]", 0bf79db "Initial commit from Create Next App")
├── .github/                   # community templates — CONCURRENTLY ADDED (see §4.3), contents not reviewed
├── .vscode/                   # workspace config — CREATED IN THIS TASK BATCH (§4.3); currently gitignored
├── .workspace/                # governance reference systems — CREATED IN THIS TASK BATCH (§4.3); PRI + LFI
├── app/                       # Next.js App Router — public routes (/, /[slug], /login), dashboard (/dashboard + /dashboard/environment), API (api/auth, api/settings/env) + root layout + global CSS
├── components/                # React components (SectionRenderer + dynamic/* blocks + settings/EnvVarManager + auth/LoginForm + auth/SignOutButton — 3 "use client" components)
├── lib/                       # infrastructure helpers (MongoDB connection + encrypted env vault + NextAuth options)
├── models/                    # Mongoose schemas/models (pages + env_vars)
├── node_modules/              # installed dependencies (generated, gitignored)
├── public/                    # static SVG assets (create-next-app defaults, see §17)
├── types/                     # shared TypeScript interfaces
├── .env.example               # env template (MONGO_URI + MONGO_DB_NAME + SETTINGS_ENCRYPTION_KEY) — whitelisted at .gitignore:35
├── .gitignore                 # env/.vscode whitelist (lines 33-48) — see §22
├── AGENTS.md                  # Next.js-generated agent rules (auto-created by `next dev`, untracked)
├── .mcp-runtime.json          # MCP runtime state (generated; governance-approved root file)
├── CHANGELOG.md               # community doc — CONCURRENTLY ADDED (existence verified, content UNVERIFIED)
├── CODE_OF_CONDUCT.md         # community doc — CONCURRENTLY ADDED (existence verified, content UNVERIFIED)
├── CONTRIBUTING.md            # community doc — CONCURRENTLY ADDED (first 10 lines read; rest UNVERIFIED)
├── LICENSE                    # MIT, Ranit Saha (Coderooz) 2026 — CONCURRENTLY ADDED (header verified)
├── README.md                  # main docs — TRACKED, modified by concurrent agent during discovery
├── SECURITY.md                # community doc — CONCURRENTLY ADDED (existence verified, content UNVERIFIED)
├── docs-repo.project-mcp.json # docs-repo MCP project config (governance-approved root file)
├── eslint.config.mjs          # ESLint 9 flat config
├── next.config.ts             # Next.js config (empty options object)
├── package-lock.json          # npm lockfile (gitignored? NO — tracked; excluded from search only)
├── proxy.ts                   # NextAuth gating for /dashboard/** + /api/settings/** (Next.js 16 Proxy convention, was: middleware.ts)
├── package.json               # scripts + dependencies
├── postcss.config.mjs         # Tailwind v4 PostCSS plugin
└── tsconfig.json              # TypeScript strict config + @/* alias
```

Absent at verification: `.next/` (not built), `.env.local` (gitignored — `.env.example`
template exists), `docs/`, `tests/`, `.opencode/`. CI workflows present
(`.github/workflows/ci.yml` + `.github/dependabot.yml`, added this batch).

### 4.2 Untracked/modified state (git status @ re-verification 2026-10-07)

- Modified: `README.md`; `.gitignore` (`!.env.example` + `.vscode/*` whitelist with 3
  `!` exceptions — §22 #1 RESOLVED);
  `package.json` + `package-lock.json` (version bumps + `lint`/`typecheck` scripts);
  `components/SectionRenderer.tsx` (cast tightening `as unknown as` only — **no line-count
  change**, all LFI `file:line` references to this file remain valid, confirmed via diff);
  `CHANGELOG.md` (Unreleased entries for dep bumps + settings vault)
- Untracked: `.github/`, `.workspace/` (this batch), `.env.example`, `.mcp-runtime.json`,
  `AGENTS.md` (Next.js-generated), `CHANGELOG.md`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`,
  `LICENSE`, `SECURITY.md`, `.vscode/` (now committable after whitelist fix),
  `docs-repo.project-mcp.json`
- New source files (settings-vault feature, 2026-10-07, E2E-verified): `models/EnvVar.ts`,
  `lib/envVault.ts`, `app/api/settings/env/route.ts`, `app/api/settings/env/[key]/route.ts`,
  `app/settings/env/page.tsx`, `components/settings/EnvVarManager.tsx`
- New source files (auth + UserDev dashboard, 2026-10-07, E2E-verified): `lib/authOptions.ts`,
  `proxy.ts`, `app/api/auth/[...nextauth]/route.ts`, `app/login/page.tsx`,
  `components/auth/LoginForm.tsx`, `components/auth/SignOutButton.tsx`,
  `app/dashboard/layout.tsx`, `app/dashboard/page.tsx`, `app/dashboard/environment/page.tsx`
  (env page MOVED here from `app/settings/env/` — old path deleted)
- Ignored (invisible to `git status`): `.env.local`, `.next/`, `node_modules/`

### 4.3 Planned / In-flight (current task batch)

> These areas were being created **concurrently by parallel agents** while this PRI was
> authored. Treat entries below as a batch manifest — re-verify on next discovery pass.

| Item | State @ 2026-10-07 | Owner |
|---|---|---|
| `.vscode/settings.json`, `.vscode/launch.json`, `.vscode/extensions.json` | **Created in this batch** (contents documented in §13.9). Untracked until `.gitignore` changes (§22). | This task |
| `.workspace/PRI/PROJECT_REFERENCE_INDEX.md` | **Created in this batch** (this file). Must be committed (governance PRI v2.1 §5). | This task |
| `.workspace/LFI/{LOGIC_FLOW_INDEX,DIAGRAMS,COMPONENT_INTERACTIONS,ERROR_PATHS}.md` | **Created in this batch.** Must be committed (governance LFI v1.1). | This task |
| `.github/` (FUNDING.yml, ISSUE_TEMPLATE/{bug_report.yml,config.yml,feature_request.yml}, PULL_REQUEST_TEMPLATE.md) | Exists; directory listing verified, file contents **UNVERIFIED**. No `workflows/` yet. | Concurrent agent |
| Community docs (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`, `LICENSE`, README edits) | Exist (untracked/modified); mostly **UNVERIFIED** content | Concurrent agent |
| `.gitignore` carve-out so `.vscode/*` + `.workspace/**` are committable | **NOT DONE** — required, owned by another agent (§22) | Concurrent agent |

---

## 5. Directory Reference

### `app/`

```text
Type:
Next.js App Router route tree + root layout.

Purpose:
Contains every HTTP route of the application, the root layout, global styles and favicon.

Contains:
- page.tsx            → route "/"
- [slug]/page.tsx     → route "/[slug]" (dynamic, ISR revalidate=10)
- layout.tsx          → root layout (wraps all routes)
- globals.css         → Tailwind v4 entry (@import "tailwindcss") + @theme tokens
- favicon.ico         → app icon

Do Not:
- put reusable UI here (belongs in components/)
- put DB connection logic here (belongs in lib/)

Related:
- components/SectionRenderer.tsx (rendered by app/[slug]/page.tsx)
- lib/db.ts, models/Model.ts (data access from pages)
```

### `components/`

```text
Type:
React component library (server-first — three "use client" forms: settings + auth).

Purpose:
Server-Driven UI rendering layer: maps DB `component` strings to real React components.

Contains:
- SectionRenderer.tsx     → registry/dispatcher (COMPONENT_MAP)
- dynamic/Hero.tsx        → hero block
- dynamic/FeatureGrid.tsx → feature grid block

Related:
- app/[slug]/page.tsx (only current consumer)
- types/Models.ts (SectionProps contract)
```

### `components/dynamic/`

```text
Type:
Dynamic (DB-addressable) UI block directory.

Purpose:
One file per section type that the DB may reference by name. Adding a block =
create file here + register it in COMPONENT_MAP (README "Adding New Components").

Related:
- components/SectionRenderer.tsx:6-9 (COMPONENT_MAP)
```

### `lib/`

```text
Type:
Infrastructure / helper layer.

Purpose:
Currently holds only the MongoDB singleton connection helper.

Contains:
- db.ts → connectToDatabase(), ensureDbReady()

Do Not:
- put components or route files here

Related:
- app/page.tsx, app/[slug]/page.tsx (callers)
```

### `models/`

```text
Type:
Mongoose model layer.

Purpose:
Defines the Page schema (Meta, Section subdocuments) and registers model
"PageModel" bound to the MongoDB collection "pages".

Contains:
- Model.ts

Related:
- types/Models.ts (interface the schema is typed with)
- lib/db.ts (connection the model runs over)
```

### `types/`

```text
Type:
Shared TypeScript contracts.

Purpose:
Interfaces shared between models, routes and components:
MetaProps, SectionProps, ModelSchemaType.

Contains:
- Models.ts

Related:
- models/Model.ts, app/*.tsx, components/** (importers)
```

### `public/`

```text
Type:
Static asset root (served at /).

Purpose:
create-next-app default SVGs only — no source file references them (grep-verified).

Contains:
- next.svg, vercel.svg, globe.svg, file.svg, window.svg
```

### `.github/` (concurrent)

```text
Type:
GitHub community健康 templates.

Purpose:
Issue/PR templates + funding metadata.

Contains (directory listing only — contents UNVERIFIED):
- FUNDING.yml
- PULL_REQUEST_TEMPLATE.md
- ISSUE_TEMPLATE/bug_report.yml, config.yml, feature_request.yml

Status:
Added concurrently in the current task batch (§4.3); CI workflows landed after:
`.github/workflows/ci.yml` (lint/typecheck/build + mongo:7 service) and
`.github/dependabot.yml` (weekly npm + github-actions).
```

### `.vscode/` (this batch)

```text
Type:
Shared editor workspace configuration.

Contains:
- settings.json    → ESLint-first save workflow, workspace TS, search excludes
- launch.json      → Next.js server/client/full-stack debug configs
- extensions.json  →6 recommended marketplace extensions

Constraint:
Currently ignored by .gitignore line 44 (§22).
```

### `.workspace/PRI/` (this batch)

```text
Type:
Governance structural reference system (canonical PRI location).

Contains:
- PROJECT_REFERENCE_INDEX.md (this file)
```

### `.workspace/LFI/` (this batch)

```text
Type:
Governance behavioural reference system (LFI, companion to PRI).

Contains:
- LOGIC_FLOW_INDEX.md, DIAGRAMS.md, COMPONENT_INTERACTIONS.md, ERROR_PATHS.md
```

---

## 6. File Reference

### `app/layout.tsx`

```text
Type:
Next.js App Router root layout.

Purpose:
Renders <html>/<body>, loads Google fonts (Geist, Geist_Mono via next/font/google:
lines 5-13), imports globals.css (line 3), exports default metadata
(title "Create Next App" — starter placeholder, lines 15-18).

Layer:
Application / Layout (wraps every route).

Related:
- app/globals.css
- All route pages (children)
```

### `app/page.tsx`

```text
Type:
Next.js App Router page.

Route:
"/"

Purpose:
Home page — lists every document in the `pages` collection as a Link card grid.

Responsibility:
- getAllPages() (lines 6-10): connectToDatabase → Page.find({}).lean → JSON round-trip
- Empty-DB fallback UI "No Pages Found" (lines 15-24)
- Card grid of <Link href={`/${page.slug}`}> (lines 26-52)

Route segment config:
None exported (no revalidate/dynamic/ dynamic = force-dynamic) — build-time
prerender behaviour is INFERRED, not runtime-verified (mark UNVERIFIED).

Related:
- lib/db.ts, models/Model.ts, types/Models.ts
- app/[slug]/page.tsx (destination of the links)
```

### `app/[slug]/page.tsx`

```text
Type:
Next.js App Router dynamic route page.

Route:
"/[slug]" (e.g. /home, /pricing — whatever slugs exist in MongoDB)

Purpose:
Renders one DB-defined page: ordered sections → SectionRenderer.

Key exports (verified lines):
- revalidate = 10            (line 11) — ISR: revalidate every 10 seconds
- dynamicParams = true       (line 12) — unknown slugs rendered on demand & cached
- generateStaticParams()     (lines 19-23) — enumerates all slugs at build time
- generateMetadata()         (lines 26-36) — title/description from meta; {} if no page
- default DynamicPage        (lines 39-54) — findOne({slug}); notFound() if absent (line 45)

Dependencies:
- lib/db.ts, models/Model.ts, components/SectionRenderer.tsx, types/Models.ts

Related:
- app/layout.tsx (parent layout)
- .workspace/LFI/LOGIC_FLOW_INDEX.md §2 (full execution flows)
```

### `components/SectionRenderer.tsx`

```text
Type:
Server component dispatcher (registry pattern).

Purpose:
Maps a section's `component` string to a registered React component.

Responsibility:
- COMPONENT_MAP (lines 6-9): keys "Hero", "FeatureGrid"
- Unknown-component fallback UI (lines 14-20)
- Spreads section.props onto the component (lines 22-24)

Dependencies:
- components/dynamic/Hero.tsx, components/dynamic/FeatureGrid.tsx
- types/Models.ts (SectionProps)

Dependents:
- app/[slug]/page.tsx:50

Modification Guidance:
Adding a new DB-addressable block: new file in components/dynamic/ + one
COMPONENT_MAP entry here (README "Adding New Components" documents this).
```

### `components/dynamic/Hero.tsx`

```text
Type:
Presentational section component (Server Component).

Purpose:
Renders title/subtitle hero with optional background image and left/center align.

Inputs (HeroProps, lines 3-8):
- title: string, subtitle: string
- align: "center" | "left" | "right" (default "center")
- bgImage: string (background layer rendered only when truthy, lines 17-22)

Dependencies:
- clsx (line 1)

Dependents:
- SectionRenderer COMPONENT_MAP["Hero"]
```

### `components/dynamic/FeatureGrid.tsx`

```text
Type:
Presentational section component (Server Component).

Purpose:
Renders a responsive grid of {title, description} cards.

Inputs (lines 3):
- items: MetaProps[] (reused MetaProps shape as card type)
- columns: number (default 3)

Behavioural note (INFERRED, not runtime-verified):
- Line 6 interpolates `md:grid-cols-${columns}` — a dynamic class string that
  Tailwind v4's static scanner cannot see, so the md+ column classes likely
  never get generated (grid may stay 1-col on md+). Flagged as a latent styling
  issue; see .workspace/LFI/COMPONENT_INTERACTIONS.md.
- If `items` is missing from DB props, line 7 `items.map(...)` throws — no
  runtime guard exists (see .workspace/LFI/ERROR_PATHS.md).
```

### `lib/db.ts`

```text
Type:
Infrastructure module — MongoDB singleton connection.

Exports:
- connectToDatabase() (lines 16-51)
    · fast-path when global._mongooseConnection set AND readyState === 1 (17-19)
    · readyState === 2 (connecting): awaits "connected" / "error" events (21-27)
    · otherwise mongoose.connect(MONGO_URI, {...}) with dbName, autoIndex:false,
      maxPoolSize 10, serverSelectionTimeoutMS 10000, socketTimeoutMS 45000,
      connectTimeoutMS 10000, retryWrites true, bufferCommands false (32-41)
    · success caches global._mongooseConnection (43)
    · failure logs + throws generic "Failed to connect to MongoDB" (47-50)
- ensureDbReady() (lines 56-61) — readyState check then connect; returns boolean

Module-level guard (lines 5-6):
- `const MONGO_URI = process.env.MONGO_URI!` then
  `if (!MONGO_URI) throw new Error("❌ MONGO_URI is not defined in environment")`
  → throws at MODULE LOAD (import time), i.e. during build/dev page evaluation.

Environment:
- MONGO_URI (required), MONGO_DB_NAME (optional, line 33)

Related:
- app/page.tsx:7, app/[slug]/page.tsx:20,28,41 (callers)
```

### `models/Model.ts`

```text
Type:
Mongoose schema + model registration.

Schemas:
- MetaSchema (lines 6-11): title (indexed), description; _id:false
- SectionSchema (lines 13-17): component (String), props (Mixed, default {}),
  varient (String, default "default") — NOTE: field spelled "varient" (sic),
  consistent with types/Models.ts; changing it is a breaking DB change.
- ModelSchema (lines 19-28): slug (unique), meta, layout (default "default"),
  sections[], updatedAt/createdAt (also `timestamps: true`, line 27)

Export (lines 30-31):
- `mongoose.models.PageModel || mongoose.model<ModelSchemaType>("PageModel", ModelSchema, "pages")`
  → model name "PageModel", explicit collection "pages", re-registration safe on hot reload.

Caveats (INFERRED from Mongoose semantics, not runtime-tested):
- Options written as `require: true` (lines 14, 20) instead of `required: true`
  → likely ignored by Mongoose (fields not actually enforced required).
- autoIndex:false in lib/db.ts:34 → the slug unique index is NOT built automatically.

Related:
- types/Models.ts (source interfaces), lib/db.ts (connection)
```

### `types/Models.ts`

```text
Type:
Shared TypeScript interfaces.

Exports:
- MetaProps (lines 5-8): { title, description } — used for page meta AND (by
  FeatureGrid) as card item shape.
- SectionProps (lines 10-14): { component: string, props: unknown, varient: string }
- ModelSchemaType (lines 16-23): extends mongoose Document:
  slug, meta, layout, sections: SectionProps[], updatedAt, createdAt

Related:
- models/Model.ts, app/*.tsx, components/** (importers, via "@/" alias)
```

### `next.config.ts`

```text
Type:
Next.js configuration.

Purpose:
Empty config object (lines 3-5) — all framework defaults apply.
No images/redirects/typedRoutes options set.
```

### `eslint.config.mjs`

```text
Type:
ESLint 9 flat config (the ONLY lint config; no .eslintrc* files exist).

Purpose:
- defineConfig([nextVitals, nextTs]) → eslint-config-next/core-web-vitals +
  eslint-config-next/typescript (lines 5-8)
- globalIgnores: .next/**, out/**, build/**, next-env.d.ts (lines 9-15)

Related:
- .vscode/settings.json (editor integration: fixAll.eslint, flat-config mode)
```

### `postcss.config.mjs`

```text
Type:
PostCSS configuration.

Purpose:
Loads the single plugin "@tailwindcss/postcss" — the Tailwind CSS v4 pipeline
(no tailwind.config.js exists; v4 is configured in CSS via @import/@theme).
```

### `tsconfig.json`

```text
Type:
TypeScript configuration.

Important options:
- strict: true (line 7), noEmit: true, moduleResolution: "bundler"
- jsx: "react-jsx", incremental: true
- path alias "@/*" → ["./*"] (lines 21-23) — used by all imports
- next plugin (lines 16-20)
- includes .next/types + .next/dev/types; excludes node_modules
```

### `package.json`

```text
Type:
Package manifest — scripts, dependencies.

Scripts (lines 5-11, verified by execution where noted):
- dev:       next dev                      (line 6)
- build:     next build                    (line 7)
- start:     next start                    (line 8)
- lint:      eslint .                      (line 9)  → executed 2026-10-07: exit 0
- typecheck: tsc --noEmit                  (line 10) → executed 2026-10-07: exit 0

No test or seed scripts exist. Dependency versions bumped by a concurrent
agent on 2026-10-07 (see §3).
```

### `.gitignore`

```text
Type:
Git ignore rules.

Notable:
- Lines 44-48: `.vscode/*` + `!` exceptions for settings.json/launch.json/extensions.json
  (§22 #1 RESOLVED 2026-10-07 — shared editor config now committable).
- `/node_modules`, `/.next/`, `/out/`, `/build`, `.env*` (except `!.env.example`), `.vercel`,
  `*.tsbuildinfo`, `next-env.d.ts`, `/coverage`.
- Does NOT ignore `.workspace/` → PRI/LFI are committable as-is.
```

### `README.md`

```text
Type:
Primary project documentation (tracked).

Purpose:
Setup, DB schema example, env vars (MONGO_URI, MONGO_DB_NAME), component
extension guide, ISR config note.

Status:
Rewritten by a concurrent agent during this discovery pass (Next.js 16, badges,
license/contributing/security/changelog sections, fixed list numbering) — RESOLVED,
no remaining version drift (verified via diff 2026-10-07).
```

---

## 7. Application Routes

### `/`

```text
Filesystem:
app/page.tsx

Route Type:
Static-assigned route with DB access (no route-segment config exported)

Purpose:
Index page listing all DB pages as Link cards; empty-DB fallback message.

Layout:
app/layout.tsx

Rendering Data:
Page.find({}) on every render (app/page.tsx:7-8)
```

### `/[slug]`

```text
Filesystem:
app/[slug]/page.tsx

Route Type:
Dynamic route + ISR

Parameter:
slug (Promise-based params — awaited at lines 27, 40)

Purpose:
Renders DB-defined page for the requested slug via SectionRenderer.

Route Segment Config:
- revalidate = 10 (line 11) — 10-second ISR window
- dynamicParams = true (line 12) — uncached slugs rendered on demand

Build-time Enumeration:
generateStaticParams returns {slug} for every doc in `pages` (lines 19-23)

Not-Found:
Page.findOne miss → notFound() (line 45) → Next.js default 404
(no custom app/not-found.tsx exists)

Layout:
app/layout.tsx
```

### `/settings/env`

> MOVED 2026-10-07 → `/dashboard/environment` (UserDev dashboard). Path deleted.

### `/login`

```text
Filesystem:
app/login/page.tsx (+ components/auth/LoginForm.tsx)

Route Type:
Public server route page; redirects to /dashboard when already signed in.

Purpose:
Admin sign-in (NextAuth credentials). Accepts ?callbackUrl= and ?error=.

Layout:
app/layout.tsx (NOT the dashboard layout — public chrome)
```

### `/dashboard`

```text
Filesystem:
app/dashboard/layout.tsx + app/dashboard/page.tsx

Route Type:
Protected server route (proxy.ts gate + layout-level getServerSession check).

Purpose:
UserDev dashboard shell (header w/ user email + sign out, sidebar nav) and
Overview page: live counts (pages, sections, env vars, last content update).

Layout:
app/layout.tsx → app/dashboard/layout.tsx
```

### `/dashboard/environment`

```text
Filesystem:
app/dashboard/environment/page.tsx (+ components/settings/EnvVarManager.tsx)

Route Type:
Protected server route page, force-dynamic (reads `env_vars`).

Purpose:
Settings dashboard page for managing runtime API keys / env vars without redeploy.

Rendering Data:
listEnvVars() (lib/envVault.ts) → masked values only; setup error shown when
SETTINGS_ENCRYPTION_KEY is missing.

Layout:
app/layout.tsx → app/dashboard/layout.tsx
```

---

## 8. API Routes

| Method + Path | Handler | Purpose | Validation / Notes |
|---|---|---|---|
| `GET /api/settings/env` | `app/api/settings/env/route.ts` | List vars (masked only) | never returns plaintext |
| `POST /api/settings/env` | `app/api/settings/env/route.ts` | Upsert `{key, value, description}` | UPPER_SNAKE_CASE key, value 1–4096 chars; 400 on invalid |
| `DELETE /api/settings/env/[key]` | `app/api/settings/env/[key]/route.ts` | Delete var | 404 when missing; `params: Promise` awaited |

No Pages Router (`pages/` absent). Page routes (`/`, `/[slug]`)
do all data access server-side inside Server Components. (Settings API added
2026-10-07, E2E-verified: POST→masked GET→DELETE roundtrip; gated by proxy.ts.)

---

## 9. Modules

This project has no formal module layer (`lib/modules/` etc.). Logical modules:

### Page Data Module (logical)

```text
Location:
models/Model.ts + types/Models.ts (+ lib/db.ts underneath)

Responsibilities:
- Page document schema & model registration (collection "pages")
- Type contracts for pages/meta/sections

External Consumers:
- app/page.tsx, app/[slug]/page.tsx

Constraints:
- All DB access goes through connectToDatabase() first
```

### Section Rendering Module (logical)

```text
Location:
components/SectionRenderer.tsx + components/dynamic/*

Responsibilities:
- component-string → React component dispatch (COMPONENT_MAP)
- unknown-component fallback

External Consumers:
- app/[slug]/page.tsx:49-51

Constraints:
- New DB-addressable blocks must be registered in COMPONENT_MAP to render
```

### Settings Vault Module (logical, added 2026-10-07)

```text
Location:
models/EnvVar.ts + lib/envVault.ts (+ app/api/settings/env/*, app/settings/env/page.tsx)

Responsibilities:
- `env_vars` collection: key registry for runtime secrets (UPPER_SNAKE_CASE, unique)
- AES-256-GCM encrypt/decrypt; key from SETTINGS_ENCRYPTION_KEY (64 hex chars)
- masked list reads, upsert, delete; 60s in-memory plaintext cache for server reads
- getEnvVar(key) for server-side consumption (never expose via API)

External Consumers:
- app/settings/env/page.tsx, app/api/settings/env/**

Constraints:
- Routes gated by proxy.ts (NextAuth session required) since 2026-10-07
- Only MongoDB connection lives in .env; everything else belongs here
```

### Auth Module (added 2026-10-07 — NextAuth v4.24.15 credentials)

```text
Location:
lib/authOptions.ts + proxy.ts + app/api/auth/[...nextauth]/route.ts
+ app/login/page.tsx + components/auth/*

Responsibilities:
- Single-admin sign-in (ADMIN_EMAIL + bcrypt ADMIN_PASSWORD_HASH, JWT 7d)
- proxy.ts gates /dashboard/:path* (→ /login?callbackUrl=) and
  /api/settings/:path* (→ 401 JSON)
- Dashboard layout re-checks getServerSession (defense in depth)

External Consumers:
- app/dashboard/**, app/api/settings/** (protected); app/login (public)

Constraints:
- DB-stored ADMIN_PASSWORD_HASH must escape `$` as `\$` (Next expands $VAR;
  single quotes do NOT protect — verified against @next/env source)
- OAuth providers (e.g. GitHub) can be appended to providers[] later
```
```

---

## 10. Components

| Component | Path | Type | Registered as | Key props |
|---|---|---|---|---|
| `SectionRenderer` | `components/SectionRenderer.tsx` | Server (dispatcher) | used directly by `[slug]` page | `section: SectionProps` |
| `Hero` | `components/dynamic/Hero.tsx` | Server (block) | `COMPONENT_MAP["Hero"]` | `title, subtitle, align, bgImage` |
| ``FeatureGrid`` | `components/dynamic/FeatureGrid.tsx` | Server (block) | `COMPONENT_MAP["FeatureGrid"]` | `items: MetaProps[], columns: number` |
| `HomePage` (page) | `app/page.tsx` | Server (route page) | route `/` | — |
| `DynamicPage` (page) | `app/[slug]/page.tsx` | Server (route page) | route `/[slug]` | `params: Promise<{slug}>` |
| `RootLayout` | `app/layout.tsx` | Server (layout) | wraps all routes | `children` |
| `EnvSettingsPage` | `app/settings/env/page.tsx` | Server (route page, force-dynamic) | route `/settings/env` | — |
| `EnvVarManager` | `components/settings/EnvVarManager.tsx` | **Client** (form + list state) | used by `/dashboard/environment` | `initialVars: MaskedEnvVar[]`, `loadError: string \| null` |
| `LoginForm` | `components/auth/LoginForm.tsx` | **Client** (sign-in form) | used by `/login` | `callbackUrl: string`, `authError: string \| null` |
| `SignOutButton` | `components/auth/SignOutButton.tsx` | **Client** (signOut) | used by dashboard header | — |
| `LoginPage` (page) | `app/login/page.tsx` | Server (route page) | route `/login` | `searchParams: Promise` |
| `DashboardLayout` | `app/dashboard/layout.tsx` | Server (layout, session gate) | wraps `/dashboard/**` | `children` |
| `DashboardPage` | `app/dashboard/page.tsx` | Server (route page, force-dynamic) | route `/dashboard` | — |
| `EnvironmentPage` | `app/dashboard/environment/page.tsx` | Server (route page, force-dynamic) | route `/dashboard/environment` | — |

Three client components exist (`EnvVarManager`, `LoginForm`, `SignOutButton`);
everything else is Server Components (grep `"use client"` → 3 matches, 2026-10-07).

---

## 11. Services

**None.** No service layer, no outbound API clients, no auth, no queues.
The only "service-like" module is `lib/db.ts` (connection), documented in §6.

---

## 12. Data Layer

### MongoDB `pages` collection contract (THE core data contract)

```text
Connection:
lib/db.ts → MONGO_URI (required), MONGO_DB_NAME (optional override)

Model:
mongoose.model("PageModel", ModelSchema, "pages")   (models/Model.ts:30-31)
→ collection name: "pages" (explicit), model name: "PageModel"

Document shape (models/Model.ts + types/Models.ts):
{
  slug:       String   (unique:true; `require:true` typo likely inert — §6 caveat)
  meta:       { title: String (index:true), description: String }   (_id:false)
  layout:     String   (default "default" — stored but NOT used by any renderer
                        currently; grep shows no reads of page.layout in app/components)
  sections:   [{
      component: String            // must match a COMPONENT_MAP key ("Hero"|"FeatureGrid")
      props:     Mixed (default {}) // spread onto the component (SectionRenderer.tsx:24)
      varient:   String (default "default")   // spelled "varient" (sic) — unused by renderers
  }]
  createdAt / updatedAt: Date (defaults + timestamps:true)

Consumers:
- app/page.tsx        → Page.find({})               → link cards
- app/[slug]/page.tsx → Page.find({}, 'slug')       → generateStaticParams
- app/[slug]/page.tsx → Page.findOne({ slug })      → generateMetadata + render

Indexing caveat:
autoIndex:false (lib/db.ts:34) → unique/standard indexes are not auto-created;
build them manually in Atlas/mongosh if needed.
```

---

## 13. Configuration

### 13.1 `package.json`
Purpose: scripts (§6) + dependency manifest. Package manager: npm.

### 13.2 `tsconfig.json`
Purpose: strict TS, `@/*` path alias, bundler resolution, Next plugin.

### 13.3 `eslint.config.mjs`
Purpose: ESLint 9 flat config — next core-web-vitals + typescript presets,
ignores .next/out/build/next-env.d.ts.

### 13.4 `next.config.ts`
Purpose: empty Next config (defaults only).

### 13.5 `postcss.config.mjs`
Purpose: Tailwind v4 PostCSS plugin wiring.

### 13.6 Environment variables (documented in README; `.env*` gitignored)

| Var | Required | Consumed at | Purpose |
|---|---|---|---|
| `MONGO_URI` | **Yes** — module throws without it | `lib/db.ts:5-6,32` | MongoDB connection string |
| `MONGO_DB_NAME` | No | `lib/db.ts:33` | DB name override for `mongoose.connect` |
| `SETTINGS_ENCRYPTION_KEY` | **Yes for `/dashboard/**`** — vault throws without it | `lib/envVault.ts` | 64-hex-char AES-256-GCM key for `env_vars` |
| `AUTH_SECRET` | **Yes** — NextAuth throws without it | `lib/authOptions.ts` | Session JWT secret (64 hex chars) |
| `ADMIN_EMAIL` | **Yes** — only this email can sign in | `lib/authOptions.ts` | Dashboard admin login |
| `ADMIN_PASSWORD_HASH` | **Yes** — bcrypt (cost 12) | `lib/authOptions.ts` | Escape `$` as `\$` (Next expands $VAR; quotes do NOT protect) |

`.env.example` exists (MONGO_URI + MONGO_DB_NAME + SETTINGS_ENCRYPTION_KEY template);
`.env.local` is gitignored and holds the live local values.

### 13.7 `.gitignore`
Purpose: ignores deps/build/env/vercel/tsbuildinfo; `.vscode/*` with `!` exceptions
for the 3 shared configs (see §22 #1 — RESOLVED).

### 13.8 MCP config files
- `.mcp-runtime.json` — MCP runtime state (governance-approved root file).
- `docs-repo.project-mcp.json` — docs-repo MCP project config (approved pattern).

### 13.9 `.vscode/` (created this batch)

```text
settings.json   — formatOnSave:false; codeActionsOnSave source.fixAll.eslint +
                  source.organizeImports ("explicit"); ESLint as TS/TSX formatter;
                  eslint.useFlatConfig/workingDirectories; typescript.tsdk workspace;
                  search.exclude (node_modules/.next/package-lock.json); terminal cwd.
launch.json     — "Next.js: debug server-side" (node-terminal), "Next.js: debug
                  client-side" (chrome attach :9222), "Next.js: debug full stack"
                  (serverReadyAction → debugWithChrome).
extensions.json — dbaeumer.vscode-eslint, bradlc.vscode-tailwindcss,
                  mongodb.mongodb-vscode, streetsidesoftware.code-spell-checker,
                  dsznajder.es7-react-js-snippets, davidanson.vscode-markdownlint.
```

---

## 14. Scripts & Commands

| Purpose | Command | Source | Verified |
|---|---|---|---|
| Dev server | `npm run dev` (`next dev`) | `package.json:6` | script exists (not executed) |
| Production build | `npm run build` (`next build`) | `package.json:7` | script exists (not executed) |
| Start (prod) | `npm run start` (`next start`) | `package.json:8` | script exists (not executed) |
| Lint | `npm run lint` (`eslint .`) | `package.json:9` | **executed 2026-10-07 → exit 0** |
| Typecheck | `npm run typecheck` (`tsc --noEmit`) | `package.json:10` | **executed 2026-10-07 → exit 0** |
| Seed DB | **NONE** — home UI says "Run your seed script" (`app/page.tsx:20`) but no seed script/file exists | package.json, glob | verified absent (known gap, §22) |

---

## 15. Documentation

| Doc | Path | Status |
|---|---|---|
| Project README | `README.md` | active; modified concurrently (§6) |
| Contributing | `CONTRIBUTING.md` | concurrent, content mostly UNVERIFIED |
| Code of Conduct | `CODE_OF_CONDUCT.md` | concurrent, UNVERIFIED |
| Security policy | `SECURITY.md` | concurrent, UNVERIFIED |
| Changelog | `CHANGELOG.md` | concurrent, UNVERIFIED |
| License | `LICENSE` | MIT (header verified) |
| Structural reference | `.workspace/PRI/PROJECT_REFERENCE_INDEX.md` | this file |
| Behavioural reference | `.workspace/LFI/*.md` | this batch (§4.3) |

No `docs/` directory, no ADRs.

---

## 16. Integrations

| Integration | Direction | Where | Notes |
|---|---|---|---|
| MongoDB (local or Atlas) | outbound | `lib/db.ts:32` | only external service; URI via `MONGO_URI` |
| Google Fonts (`next/font`) | build-time | `app/layout.tsx:2,5-13` | Geist / Geist_Mono, latin subset |
| GitHub | repo hosting | `.github/`, CONTRIBUTING links | `coderooz/Dynamic-Next.js-CMS` (per CONTRIBUTING issue URLs) |
| Vercel | hosting (implied) | `.gitignore` `.vercel` entry; README | no `vercel.json`; actual deployment UNVERIFIED |

No webhooks, no auth providers, no payment/email services (Razorpay/Clerk/etc. from
the author's other projects are **not** present in this repo).

---

## 17. Assets

| Asset | Path | Used by |
|---|---|---|
| `favicon.ico` | `app/favicon.ico` | served by App Router automatically |
| `next.svg`, `vercel.svg`, `globe.svg`, `file.svg`, `window.svg` | `public/` | **unused** by source (grep-verified create-next-app defaults) |
| Hero `bgImage` | runtime, DB-provided URL | `components/dynamic/Hero.tsx:17-22` (external/DB asset, not in repo) |

---

## 18. Generated / Runtime Directories

| Path | State | Notes |
|---|---|---|
| `.next/` | absent at verification | build output; gitignored |
| `node_modules/` | present | gitignored |
| `package-lock.json` | present, tracked | excluded from VS Code search via `.vscode/settings.json` |
| `*.tsbuildinfo`, `next-env.d.ts` | absent | gitignored, produced by TS/Next |
| `.mcp-runtime.json` | present, untracked | MCP runtime state |
| `.vercel/` | absent | gitignored |

---

## 19. Architectural Relationships

### Request → render (dynamic page)

```text
HTTP GET /<slug>
  → app/[slug]/page.tsx  DynamicPage (line 39)
      → await params (line 40)
      → connectToDatabase()            lib/db.ts:16
      → Page.findOne({slug}).lean()    models/Model.ts (collection "pages")
      ├─ miss → notFound()             line 45 → Next default 404
      └─ hit  → sections.map(...)
              → SectionRenderer        components/SectionRenderer.tsx:11
                  → COMPONENT_MAP[component]  (lines 6-9, 12)
                      ├─ "Hero"        → components/dynamic/Hero.tsx
                      ├─ "FeatureGrid" → components/dynamic/FeatureGrid.tsx
                      └─ (unknown)     → fallback <div> (lines 14-20)
```

### Home index

```text
HTTP GET /
  → app/page.tsx  HomePage (line 12)
      → getAllPages() (line 6): connectToDatabase → Page.find({})
      ├─ []        → "No Pages Found" empty state (lines 15-24)
      └─ results   → <Link href="/<slug>"> card grid (lines 33-50)
```

### Build / ISR

```text
next build
  → generateStaticParams() enumerates every slug  app/[slug]/page.tsx:19-23
  → each known slug prerendered; revalidate=10 → ISR refresh (line 11)
  → unknown slugs allowed later: dynamicParams=true (line 12)
```

Dependency direction is strictly one-way: **routes → (lib/db, models, components) →
types**; components never import routes; models never import components.

---

## 20. Important Entry Points

```text
Dev/runtime:
  npm run dev                      (package.json:6)
  app/layout.tsx                   (root layout — wraps everything)
  app/page.tsx                     (route /)
  app/[slug]/page.tsx              (route /[slug])

Data:
  lib/db.ts → connectToDatabase()  (all DB access starts here)
  models/Model.ts                  (PageModel → "pages" collection)

Rendering:
  components/SectionRenderer.tsx   (section dispatch entry)
  components/dynamic/*             (leaf blocks)

Config:
  package.json, tsconfig.json, eslint.config.mjs,
  next.config.ts, postcss.config.mjs, .gitignore
  .vscode/{settings,launch,extensions}.json (this batch)
```

---

## 21. Project-Specific Conventions

1. **Server-first** — three `"use client"` forms only (settings + auth); keep components serializable-props-only.
2. **Path alias** `@/*` → repo root (`tsconfig.json:21-23`); imports use `@/lib/...` style.
3. **ESLint over Prettier** — no formatter; fix-on-save via `source.fixAll.eslint` (`.vscode/settings.json`).
4. **SDUI registration contract** — new block = `components/dynamic/X.tsx` + `COMPONENT_MAP` entry + DB doc using the name.
5. **Field spelling `varient`** is intentional-in-code (schema + type agree); do not "fix" one side without a DB migration.
6. **Single collection `pages`** — everything is one document type; no multi-model data layer yet.
7. **ISR is 10 s** (`revalidate = 10`) — tune in `app/[slug]/page.tsx:11`, not in `next.config.ts`.
8. **JSON round-trip** `.lean()` + `JSON.parse(JSON.stringify(...))` pattern in `app/page.tsx:8-9` (dates become strings on the home route).
9. **Git hygiene** — conventional commits, do not push without explicit ask (author's global rules); PRI/LFI must be committed with the code they describe.

---

## 22. Known Structural Constraints

| # | Constraint | Evidence | Impact |
|---|---|---|---|
| 1 | `.vscode/*` whitelist (was: whole-dir ignore) | `.gitignore` lines 44-48 | RESOLVED 2026-10-07 — the 3 shared `.vscode/*` files are now committable. |
| 2 | `.workspace/` is NOT gitignored | `.gitignore` (no entry) | PRI/LFI are committable as-is ✅ (and MUST be committed per governance). |
| 3 | No seed script despite UI text | `app/page.tsx:20` vs `package.json` scripts | Fresh clone shows "No Pages Found" with no in-repo way to populate; docs say "run your seed script" but none ships. |
| 4 | No error/loading/not-found boundaries | glob `app/**/{error,not-found,loading}.tsx` → 0 | Any thrown error (e.g. DB failure) falls to Next.js default error page. |
| 5 | README/package.json version drift | README vs `package.json` | RESOLVED 2026-10-07 — README rewritten to Next.js 16, verified via diff. |
| 6 | `require:` vs `required:` schema typo | `models/Model.ts:14,20` | INFERRED: required-validation likely inactive. |
| 7 | Dynamic Tailwind class interpolation | `components/dynamic/FeatureGrid.tsx:6` | INFERRED: `md:grid-cols-${columns}` not statically scanned → responsive columns likely ineffective. |
| 8 | Unused dependencies | grep: no `tailwind-merge`/`dotenv`/`ts-node` usage | Dead weight in install; candidates for removal (not done here). |
| 9 | Settings/API routes ungated (no auth) — RESOLVED 2026-10-07 | `proxy.ts` + `lib/authOptions.ts` | Gated: pages → `/login?callbackUrl=`, API → 401 JSON; layout re-checks session. |
| 10 | No tests (CI exists) | no test files; `.github/workflows/ci.yml` present | Quality gates = lint + typecheck + build; no unit/E2E coverage (tracked issue). |

---

## 23. Reference Maintenance Log

### 2026-10-07

```text
Change:
Initial PRI creation for Dynamic-CMS (Project Reference Discovery Pass).

Classification:
ADDED

Updated:
- All 23 sections (root structure, routes, components, data layer, config,
  scripts, relationships, constraints)
- Concurrent-batch manifest (§4.3)

Verification:
FULL — every §6 file read in full; extension IDs and lint command
executably verified; concurrent files marked UNVERIFIED; Mongoose/Tailwind
behaviour inferences explicitly marked INFERRED.
```

**PRI Creation Status:** PASS
**Coverage:** High — all routes, components, configs and the data contract documented from source; community-doc *contents* (concurrent) intentionally out of scope.
**Unverified Areas:** `.github/*` file contents; `CHANGELOG/CODE_OF_CONDUCT/SECURITY` contents; git remote URL; build-time prerender behaviour of `/` (INFERRED); Mongoose `require:` semantics (INFERRED).
**Known Limitations:** Repository was changing during discovery (parallel agents); re-run a structural pass after the batch lands.

### 2026-10-07 — VERIFICATION_REFRESH (settings-vault + batch closeout)

```text
Change:
Re-synced 6 stale claims left by the capped PRI agent + registered the
settings-vault feature (new structural surface).

Classification:
UPDATED

Updated:
- §4 tree (.env.example contents, .gitignore whitelist, AGENTS.md generated file)
- §4.2 git-status block (new source files, CHANGELOG modified, .vscode committable)
- §6 .gitignore entry (whitelist lines 44-48) + README entry (drift RESOLVED)
- §7 new /settings/env route; §8 API route table (was "None"); §9 vault module
- §10 EnvSettingsPage + EnvVarManager rows ("no client components" corrected)
- §13.6 env table (SETTINGS_ENCRYPTION_KEY) + .env.example exists; §13.7; §14 scripts
- §22: #1 RESOLVED, #5 RESOLVED, #9 replaced (CI exists) + #10 no-tests, new #9 auth-gating warning

Verification:
PARTIAL — new-file claims source-read; tsc/eslint exit 0; dev-server E2E
(index→/home→/settings/env→API POST/masked-GET/DELETE) all green 2026-10-07.
LFI line refs unaffected (SectionRenderer edit changed no line counts).
OUTSTANDING: LFI has no settings-vault flow yet (paths: settings page render,
vault encrypt/decrypt, masked API) — recommended next LFI pass.
```

### 2026-10-07 — VERIFICATION_REFRESH #2 (NextAuth + UserDev dashboard)

```text
Change:
Auth (NextAuth v4.24.15 credentials) + UserDev dashboard; env page moved
/app/settings/env → /app/dashboard/environment; proxy.ts replaces middleware.ts.

Classification:
UPDATED

Updated:
- §4 tree + §4.2 manifest (auth/dashboard files, move note)
- §7 routes (/login, /dashboard, /dashboard/environment; /settings/env marked MOVED)
- §8 API note (gated by proxy.ts); §9 Auth module; §10 component rows (3 client)
- §13.6 env table (AUTH_SECRET/ADMIN_EMAIL/ADMIN_PASSWORD_HASH + \$ escape rule)
- §22 #9 RESOLVED (proxy gating)

Verification:
FULL E2E 2026-10-07 — /dashboard → 307 /login?callbackUrl=; API → 401;
login compare=true, session cookie issued; authed /dashboard 200 + stats,
/dashboard/environment 200 + form, API 200. tsc + eslint exit 0.
Root cause log: Next.js @next/env expands $VAR (single quotes do NOT protect);
bcrypt hashes must escape `$` as `\$` — verified against bundled source.
```
