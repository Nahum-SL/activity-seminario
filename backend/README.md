# GRUPOJAVAL Election Management System

## 1. Project Overview

GRUPOJAVAL needs a web application to manage mandatory, semiannual
employee elections for its internal committees.

The application must allow administrators to:

-   Register and manage employees.
-   Create election processes with a defined voting date and time
    window.
-   Register up to five candidates for each election.
-   Store at least three reference proposals for each candidate.
-   Allow an eligible employee to cast one vote per election using their
    DNI.
-   Display election results.

This document describes the initial relational database design for a
small academic project. It intentionally uses a straightforward schema
that can be implemented with **MariaDB/MySQL**, **Node.js**, and
**Express**.

## 2. Technology Assumptions

  Concern           Choice
  ----------------- ---------------------------------------
  Database          MariaDB (or compatible MySQL version)
  Backend           Node.js + Express
  Database driver   `mysql2/promise`
  Frontend          React + Vite, or static HTML
  SQL approach      Parameterized SQL queries
  Character set     `utf8mb4`

The schema uses InnoDB tables so that foreign keys and transactions are
available.

## 3. Scope and Business Rules

### 3.1 Elections

1.  An election has a title, objective, creation timestamp, voting date,
    start time, end time, and the committee's representation period.
2.  Voting is available on **one calendar day only**.
3.  The start and end timestamps must belong to the election date.
4.  The end timestamp must be later than the start timestamp.
5.  An election can have one of the following administrative statuses:
    -   `DRAFT`: being configured; not available for voting.
    -   `PUBLISHED`: published and potentially available for voting.
    -   `CANCELLED`: cancelled by an administrator.
    -   `COMPLETED`: closed after the voting period.
6.  `PUBLISHED` alone does not make voting available. The backend must
    also verify the current server time against `starts_at` and
    `ends_at`.

### 3.2 Candidates and Proposals

1.  Each candidate belongs to exactly one election.
2.  An election can have no more than five candidates.
3.  Each candidate must have a name and slogan.
4.  Each candidate must have at least three proposals when the
    candidate/election is considered ready for publication.
5.  Proposals are reference information. They do not participate in vote
    counting.

The maximum-candidate and minimum-proposal rules require
application-level validation and transactional handling. A normal
row-level `CHECK` constraint cannot safely count related rows.

### 3.3 Employees

1.  Each employee has a unique DNI.
2.  DNI is stored as `CHAR(8)`, not as an integer, to preserve leading
    zeroes.
3.  Contract type is either `DIRECT` or `THIRD_PARTY`.
4.  Gender is represented as `M` or `F` for this academic specification.
    Expand this domain if the actual business requirements require
    additional values.

### 3.4 Votes

1.  A vote belongs to one employee, one election, and one candidate.
2.  An employee can cast **at most one vote per election**.
3.  The selected candidate must belong to the same election as the vote.
4.  A vote can only be inserted while the election is published and
    within its voting time window.
5.  Vote insertion must be atomic. The database unique constraint is the
    final protection against duplicate submissions, including concurrent
    requests.

> **Academic privacy limitation:** This schema directly associates an
> employee with their selected candidate. Therefore, it does not provide
> ballot secrecy. A production election system should separate voter
> eligibility/participation tracking from anonymous ballots and apply
> additional security controls.

## 4. Entity Relationship Model

``` mermaid
erDiagram
    EMPLOYEES ||--o{ VOTES : casts
    ELECTIONS ||--o{ CANDIDATES : contains
    CANDIDATES ||--o{ PROPOSALS : has
    ELECTIONS ||--o{ VOTES : receives
    CANDIDATES ||--o{ VOTES : receives

    EMPLOYEES {
        BIGINT id PK
        CHAR dni UK
        VARCHAR surnames
        VARCHAR first_names
        ENUM gender
        DATE birth_date
        ENUM contract_type
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    ELECTIONS {
        BIGINT id PK
        VARCHAR title
        TEXT objective
        DATE election_date
        DATETIME starts_at
        DATETIME ends_at
        DATE period_start
        DATE period_end
        ENUM status
        TIMESTAMP created_at
    }

    CANDIDATES {
        BIGINT id PK
        BIGINT election_id FK
        VARCHAR name
        VARCHAR slogan
        TIMESTAMP created_at
    }

    PROPOSALS {
        BIGINT id PK
        BIGINT candidate_id FK
        TEXT description
        TIMESTAMP created_at
    }

    VOTES {
        BIGINT id PK
        BIGINT election_id FK
        BIGINT employee_id FK
        BIGINT candidate_id FK
        TIMESTAMP voted_at
    }
```

