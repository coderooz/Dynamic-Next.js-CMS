# Block Composer Plan — Tailblocks-style page builder for Dynamic-CMS

**Plan ID:** PLAN_BLOCK_COMPOSER_20261007
**Date:** 2026-10-07
**Status:** Draft (planning only — no code)
**Author:** OpenCode (for Ranit Saha / Coderooz)
**Tracks:** GitHub issues #5 (admin editor), #7 (component library), #4 (loading/error states)

---

## 1. Goal

Give the CMS a **block composer** inside the UserDev dashboard where a page is
built by stacking **pre-built blocks one after another** — the Tailblocks
model (gallery of ready-made sections: heroes, feature grids, CTAs,
testimonials, pricing, FAQs, footers) applied to our database-driven pages.

Explicitly **not** building a pixel-level drag-and-drop canvas in v1. Adding,
reordering (up/down, later true drag-and-drop), editing props, and deleting
blocks through a sidebar + canvas + inspector layout is the target UX.

---

## 2. What we steal from the Iterable article

| Iterable concept | Our mapping |
|---|---|
| **Settings tab** (page-wide defaults: width, bg, font) | Extend page doc with a `theme` object (container width, bg, font) — `layout` field already exists, formalize it |
| **Rows** (12-col horizontal structure) | v1: skip rows — our blocks are full-width sections. Revisit only if multi-column-inside-block is needed (FeatureGrid `columns` already covers the common case) |
| **Content blocks** (15 types, each with own settings) | **Block registry** (see §4): every block declares its prop schema + defaults |
| **Sidebar palette + design canvas + Content tab** | Composer layout: left = block gallery, center = stacked live canvas, right = inspector form for the selected block |
| **Saved rows / reusable content** | **Presets**: save any configured section as a named preset, insert into any page |
| **Mobile design mode / visibility toggles** | v1: preview-width switcher (desktop/tablet/mobile). Per-block hide-on-mobile deferred to v2 (`hiddenOn` field) |
| **Dynamic content (merge tags)** | Out of scope — our props are static JSON. Revisit if personalization is ever needed |

---

## 3. Current foundation (already in repo — reuse, don't rebuild)

- `sections[]` on the page doc: `{ component, props, varient }` — this **is**
  the block list. Only addition needed: a stable `id` per section (for
  selection + reorder without index bugs).
- `SectionRenderer` + `COMPONENT_MAP` — block dispatch with an
  unknown-component fallback. Keep; registry (§4) feeds it.
- `UserDev dashboard` (`/dashboard`, NextAuth-gated via `proxy.ts`) — the
  composer lives here, auth already solved.
- ISR (`revalidate = 10`) — publishing = save doc; pages refresh within seconds.

---

## 4. New concept: the block registry

Single source of truth at `lib/blocks/registry.ts`:

```ts
interface BlockField {
  name: string; label: string;
  type: "text" | "textarea" | "number" | "select" | "color" | "image" | "list";
  options?: string[];        // for select
  itemSchema?: BlockField[]; // for list (e.g. FeatureGrid items)
  default: unknown;
}
interface BlockDefinition {
  component: string;         // key in COMPONENT_MAP (must match)
  title: string;             // "Hero — centered"
  category: string;          // hero | features | cta | social-proof | pricing | faq | footer | ...
  description: string;
  defaultProps: Record<string, unknown>;
  fields: BlockField[];      // drives the inspector form
}
```

Rules:
- Every entry in `COMPONENT_MAP` **must** have a registry entry (CI check:
  a unit test asserting 1:1 correspondence — cheap, high value).
- Adding a block = new component + registry entry + (later) preset. No
  composer code changes — the gallery and inspector render from the registry.

---

## 5. Data-model changes

1. **Section `id`**: `sections[].id` (nanoid on insert). Migration: backfill
   existing docs once via script; new inserts always carry ids.
2. **`theme` object on page** (Iterable "Settings tab"): `{ containerWidth,
   background, font }` with sane defaults; consumed by `[slug]` wrapper.
3. **Draft/publish**: `draftSections` + `theme` draft twin. Composer edits the
   draft; **Publish** copies draft → live. Preview renders the draft.
4. **`presets` collection** (or embedded array): `{ name, component, props,
   varient, thumbnail? }` — the "saved rows" feature.

---

## 6. Composer UI (`/dashboard/pages/[slug]/compose`)

Client component (`"use client"`, like `EnvVarManager`) with `useReducer`
state `{ sections, selectedId, dirty }`:

- **Left — Block gallery**: registry grouped by category (Tailblocks-style
  cards). Click **+ Add** appends the block with `defaultProps`. Search box.
