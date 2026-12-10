# GRUPOJAVAL Elections API

REST API to manage the mandatory, semiannual elections of GRUPOJAVAL's internal committees.

> **Academic scope:** there is no authentication, and votes are not secret. Do not expose this API to the internet or load real personal data.

## Stack

| Concern    | Choice                         |
| ---------- | ------------------------------ |
| Runtime    | Node.js, TypeScript (ESM), tsx |
| HTTP       | Express 5, helmet, cors        |
| Database   | MariaDB (`utf8mb4`, InnoDB)    |
| Data layer | Knex + mysql2                  |
| Validation | Zod 4                          |
| Packages   | pnpm                           |

## Getting started

Run every command from `backend/`.

### 1. Install

```bash
pnpm install
```

### 2. Database

Use your existing MariaDB container, or start one (example for local development only):

```bash
docker run -d --name grupojaval-db -p 127.0.0.1:3306:3306 \
  -e MARIADB_ROOT_PASSWORD=change-me \
  -e MARIADB_DATABASE=grupojaval_elections \
  mariadb:11 --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci
```

If the database does not exist yet:

```sql
CREATE DATABASE grupojaval_elections CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Environment

Create `backend/.env` and never commit it:

```bash
PORT=3000
# CORS_ORIGIN=http://localhost:5173
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=change-me
DB_NAME=grupojaval_elections
```

The configuration is validated on startup; the process exits if it is invalid.

### 4. Migrate, seed, run

```bash
pnpm migrate:latest
pnpm seed:run
pnpm dev
curl http://localhost:3000/api/v1/health   # {"status":"ok"}
```

| Script            | Purpose                              |
| ----------------- | ------------------------------------ |
| `pnpm dev`        | Start the API in watch mode          |
| `pnpm typecheck`  | Type check (`tsx` does not do it)    |
| `pnpm migrate:latest` | Apply pending migrations             |
| `pnpm seed:run`    | **Delete all data** and load samples |

### Seed data

- 30 fictional employees, DNI `90000001` to `90000030`.
- 3 elections, relative to the day the seed runs: closed (7 days ago), open (today), draft (in 7 days).
- 3 candidates per election, 3 proposals each.
- No votes.

IDs are not reset when you seed again, so list the resources to find the current ones.

## Project structure

```text
src/
  app.ts            # middlewares and routers
  server.ts         # startup and graceful shutdown
  config/env.ts
  database/         # knex.ts, migrations/, seeds/
  modules/
    employees/
    elections/
    candidates/
    voting/
    results/
  shared/
    errors/         # AppError hierarchy
    middlewares/    # error handler
    schemas/
    utils/
```

Each module uses the same layers:

| File              | Responsibility                       |
| ----------------- | ------------------------------------ |
| `*.routes.ts`     | URL mapping                          |
| `*.controller.ts` | Input parsing and HTTP response      |
| `*.service.ts`    | Business rules and transactions      |
| `*.repository.ts` | SQL only; `snake_case` mapping       |
| `*.schema.ts`     | Zod input schemas                    |
| `*.types.ts`      | Domain types                         |

## Data model

| Table        | Key constraints                                                    |
| ------------ | ------------------------------------------------------------------ |
| `employees`  | `UNIQUE (dni)`                                                     |
| `elections`  | `end_time > start_time`, `period_end >= period_start`              |
| `candidates` | `UNIQUE (election_id, slogan)`, `UNIQUE (id, election_id)`         |
| `proposals`  | Cascade delete with its candidate                                  |
| `votes`      | `UNIQUE (employee_id, election_id)`, composite FK to `candidates`  |

## Business rules

### Election lifecycle

Stored `status` is `DRAFT`, `PUBLISHED` or `CANCELLED`. The API also returns a computed `phase`:

| Phase       | Meaning                       |
| ----------- | ----------------------------- |
| `DRAFT`     | Editable                      |
| `SCHEDULED` | Published, not started        |
| `OPEN`      | Published, accepting votes    |
| `CLOSED`    | Published, window is over     |
| `CANCELLED` | Cancelled                     |

- Voting happens on a single day, in `America/Lima` time. Start is inclusive, end is exclusive.
- Only drafts can be edited or published, including their candidates.
- Publishing requires 2 to 5 candidates with at least 3 proposals each.
- Closed or cancelled elections cannot be cancelled.

### Voting and results

- One vote per employee per election, guaranteed by a unique constraint.
- The candidate must belong to the election.
- Results are available only in the `CLOSED` phase.
- Turnout is calculated against the **current** number of employees.
- Slogan uniqueness ignores case and accents (database collation).

## API

Base path: `/api/v1`. All bodies are JSON.

| Method           | Path                                             | Description            |
| ---------------- | ------------------------------------------------ | ---------------------- |
| GET              | `/health`                                        | Health check           |
| GET, POST        | `/employees`                                     | List, create           |
| GET, PUT, DELETE | `/employees/:id`                                 | Read, replace, delete  |
| GET, POST        | `/elections`                                     | List, create           |
| GET, PUT         | `/elections/:id`                                 | Read, replace          |
| POST             | `/elections/:id/publish`                         | Publish a draft        |
| POST             | `/elections/:id/cancel`                          | Cancel                 |
| GET, POST        | `/elections/:electionId/candidates`              | List, create           |
| PUT, DELETE      | `/elections/:electionId/candidates/:candidateId` | Replace, delete        |
| GET              | `/elections/:electionId/results`                 | Results                |
| POST             | `/voting/eligibility`                            | Check if a DNI can vote |
| POST             | `/voting/votes`                                  | Cast a vote            |

`GET /employees` accepts `page` (default 1), `pageSize` (default 20, max 100) and `search`.
It returns `{ data, page, pageSize, total }`.

### Request bodies

Employee:

```json
{
  "dni": "90000100",
  "firstName": "Ana",
  "lastName": "Test",
  "gender": "F",
  "birthDate": "1995-04-20",
  "contractType": "DIRECT"
}
```

`gender`: `M` | `F`. `contractType`: `DIRECT` | `THIRD_PARTY`.

Election:

```json
{
  "title": "Sports Committee",
  "objective": "Elect representatives",
  "votingDate": "2027-03-15",
  "startTime": "08:00",
  "endTime": "17:00",
  "periodStart": "2027-04-01",
  "periodEnd": "2027-09-30"
}
```

Candidate (3 to 20 proposals):

```json
{
  "name": "Team 1",
  "slogan": "Better together",
  "proposals": ["Proposal 1", "Proposal 2", "Proposal 3"]
}
```

Voting (`candidateId` is only sent to `/voting/votes`):

```json
{ "dni": "90000001", "electionId": 2, "candidateId": 4 }
```

### Errors

Errors return `message`, plus `details` for validation failures.

| Status | Meaning                                         |
| ------ | ----------------------------------------------- |
| 400    | Invalid input                                   |
| 404    | Resource not found                              |
| 409    | Business rule or uniqueness conflict            |
| 500    | Unexpected error (no internals are exposed)     |

## Known limitations

- Anyone who knows a DNI can vote on behalf of that employee.
- Administrative endpoints are public.
- `votes` links each employee to a candidate.
- There is no rate limiting.
- There are no automated tests yet.