### Relationship summary

  -----------------------------------------------------------------------
  Parent            Child             Cardinality       Meaning
  ----------------- ----------------- ----------------- -----------------
  `employees`       `votes`           One-to-many       An employee can
                                                        vote in different
                                                        elections, but
                                                        only once in each
                                                        election.

  `elections`       `candidates`      One-to-many       An election
                                                        contains up to
                                                        five candidates.

  `candidates`      `proposals`       One-to-many       A candidate can
                                                        have multiple
                                                        proposals; at
                                                        least three are
                                                        required before
                                                        publication.

  `elections`       `votes`           One-to-many       An election
                                                        receives multiple
                                                        votes.

  `candidates`      `votes`           One-to-many       A candidate can
                                                        receive multiple
                                                        votes.
  -----------------------------------------------------------------------

## 5. Database Schema

The following SQL creates the database and all five tables.

``` sql
CREATE DATABASE IF NOT EXISTS grupojaval_elections
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE grupojaval_elections;

CREATE TABLE employees (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    dni CHAR(8) NOT NULL UNIQUE,
    surnames VARCHAR(120) NOT NULL,
    first_names VARCHAR(120) NOT NULL,
    gender ENUM('M', 'F') NOT NULL,
    birth_date DATE NOT NULL,
    contract_type ENUM('DIRECT', 'THIRD_PARTY') NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB;

CREATE TABLE elections (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    objective TEXT NOT NULL,

    election_date DATE NOT NULL,
    starts_at DATETIME NOT NULL,
    ends_at DATETIME NOT NULL,

    period_start DATE NOT NULL,
    period_end DATE NOT NULL,

    status ENUM(
        'DRAFT',
        'PUBLISHED',
        'CANCELLED',
        'COMPLETED'
    ) NOT NULL DEFAULT 'DRAFT',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_election_schedule
        CHECK (
            DATE(starts_at) = election_date
            AND DATE(ends_at) = election_date
            AND ends_at > starts_at
        ),

    CONSTRAINT chk_election_period
        CHECK (period_end >= period_start)
) ENGINE = InnoDB;

CREATE TABLE candidates (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    election_id BIGINT UNSIGNED NOT NULL,

    name VARCHAR(120) NOT NULL,
    slogan VARCHAR(255) NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_candidates_election
        FOREIGN KEY (election_id)
        REFERENCES elections(id)
        ON DELETE CASCADE,

    -- Required as the referenced key for the composite vote foreign key.
    CONSTRAINT uq_candidate_election
        UNIQUE (id, election_id)
) ENGINE = InnoDB;

CREATE TABLE proposals (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    candidate_id BIGINT UNSIGNED NOT NULL,

    description TEXT NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_proposals_candidate
        FOREIGN KEY (candidate_id)
        REFERENCES candidates(id)
        ON DELETE CASCADE
) ENGINE = InnoDB;

CREATE TABLE votes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    election_id BIGINT UNSIGNED NOT NULL,
    employee_id BIGINT UNSIGNED NOT NULL,
    candidate_id BIGINT UNSIGNED NOT NULL,

    voted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_votes_election
        FOREIGN KEY (election_id)
        REFERENCES elections(id),

    CONSTRAINT fk_votes_employee
        FOREIGN KEY (employee_id)
        REFERENCES employees(id),

    -- Ensures that the selected candidate belongs to this same election.
    CONSTRAINT fk_votes_candidate_election
        FOREIGN KEY (candidate_id, election_id)
        REFERENCES candidates(id, election_id),

    -- Prevents an employee from voting more than once in one election.
    CONSTRAINT uq_employee_election
        UNIQUE (employee_id, election_id),

    INDEX idx_votes_election_candidate (election_id, candidate_id)
) ENGINE = InnoDB;
```

## 6. Important Database Constraints

### 6.1 One vote per employee per election

The following constraint is essential:

``` sql
UNIQUE (employee_id, election_id)
```

Expected behavior:

  Employee   Election   Result
  ---------- ---------- -----------------------
  1          1          Allowed
  1          1          Rejected as duplicate
  1          2          Allowed
  2          1          Allowed

The backend should handle the duplicate-key error and return an
appropriate response, such as HTTP `409 Conflict`.