- **Center — Canvas**: the page's real blocks rendered top-to-bottom using the
  **actual block components** (same code as production — what you see is what
  ships). Each block gets a hover toolbar: ↑ ↓ duplicate delete. Selected
  block highlighted.
- **Right — Inspector**: schema-generated form from the block's `fields`
  (text/textarea/number/select/color/image-URL + list editor for `items[]`).
  Edits update reducer state; **Save draft** persists.
- **Top bar**: page slug, dirty indicator, **Save draft**, **Preview**,
  **Publish**, **View live**.
- **Preview**: side-by-side width switcher (desktop 1280 / tablet 768 / mobile
  375) rendering the draft via a preview route (`/preview/[slug]` reading
  `draftSections`, `no-store`, dashboard-gated).
- **v2 only**: true drag-and-drop reorder (`@dnd-kit/sortable`), undo/redo
  (reducer history), keyboard shortcuts, per-block mobile visibility.

New API (all under existing `/api` + proxy gating):
- `GET /api/pages/[slug]` (page + draft), `PUT /api/pages/[slug]`
  (full `draftSections`+`theme` replace, Zod-validated: `component` must be a
  registered key), `POST /api/pages/[slug]/publish` (draft → live).
- `GET/POST /api/presets`, `DELETE /api/presets/[id]`.

---

## 7. Block catalog (Tailblocks categories, phased)

- **Phase 0 (retrofit):** Hero (+ 2 variants: left-aligned, with image),
  FeatureGrid. Proves the registry + inspector with zero new design.
- **Phase 1:** CTA banner, Testimonials, Pricing table, FAQ accordion, Stats,
  Footer, Navbar — closes issue #7.
- **Phase 2+:** Gallery, Contact form (non-functional stub → issue), Newsletter
  signup, Logo cloud, Team, Blog teaser. Community-contributable thereafter
  (each block = 1 file + registry entry — ideal `good first issue` material).

---

## 8. Validation & safety

- **Zod** on PUT/publish: unknown `component` → 400 (never persist a block
  that can't render; the SectionRenderer fallback stays as last-resort UI).
- **Size guard**: cap sections per page (e.g. 50) and payload size.
- **Auth**: extend `proxy.ts` matcher to `/dashboard/pages/**` + new API
  paths (same pattern as settings — no new auth code).
- **ISR**: `revalidatePath`/`revalidateTag` on publish for instant live update
  instead of waiting out the 10s window.
- **Tests**: registry↔COMPONENT_MAP correspondence test; vault-style roundtrip
  test for draft→publish; E2E (dev-server + curl, established pattern) for
  gate → compose → publish → live render.

---

## 9. Phased delivery (maps to existing milestones)

| Phase | Scope | Milestone | Size |
|---|---|---|---|
| 0 | Registry + Hero/FeatureGrid retrofit + section `id` backfill + Zod on save | v0.1.0 | S |
| 1 | Composer v1: pages list, gallery add, up/down reorder, inspector forms, save draft, publish (no DnD, no preview route — preview = view-live after publish) | v0.2.0 (with #5) | M |
| 2 | Draft/preview split + `/preview/[slug]` + width switcher + `@dnd-kit` reorder + undo | v0.2.0 | M |
| 3 | Presets (save/insert), Phase-1 block catalog (#7), `theme` page settings | v0.2.0 / Backlog | M |
| 4 | Polish: mobile visibility flags, loading/error states for composer (#4), block thumbnails, docs | Backlog | S |

Recommended order note: do Phase 0 first even though it's invisible — it makes
every later phase additive and keeps `COMPONENT_MAP` from drifting.

---

## 10. Risks & mitigations

- **Server/client boundary**: canvas reuses real block components — blocks must
  stay server-safe (no client hooks inside block components; interactivity
  like FAQ accordion uses CSS or tiny client islands — decide per block).
- **Prop-schema drift**: registry is a second description of props — the
  correspondence test (§8) is the backstop; keep `defaultProps` as the single
  initializer.
- **Payload shape changes**: `id` backfill is one-way but additive (old code
  ignores unknown fields) — safe to roll forward.
- **Scope creep into email-style rows/columns**: explicitly deferred (§2) —
  revisit only with a concrete use case.

---

## 11. Acceptance criteria (for the eventual build)

- [ ] Non-technical user can assemble a page from ≥6 block types without
  touching MongoDB or code.
- [ ] Draft never affects the live page until Publish; Publish reflects live
  within one ISR window (or instantly via revalidation).
- [ ] Unknown/removed block types never white-screen a page (fallback UI).
- [ ] All composer routes + APIs require a session (curl-verified 307/401).
- [ ] `npm run lint` + `npm run typecheck` green; registry correspondence test green.

---

*Next step when approved: Phase 0 implementation (registry + retrofit + ids),
estimated as the smallest vertical slice that unlocks everything above.*
