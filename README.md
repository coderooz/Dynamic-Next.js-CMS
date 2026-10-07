# Dynamic Next.js CMS (Server-Driven UI)

<div align="center">

[![CI](https://github.com/coderooz/Dynamic-Next.js-CMS/actions/workflows/ci.yml/badge.svg)](https://github.com/coderooz/Dynamic-Next.js-CMS/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Contributions Welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg)](CONTRIBUTING.md)

</div>

This project is a **Server-Driven UI** starter built with **Next.js 16 (App Router)**, **MongoDB**, and **Tailwind CSS**. It allows you to define page layouts and content dynamically via a database without redeploying code.

The application fetches page configuration (metadata, layout order, component props) from MongoDB and maps them to React Server Components at runtime.

## 🚀 Features

* **Database-Driven Routing**: Pages are generated based on `slugs` stored in MongoDB.
* **Dynamic Layouts**: The `sections` array in the database determines which components render and in what order.
* **Component Mapping**: Automatically maps database strings (e.g., `"Hero"`) to React components.
* **Incremental Static Regeneration (ISR)**: Pages are cached and revalidated every 10 seconds (configurable).
* **TypeScript Support**: Fully typed database schemas and component interfaces.
* **Tailwind CSS**: Utility-first styling for the `Hero` and `FeatureGrid` components.

---

## 🛠️ Tech Stack

* **Framework**: Next.js 16 (App Router)
* **Database**: MongoDB (Mongoose ODM)
* **Styling**: Tailwind CSS
* **Language**: TypeScript

---

## 📂 Project Structure

```text
├── app/
│   ├── [slug]/page.tsx      # Dynamic route: Fetches data & renders sections
│   └── page.tsx             # Home/Index: Lists all available database pages
├── components/
│   ├── dynamic/             # Reusable UI Blocks (Hero, FeatureGrid)
│   └── SectionRenderer.tsx  # Maps DB "component" strings to React components
├── lib/
│   └── db.ts                # Singleton MongoDB connection handler
├── models/
│   └── Model.ts             # Mongoose Schema definition
├── types/
│   └── Models.ts            # TypeScript interfaces (MetaProps, SectionProps)
└── .env.local               # Environment variables

```

---

## Database Schema

The application uses a single collection (default: `pages`) where each document represents a page.

**Model Definition (`models/Model.ts`):**

```json
{
  "slug": "home",
  "meta": {
    "title": "Home Page",
    "description": "Welcome to our dynamic site"
  },
  "sections": [
    {
      "component": "Hero",
      "props": {
        "title": "Dynamic Hero",
        "subtitle": "Controlled by DB",
        "align": "center"
      }
    },
    {
      "component": "FeatureGrid",
      "props": {
        "columns": 3,
        "items": [
          { "title": "Feature 1", "description": "..." }
        ]
      }
    }
  ]
}

```

---

## ⚡ Getting Started

### 1. Prerequisites

* **Node.js 20.9+** installed (Next.js 16 requirement) — **Node.js 22 LTS** recommended.
* A MongoDB instance (Local or Atlas).

### 2. Environment Setup

Create a `.env.local` file in the root directory:

```env
MONGO_URI=mongodb://localhost:27017/dynamicNextjs
# Optional: Overrides the DB name in the URI
MONGO_DB_NAME=dynamicNextjs

```

See `.env.example` for the full template, including `SETTINGS_ENCRYPTION_KEY`
(encrypted settings vault) and the dashboard admin login (`AUTH_SECRET`,
`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` — escape `$` as `\$` in the bcrypt hash).

### 3. Install Dependencies

```bash
npm install
```

### 4. Running the Project

Run the development server:

```bash
npm run dev
```

* **Home Page (`/`)**: Displays a list of all pages found in the database.
* **Dynamic Pages (`/[slug]`)**: Renders the specific layout defined in the database for that slug.
* **UserDev Dashboard (`/dashboard`)**: Sign in with the admin credentials from
  `.env.local` to see site stats and manage runtime API keys under
  **Environment** — stored encrypted, live without redeploys.

> **Seeding:** there is no `npm run seed` script yet (tracked in the issue
> tracker). Until it lands, insert a page document manually — e.g. with
> `mongosh` or MongoDB Compass — using the schema shape shown in
> [Database Schema](#database-schema) above. If the home page shows
> *"No Pages Found"*, your database is empty or `MONGO_URI` is wrong.

---

## 🧩 Adding New Components

To extend the CMS with new UI blocks:

1. **Create the Component**:
Create `components/dynamic/MyNewBlock.tsx`.
2. **Register the Component**:
Import the component in `components/SectionRenderer.tsx` and add it to the `COMPONENT_MAP`:

```tsx
import MyNewBlock from './dynamic/MyNewBlock';

const COMPONENT_MAP = {
  Hero,
  FeatureGrid,
  MyNewBlock, // <-- Register here
};

```

3. **Update Database**:
Add a section to your MongoDB document with `component: "MyNewBlock"`.

---

## ⚙️ Configuration

* **Revalidation**: The `revalidate` constant in `app/[slug]/page.tsx` controls ISR timing (default: `10` seconds).
* **DB Connection**: `lib/db.ts` handles connection caching to prevent exhausting connections during hot-reloads in development.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines and setup, and note that this project follows a [Code of Conduct](CODE_OF_CONDUCT.md).

## 🔒 Security

Please report security vulnerabilities **privately** — see [SECURITY.md](SECURITY.md). Do not open public issues for security reports.

## 📖 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a list of notable changes.

## ✨ Community

If you find this starter useful, you can support the maintainer on [Buy Me a Coffee](https://buymeacoffee.com/coderooz).
