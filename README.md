<div align="center">

# ⚡ Veloboard

**A high-performance, fullstack Agile Kanban board & workspace management platform.**

Built for engineering teams that demand speed, fluid drag-and-drop interactions, strict WIP limits, and end-to-end type safety.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Runtime-Bun-fbf0df?style=flat-square&logo=bun&logoColor=black)](https://bun.sh/)
[![TanStack Start](https://img.shields.io/badge/Frontend-TanStack%20Start-FF4154?style=flat-square&logo=react&logoColor=white)](https://tanstack.com/start)
[![Elysia](https://img.shields.io/badge/Backend-ElysiaJS-ff4081?style=flat-square&logo=elysia&logoColor=white)](https://elysiajs.com/)
[![Drizzle ORM](https://img.shields.io/badge/ORM-Drizzle-C5F74F?style=flat-square&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_18-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Ultracite / Biome](https://img.shields.io/badge/Linter-Biome%20%2F%20Ultracite-60A5FA?style=flat-square&logo=biome&logoColor=white)](https://biomejs.dev/)
[![Nx Monorepo](https://img.shields.io/badge/Monorepo-Nx-143055?style=flat-square&logo=nx&logoColor=white)](https://nx.dev/)

<br />

### 📸 Application Preview

<p align="center">
  <img src="./docs/screenshots/board-detail.png" alt="Veloboard Real-Time Kanban Board Preview" width="100%" style="border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.12);" />
</p>

<br />

| **Interactive Landing Page** | **Workspace & Sprint Dashboard** |
| :---: | :---: |
| <img src="./docs/screenshots/home.png" alt="Veloboard Landing Page" width="100%" style="border-radius: 8px;" /> | <img src="./docs/screenshots/dashboard.png" alt="Veloboard Dashboard" width="100%" style="border-radius: 8px;" /> |
| **Authentication & Onboarding** | **High-Velocity Kanban Board** |
| <img src="./docs/screenshots/login.png" alt="Veloboard Auth" width="100%" style="border-radius: 8px;" /> | <img src="./docs/screenshots/board-detail.png" alt="Veloboard Board Detail" width="100%" style="border-radius: 8px;" /> |

</div>

---

## 🌟 Key Features

- 🏎️ **Lexorank Drag-and-Drop** — Instantaneous column and card reordering powered by `@dnd-kit` and Lexorank fractional indexing for $O(1)$ database re-ranking without cascade updates.
- 🚧 **WIP (Work-In-Progress) Limits** — Configurable column capacity constraints with clear visual status indicators and boundary warnings.
- 🏢 **Multi-Workspace & Role-Based Access** — Organize projects across workspaces with granular access roles (`owner`, `admin`, `member`, `viewer`) and board archiving.
- 📝 **Rich Task Management** — Cards feature multi-tier priorities (`urgent`, `high`, `medium`, `low`), due dates, assignees, markdown descriptions, checklists with live progress tracking, and audit activity logs.
- ⚡ **Command Center & Keyboard Navigation** — Global Quick-Jump command palette (`⌘K` / `Ctrl+K`), custom hotkeys modal (`?`), and agile filters (priority, assignee, keyword search).
- 🔒 **Secure Authentication** — Cookie-based session authentication powered by Better-Auth with PostgreSQL persistence.
- 🌐 **End-to-End Type Safety** — Zero-boilerplate typed API communication from Elysia to TanStack Query via oRPC and Zod validation.
- 🐳 **Docker-Ready Architecture** — Multi-stage Bun containerization for web and API services with PostgreSQL 18 orchestration.

---

## 🏗️ Architecture & Monorepo Structure

Veloboard is organized as an **Nx-orchestrated PNPM monorepo** with shared configuration, UI components, and domain packages:

```
veloboard/
├── apps/
│   ├── web/               # TanStack Start SSR + TanStack Router frontend
│   └── server/            # Elysia + oRPC high-performance HTTP/API server
├── packages/
│   ├── api/               # Business routers, procedures, Lexorank logic & schemas
│   ├── auth/              # Better-Auth integration and auth client/server logic
│   ├── config/            # Shared TypeScript, Biome & build configs
│   ├── db/                # Drizzle ORM schema, migrations & database client
│   ├── env/               # Runtime environment validation (@t3-oss/env-core + Zod)
│   └── ui/                # Shared Radix UI primitives, design tokens & styling
├── docker-compose.yml     # Containerized fullstack stack + Postgres 18
├── nx.json                # Nx task pipeline and caching rules
└── package.json           # Workspace scripts and catalog dependencies
```

### Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Runtime** | [Bun](https://bun.sh/) | Fast JavaScript/TypeScript runtime & package runner |
| **Frontend** | [TanStack Start](https://tanstack.com/start) / React 19 | SSR-capable React application framework with type-safe routing |
| **Backend** | [Elysia](https://elysiajs.com/) + [oRPC](https://orpc.unnoq.com/) | High-throughput, end-to-end typed RPC endpoints + OpenAPI specs |
| **Database & ORM** | [PostgreSQL 18](https://www.postgresql.org/) + [Drizzle ORM](https://orm.drizzle.team/) | Relational storage with schema-as-code & type-safe queries |
| **Auth** | [Better-Auth](https://better-auth.com/) | Complete authentication & session management |
| **Styling & UI** | [Tailwind CSS v4](https://tailwindcss.com/) + Radix UI Primitives | Modern utility styling with dark/light themes via `next-themes` |
| **Drag & Drop** | [@dnd-kit](https://dndkit.com/) | Accessible, fluid touch & pointer drag-and-drop toolkit |
| **Monorepo & Tooling**| [Nx](https://nx.dev/) + [Ultracite](https://github.com/biomejs/biome) + [Vitest](https://vitest.dev/) | Task graph execution, fast linting/formatting, and unit testing |

---

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh/) `v1.2+` (recommended) or [Node.js](https://nodejs.org/) `v20+`
- [pnpm](https://pnpm.io/) `v10+`
- [Docker](https://www.docker.com/) (for PostgreSQL database)

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/your-username/veloboard.git
cd veloboard
pnpm install
```

### 2. Configure Environment Variables

Create `.env` files for both the server and web applications:

#### **`apps/server/.env`**
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://postgres:password@localhost:5433/veloboard
BETTER_AUTH_SECRET=your-super-secret-key-at-least-32-characters-long
BETTER_AUTH_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3001
```

#### **`apps/web/.env`**
```env
VITE_SERVER_URL=http://localhost:3000
```

### 3. Spin up PostgreSQL Database

Start the bundled PostgreSQL 18 container via Docker:

```bash
pnpm run db:start
```

Push the Drizzle schema to your database:

```bash
pnpm run db:push
```

### 4. Run Development Servers

Start all applications (Web + Server) concurrently:

```bash
pnpm run dev
```

The apps will be available at:
- 🌐 **Web Application:** [http://localhost:3001](http://localhost:3001)
- 🔌 **API Server:** [http://localhost:3000](http://localhost:3000)
- 📖 **OpenAPI Specs:** [http://localhost:3000/openapi](http://localhost:3000/openapi)

---

## 📜 Available Scripts

| Category | Command | Description |
| :--- | :--- | :--- |
| **Development** | `pnpm run dev` | Start web and server apps in parallel with hot reload |
| | `pnpm run dev:web` | Start only the TanStack Start frontend app |
| | `pnpm run dev:server` | Start only the Elysia backend API server |
| **Database** | `pnpm run db:start` | Start the local Postgres 18 Docker container in background |
| | `pnpm run db:stop` | Stop the Postgres Docker container |
| | `pnpm run db:push` | Push schema changes directly to PostgreSQL |
| | `pnpm run db:generate` | Generate Drizzle migration files |
| | `pnpm run db:migrate` | Apply pending database migrations |
| | `pnpm run db:studio` | Launch Drizzle Studio web GUI |
| **Quality & Tests** | `pnpm run check` | Run Ultracite / Biome linter and formatter verification |
| | `pnpm run fix` | Automatically autofix linting and formatting issues |
| | `pnpm run check-types`| Type-check all workspace projects with `tsc` |
| | `pnpm run test` | Run unit & integration tests with Vitest |
| | `pnpm run test:watch` | Run Vitest in interactive watch mode |
| **Docker** | `pnpm run docker:up` | Build & run the entire production stack in Docker |
| | `pnpm run docker:down` | Stop all Docker containers |
| | `pnpm run docker:logs` | Follow live container logs |

---

## 🎨 Shared UI Components

Shared primitives and components live in `packages/ui`:

```tsx
import { Button } from "@veloboard/ui/components/button";
import { Dialog, DialogContent, DialogHeader } from "@veloboard/ui/components/dialog";
import { Badge } from "@veloboard/ui/components/badge";
```

To add new shadcn primitives to the shared UI package:

```bash
npx shadcn@latest add dialog dropdown-menu tooltip -c packages/ui
```

---

## 🐳 Docker Deployment

To build and run the complete multi-service production stack in Docker:

```bash
# Build images and start services in background
pnpm run docker:up

# View logs
pnpm run docker:logs

# Shut down services
pnpm run docker:down
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
