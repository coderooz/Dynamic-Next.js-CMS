# Dynamic Next.js CMS (Server-Driven UI)

This project is a **Server-Driven UI** starter built with **Next.js 15 (App Router)**, **MongoDB**, and **Tailwind CSS**. It allows you to define page layouts and content dynamically via a database without redeploying code.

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

* **Framework**: Next.js 15 (App Router)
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

* Node.js 18+ installed.
* A MongoDB instance (Local or Atlas).

### 2. Environment Setup

Create a `.env.local` file in the root directory:

```env
MONGO_URI=mongodb://localhost:27017/dynamicNextjs
# Optional: Overrides the DB name in the URI
MONGO_DB_NAME=dynamicNextjs 

```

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

1. **Update Database**:
Add a section to your MongoDB document with `component: "MyNewBlock"`.

---

## ⚙️ Configuration

* **Revalidation**: The `revalidate` constant in `app/[slug]/page.tsx` controls ISR timing (default: `10` seconds).
* **DB Connection**: `lib/db.ts` handles connection caching to prevent exhausting connections during hot-reloads in development.