### 6.2 Candidate must belong to the selected election

The composite foreign key:

``` sql
FOREIGN KEY (candidate_id, election_id)
REFERENCES candidates(id, election_id)
```

prevents a vote from referencing a candidate from a different election.

### 6.3 Maximum of five candidates

This rule is enforced in the backend. Candidate creation should use a
transaction and lock the parent election row before counting and
inserting candidates. All candidate-creation paths must follow the same
locking strategy.

Conceptual transaction:

``` sql
START TRANSACTION;

SELECT id
FROM elections
WHERE id = ?
FOR UPDATE;

SELECT COUNT(*) AS candidate_count
FROM candidates
WHERE election_id = ?;

-- Application checks candidate_count < 5.
-- If valid:
INSERT INTO candidates (election_id, name, slogan)
VALUES (?, ?, ?);

COMMIT;
```

If validation fails, execute `ROLLBACK`. The application must verify
that the election exists and is in a state that permits candidate
changes.

### 6.4 Minimum of three proposals

Before publishing an election, validate that every candidate has at
least three proposals:

``` sql
SELECT
    c.id,
    c.name,
    COUNT(p.id) AS proposal_count
FROM candidates c
LEFT JOIN proposals p
    ON p.candidate_id = c.id
WHERE c.election_id = ?
GROUP BY c.id, c.name
HAVING COUNT(p.id) < 3;
```

If this query returns any rows, the election must not be published.

The publication operation should run in a transaction and prevent
concurrent candidate/proposal modifications while validation and status
update are performed.

## 7. Example Queries

### 7.1 Election results by candidate

This query includes candidates with zero votes:

``` sql
SELECT
    e.id AS election_id,
    e.title AS election_title,
    c.id AS candidate_id,
    c.name AS candidate_name,
    c.slogan,
    COUNT(v.id) AS total_votes
FROM elections e
INNER JOIN candidates c
    ON c.election_id = e.id
LEFT JOIN votes v
    ON v.candidate_id = c.id
    AND v.election_id = e.id
WHERE e.id = ?
GROUP BY
    e.id,
    e.title,
    c.id,
    c.name,
    c.slogan
ORDER BY total_votes DESC, c.id ASC;
```

### 7.2 Total votes per election

``` sql
SELECT
    e.id,
    e.title,
    COUNT(v.id) AS total_votes
FROM elections e
LEFT JOIN votes v
    ON v.election_id = e.id
GROUP BY e.id, e.title
ORDER BY e.id DESC;
```

### 7.3 Check whether an employee has already voted

``` sql
SELECT EXISTS (
    SELECT 1
    FROM votes
    WHERE employee_id = ?
      AND election_id = ?
) AS has_voted;
```

### 7.4 Find an employee by DNI

``` sql
SELECT
    id,
    dni,
    surnames,
    first_names,
    gender,
    birth_date,
    contract_type
FROM employees
WHERE dni = ?;
```

### 7.5 Retrieve candidates and their proposals for an election

``` sql
SELECT
    c.id AS candidate_id,
    c.name AS candidate_name,
    c.slogan,
    p.id AS proposal_id,
    p.description AS proposal_description
FROM candidates c
LEFT JOIN proposals p
    ON p.candidate_id = c.id
WHERE c.election_id = ?
ORDER BY c.id, p.id;
```

## 8. Voting Workflow

The frontend must not be trusted to enforce voting rules. The backend is
responsible for validating every step.

1.  The employee enters their DNI.
2.  The backend finds the employee by DNI.
3.  The backend checks that the election exists, is `PUBLISHED`, and is
    within its voting time window.
4.  The backend checks whether the employee has already voted in that
    election.
5.  If eligible, the frontend displays the candidates and their
    proposals.
6.  The employee selects a candidate.
7.  The frontend requests explicit confirmation.
8.  After confirmation, the backend repeats the critical eligibility and
    schedule checks and inserts the vote.
9.  The unique constraint protects against duplicate votes, including
    simultaneous requests.
10. The frontend displays the result of the operation.

The final vote insertion should be performed in a transaction. The
backend must not rely only on the earlier `has_voted` check because two
concurrent requests can pass that check before either inserts a vote.

A successful insert confirms that the vote was registered. A
duplicate-key error means the employee has already voted.

## 9. Suggested Application Navigation

