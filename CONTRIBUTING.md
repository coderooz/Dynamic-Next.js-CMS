# Contributing to Dynamic Next.js CMS

Thanks for your interest in contributing! 🎉 This is a solo-maintained open-source starter, so contributions — bug reports, docs, and new components — are especially welcome.

Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md) before participating.

## Ways to contribute

- **Report bugs** — open a [bug report](https://github.com/coderooz/Dynamic-Next.js-CMS/issues/new?template=bug_report.yml).
- **Suggest features** — open a [feature request](https://github.com/coderooz/Dynamic-Next.js-CMS/issues/new?template=feature_request.yml).
- **Improve documentation** — fix typos, clarify setup steps, add examples.
- **Add new components** — create reusable UI blocks under `components/dynamic/` and register them in `SectionRenderer.tsx`.
- **Fix issues** — pick an issue labelled `bug` or `enhancement` and submit a PR.

## Getting started

1. **Fork** the repository and clone your fork:

   ```bash
   git clone https://github.com/<your-username>/Dynamic-Next.js-CMS.git
   cd Dynamic-Next.js-CMS
   ```

2. **Install dependencies** (Node.js **20.9+** required; **Node 22 LTS** recommended):

   ```bash
   npm install
   ```

3. **Configure environment** — create a `.env.local` in the project root:

   ```env
   MONGO_URI=mongodb://localhost:27017/dynamicNextjs
   # Optional: overrides the DB name in the URI
   MONGO_DB_NAME=dynamicNextjs
   ```

4. **Run the dev server**:

   ```bash
   npm run dev
   ```

5. Create a page document in your MongoDB `pages` collection (see the schema example in the [README](README.md)), then open `http://localhost:3000`.

> **Note:** an `npm run seed` script is not available yet — it is tracked in the issue tracker. Until then, insert a document manually via `mongosh` or MongoDB Compass.

## Branch and commit conventions

- Branch from `main`: `feat/<short-description>`, `fix/<short-description>`, or `docs/<short-description>`.
- Use [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): message`
  - Examples: `feat(renderer): add CTA section`, `fix(db): prevent connection reuse in dev`, `docs(readme): update setup steps`.

## Pull request process

1. For **large changes, open an issue or discussion first** so we can agree on the approach.
2. Keep PRs focused — one concern per PR.
3. Make sure the following passes before requesting review:

   ```bash
   npm run lint
   npm run typecheck
   npm run build
   ```

4. Fill out the PR template (summary, type of change, checklist).
5. Link the related issue (`Closes #123`).
6. Be responsive to review feedback.

### PR checklist

- [ ] Tests added/updated if applicable
- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] Docs updated if behaviour changed
- [ ] No `console.log` leftovers

## Style notes

- **TypeScript strict** — no `any` unless truly unavoidable; prefer typed interfaces from `types/`.
- **Tailwind CSS v4** — utility-first classes; keep component styles consistent with `Hero` and `FeatureGrid`.
- **ESLint config is the source of truth** — `eslint.config.mjs` governs lint rules; don't disable rules locally without discussion.
- Prefer **Server Components**; add `'use client'` only when the component needs interactivity.
- Match the existing file/folder conventions (`components/dynamic/`, `lib/`, `models/`, `types/`).

## Reporting bugs

Use the **Bug report** issue template and include reproduction steps, expected vs. actual behaviour, and your environment (OS, Node version, package manager, browser).

**For security vulnerabilities, do not open a public issue** — see [SECURITY.md](SECURITY.md) for private reporting instructions.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
