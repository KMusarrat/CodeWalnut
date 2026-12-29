# SearchHub Product Search

Small standalone implementation of the **search requirements only** from the CodeWalnut Greenfield product search specification (`docs/SPEC.md`), using **Spring Boot 3.5 (Java 21)** and **React 19 + Vite + Bootstrap 5**.

Login, admin visibility endpoints/controls, and deployment are intentionally omitted per the task instructions. The starter repository was not cloned or run.

## What's Included

- **Backend (`backend/`)**:
  - `GET /api/products/search?q=&category=&page=&size=`
  - Parameter validation returning `400 Bad Request` with a clean JSON error body for invalid `q` (> 80 chars after trim), unknown or wrong-case `category`, out-of-range or non-numeric `page` (`0–1000`) / `size` (`1–100`).
  - Case-insensitive literal prefix search against pre-normalized `name_key` (`Locale.ROOT`), escaping SQL `LIKE` wildcards (`%`, `_`, `\`) so regex characters like `A+B` and `.*` are treated strictly as literals.
  - Always filters `active = TRUE`, combines `q` AND `category`, sorts deterministically by `name_key ASC, id ASC`, and executes `COUNT(*)` + `LIMIT/OFFSET` pagination in the database.
  - Returns public fields only (`id`, `name`, `category`, `priceCents`) — never `nameKey` or `active`.
  - Seeds the 7 explicit fixtures (`FIX-001`..`FIX-007`, with `FIX-004` inactive) plus 50,000 generated `Item` rows (**50,007 total**) into an in-memory H2 database with composite indexes matching the spec's MongoDB index design:
    - `(active, name_key, id)`
    - `(active, category, name_key, id)`
- **Frontend (`frontend/`)**:
  - Responsive, accessible Bootstrap 5 search UI calling relative `/api/products/search` via the Vite dev proxy.
  - 300 ms debounced name prefix input, immediate submit on Enter, inline 80-char counter/validation, category dropdown, page size selector, Previous/Next server pagination, USD price formatting (`$100.00`), and clear loading/empty/error states with Retry.
  - Atomic page reset to `0` on query/category/size changes.
  - `AbortController` + monotonic request ID guard so aborted or stale responses never overwrite newer results.

## Design Choice: H2 vs MongoDB

To keep this standalone task runnable with **zero external infrastructure** (no Docker/MongoDB setup required), the backend uses an embedded **H2** database with Spring JDBC and the same composite index shapes as the spec: `(active, name_key, id)` and `(active, category, name_key, id)`. In production with MongoDB, the exact same query contract maps to a prefix range predicate (`nameKey >= prefix && nameKey < nextPrefix`) or anchored literal query backed by those two compound indexes.

## Prerequisites

- Java 21
- Maven 3.9+
- Node.js 20+ and npm

## Run Locally

### 1. Start the Backend (port `8080`)

```bash
cd backend
mvn spring-boot:run
```

Example requests:

```bash
curl "http://localhost:8080/api/products/search?q=%20ALPHA%20&category=TOOLS"
curl "http://localhost:8080/api/products/search?q=A%2BB"
curl "http://localhost:8080/api/products/search?q=alpha&category=TOOLS&size=2&page=0"
```

### 2. Start the Frontend (port `5173`)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — requests to `/api/*` are proxied to `http://localhost:8080`.

## Run Tests

```bash
# Backend unit + MockMvc integration tests (covers A3–A8 on the full 50,007-row seed)
cd backend
mvn test

# Frontend Vitest + Testing Library tests (initial load, debounce, page reset, stale responses, error/retry)
cd frontend
npm test
```

## Create the Private GitHub Repo & PR

```bash
git init -b main
git add .
git commit -m "Initial scaffold for SearchHub product search"
gh repo create codewalnut-product-search --private --source=. --remote=origin --push

git checkout -b feat/product-search
# (or branch off an empty initial commit and open a PR with your solution)
```

## AI Tooling & Verification Note

- Built with **Antigravity** (Gemini) using the SearchHub Greenfield `docs/SPEC.md` pasted directly into the session (starter repo was not cloned or run).
- **Important verification note:** Shell command execution in the assistant environment was blocked because `powershell` was missing from `%PATH%`, so **please run `mvn test` and `npm install && npm test` locally** to verify compilation, H2 indexing/query behavior, and tests before submitting your PR.