The application should provide the following navigation:

  -----------------------------------------------------------------------
  Page                                Main responsibility
  ----------------------------------- -----------------------------------
  Home / Dashboard                    Display election summaries and
                                      results.

  Employees                           Create, read, update, and delete
                                      employee records.

  Elections / Teams                   List election processes and manage
                                      candidates and proposals.

  Voting                              Identify the employee by DNI and
                                      register their vote.
  -----------------------------------------------------------------------

Suggested backend modules or route groups:

``` text
/api/v1
  /employees
  /elections
  /elections/:electionId/candidates
  /candidates/:candidateId/proposals
  /elections/:electionId/results
  /voting
```

These paths are a suggested API organization, not a requirement imposed
by the database.

## 10. Suggested Seed Data

The assignment requires:

-   30 employees.
-   3 election processes.
-   Candidates for each election, with no more than 5 per election.
-   At least 3 proposals per candidate.

Use generated but fictional employee data. Do not use real personal data
or real DNI numbers belonging to actual people.

Suggested distribution:

  Entity               Suggested quantity
  ------------ --------------------------
  Employees                            30
  Elections                             3
  Candidates            3--5 per election
  Proposals      At least 3 per candidate
  Votes           Optional sample records

For repeatable test data, use deterministic fictional DNI values and
ensure they are unique.

## 11. Implementation Notes and Edge Cases

-   **Time zone:** Configure the database connection and Node.js
    application to use the same intended time zone. For this project,
    use `America/Lima`. Store and compare election timestamps
    consistently.
-   **Voting boundary:** Define whether `ends_at` is inclusive or
    exclusive. A common implementation is
    `starts_at <= NOW() AND NOW() < ends_at`, making the end timestamp
    exclusive.
-   **Status transitions:** Do not allow voting in `DRAFT`, `CANCELLED`,
    or `COMPLETED` elections.
-   **Concurrent voting:** Always handle duplicate-key errors from
    `uq_employee_election`.
-   **Concurrent candidate creation:** Lock the election row while
    checking the five-candidate limit.
-   **Publication:** Validate the candidate count and proposal minimum
    before changing the election to `PUBLISHED`.
-   **Deletion:** Avoid deleting elections or candidates after votes
    exist. For an academic project, restrict destructive operations to
    draft elections or implement explicit administrative rules.
-   **Input validation:** Validate DNI format, required fields, dates,
    identifiers, and request payloads in the backend.
-   **SQL injection:** Use placeholders and parameterized queries with
    `mysql2`; never concatenate user-provided values into SQL.
-   **Results privacy:** The current schema exposes the
    employee-to-candidate relationship to anyone with database access.
    Do not describe this design as anonymous voting.

## 12. Recommended Project Structure

``` text
grupojaval-elections/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── database/
│   │   ├── modules/
│   │   │   ├── employees/
│   │   │   ├── elections/
│   │   │   ├── candidates/
│   │   │   ├── proposals/
│   │   │   ├── votes/
│   │   │   └── results/
│   │   ├── app.js
│   │   └── server.js
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.sql
│   └── package.json
├── frontend/
│   └── ...
└── README.md
```

This is a suggested organization. For a small assignment, related
modules may be combined if that keeps the implementation clear.

## 13. Acceptance Checklist

-   [ ] The database and all five tables can be created successfully.
-   [ ] Exactly 30 fictional employees can be inserted.
-   [ ] Three election processes can be inserted.
-   [ ] An election cannot have more than five candidates through the
    application.
-   [ ] Every candidate has at least three proposals before publication.
-   [ ] An election is restricted to one voting date and a valid time
    interval.
-   [ ] Employees can be found by DNI.
-   [ ] An employee cannot vote twice in the same election.
-   [ ] A vote cannot reference a candidate from another election.
-   [ ] Voting is rejected outside the permitted time window or when the
    election is not published.
-   [ ] The dashboard displays vote totals per candidate and election.
-   [ ] Employee CRUD operations work as expected.

------------------------------------------------------------------------

## 14. Design Summary

The database contains five core entities:

-   `employees`: employee master data.
-   `elections`: election process configuration and schedule.
-   `candidates`: candidates participating in an election.
-   `proposals`: reference proposals belonging to candidates.
-   `votes`: employee voting records.

The database enforces referential integrity, unique employee DNI values,
one vote per employee per election, and candidate/election consistency.
Rules that depend on counting related rows---five candidates maximum and
three proposals minimum---are validated by the backend using
transactions.

This design is intentionally simple and suitable for the stated academic
scope. It is not a certified or secret-ballot election platform.
