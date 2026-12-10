# GRUPOJAVAL Election Management System

Web application to run the mandatory, semiannual elections of GRUPOJAVAL's internal committees.
Administrators manage employees and elections; employees vote with their DNI; results are shown once the voting window closes.

> **Academic project.** It runs on local development only. There is no authentication, and votes are **not secret**. Use fictional data only.

## Features

- Employee management (CRUD, search, pagination).
- Elections with a single voting day, a time window and a representation period.
- Up to 5 candidates per election, each with a slogan and at least 3 reference proposals.
- Voting by DNI: eligibility check, candidate selection, explicit confirmation.
- Results per election (votes, percentages, turnout, ties) on the home page.
- Participation lookup: search an employee by DNI to see in which elections they voted and for whom.

## Stack

| Layer    | Technology                                                                 |
| -------- | -------------------------------------------------------------------------- |
| Backend  | Node.js 22.22+, TypeScript, Express 5, Knex, mysql2, Zod                   |
| Database | MariaDB (`utf8mb4`, InnoDB)                                                |
| Frontend | React 19, Vite, Tailwind CSS 4, TanStack Query, React Hook Form, React Router |
| Tooling  | pnpm workspaces, ESLint, Vitest (backend, optional)                        |

## Repository layout

```text
.
├── backend/    # REST API (see backend/README.md)
├── frontend/   # React SPA
└── docs/
    └── er-diagram.mmd   # Mermaid entity relationship diagram
```

Both apps are organized by feature module (`employees`, `elections`, `candidates`, `voting`, `results`, `participation`).

## Requirements

- Node.js 22.22 or later
- pnpm
- MariaDB running locally (Docker is fine)

## Getting started

### 1. Install dependencies

From the repository root:

```bash
pnpm install
```

### 2. Database and backend

Create the database, configure `backend/.env`, then migrate and seed. The full steps, variables and scripts are in [backend/README.md](backend/README.md).

```bash
pnpm build:all
pnpm migrate:latest
pnpm seed:run
pnpm dev          # http://localhost:3000
```

### 3. Frontend

In another terminal:

```bash
pnpm dev:frontend          # http://localhost:5173
```

Vite proxies `/api` to `http://localhost:3000`, so no frontend configuration is needed.

## Application routes

| Route                                  | Purpose                                         |
| -------------------------------------- | ----------------------------------------------- |
| `/`                                    | Summary: counters, open votes, latest results   |
| `/employees`                           | Employee CRUD                                   |
| `/elections`                           | Create, edit, publish and cancel elections      |
| `/elections/:electionId/candidates`    | Manage candidates and proposals (drafts only)   |
| `/vote`, `/vote/:electionId`           | Voting flow                                     |
| `/participation`                       | Lookup of an employee's votes by DNI            |

## Data model

The relationship diagram is in [docs/er-diagram.mmd](docs/er-diagram.mmd). GitHub renders `.mmd` files directly; locally you can paste it into the [Mermaid Live Editor](https://mermaid.live).

| Table        | Purpose                                                  |
| ------------ | -------------------------------------------------------- |
| `employees`  | Personnel master data, unique DNI                        |
| `elections`  | Election schedule, period and status                     |
| `candidates` | Candidates of one election                               |
| `proposals`  | Reference proposals of a candidate                       |
| `votes`      | One vote per employee per election                       |

## Key business rules

- **Lifecycle:** stored status is `DRAFT`, `PUBLISHED` or `CANCELLED`. The API computes the phase (`DRAFT`, `SCHEDULED`, `OPEN`, `CLOSED`, `CANCELLED`) from the current time in `America/Lima`.
- **Voting window:** a single day; start is inclusive and end is exclusive.
- **Publishing:** requires 2 to 5 candidates with at least 3 proposals each. After that, the election and its candidates are read-only.
- **One vote per employee per election:** enforced by a unique constraint, so it holds under concurrent requests.
- **Candidate integrity:** a composite foreign key guarantees the candidate belongs to the election of the vote.
- **Results:** available only after the voting window closes.
- **The backend is the source of truth:** the frontend never decides whether voting is open.

## Demo tips

- The seed creates elections relative to the day it runs: closed (7 days ago), open (today) and draft (in 7 days). Run `pnpm db:seed` on the day of the presentation.
- `pnpm db:seed` **deletes all data**. It refuses to run when `NODE_ENV=production`.
- Seeded employees use DNIs `90000001` to `90000030`.

## Known limitations

- No authentication: anyone who knows a DNI can vote for that employee, and administrative endpoints are public.
- `votes` links each employee to a candidate, and the participation lookup exposes it. A secret-ballot design would separate participation from ballots.
- Turnout is computed against the current number of employees.
- No rate limiting.
- No production deployment setup (reverse proxy, TLS, secrets management).

## Scripts

| Location    | Command           | Purpose                              |
| ----------- | ----------------- | ------------------------------------ |
| `/` | `pnpm build:all`      | Type check and production build      |
| `/`  | `pnpm migrate:latest` | Apply migrations                 |
| `/`  | `pnpm seed:run`    | Reset and load sample data          |
| `/`  | `pnpm dev`        | API in watch mode                    |
| `/` | `pnpm dev:frontend`        | Vite dev server                      |
| `backend/`  | `pnpm typecheck`  | Type check                           |
| `frontend/` | `pnpm typecheck`  | Type check                           |