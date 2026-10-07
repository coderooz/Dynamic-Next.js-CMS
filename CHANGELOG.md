# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Upgraded dependencies to current latest: Next.js 16.4.0, React 19.3.0, Mongoose 9.11.0, Tailwind CSS 4.3.3, TypeScript 6.0.3 (kept below 7.x — `typescript-eslint` does not support TS 7 yet, see `npx eslint .` failure on TS 7.0.2), ESLint 10.12.0, dotenv 18.0.6
- Fixed `SectionRenderer` component-map casts (`as unknown as`) surfaced by the stricter toolchain

## [0.1.0] - 2026-10-07

### Added

- UserDev dashboard (`/dashboard`): authenticated shell (sidebar, user email, sign-out)
  + Overview with live counts (pages, sections, env vars, last content update)
- NextAuth v4 admin auth (credentials + bcrypt, 7-day JWT): `/login`, proxy gating
  (`/dashboard/**` → login redirect, `/api/settings/**` → 401). Env page moved to
  `/dashboard/environment`
- Settings → Environment page (`/settings/env`) with encrypted vault (`env_vars`
  collection, AES-256-GCM via `SETTINGS_ENCRYPTION_KEY`): masked reads, UPPER_SNAKE_CASE
  validation, POST/GET/DELETE API. Only the MongoDB connection stays in `.env`.
- Local MongoDB wiring: `.env.example` template, `.env.local` (gitignored)

- Server-driven routing via `slug` lookups (`app/[slug]/page.tsx`)
- `SectionRenderer` component mapping database strings (e.g. `Hero`, `FeatureGrid`) to React components
- `Hero` and `FeatureGrid` dynamic UI blocks under `components/dynamic/`
- Home page listing all page documents found in MongoDB
- Incremental Static Regeneration (ISR) with 10-second revalidation
- Singleton MongoDB connection handler (`lib/db.ts`) to prevent connection exhaustion during hot reloads
- Mongoose schema/model (`models/Model.ts`) and TypeScript types (`types/Models.ts`) with strict types
- Tailwind CSS v4 styling setup
- GitHub issue templates (bug report, feature request), pull request template, and funding link
- Community health files: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`
- GitHub Actions CI (lint, typecheck, build)
- MIT license

[Unreleased]: https://github.com/coderooz/Dynamic-Next.js-CMS/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/coderooz/Dynamic-Next.js-CMS/releases/tag/v0.1.0
