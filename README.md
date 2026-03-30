# SquaresTech — Team Directory & Task Board

A full-stack **Team Directory & Task Board** application with complete CRUD functionality.  
Built with **Node.js + Express** on the backend and **Next.js 16 + React** on the frontend.

## Tech Stack & Rationale

### Backend — Node.js + Express

| Choice                | Reason                                                                               |
| --------------------- | ------------------------------------------------------------------------------------ |
| **Node.js**           | Non-blocking I/O, familiar JS ecosystem, fast to set up                              |
| **Express**           | Minimal, unopinionated, easy to structure routes cleanly                             |
| **express-validator** | Well-tested, declarative field validation with custom messages                       |
| **uuid**              | RFC-compliant unique IDs without a database sequence                                 |
| **JSON flat-file DB** | Zero infrastructure needed; swappable with real DB in one file (`src/data/store.js`) |

### Frontend — Next.js 16 + React

| Choice                      | Reason                                                                             |
| --------------------------- | ---------------------------------------------------------------------------------- |
| **Next.js 16 (App Router)** | Production-grade React framework; built-in TypeScript, routing, and proxy rewrites |
| **React 18**                | Component model maps cleanly to the card-per-member UI                             |
| **CSS Modules**             | Zero-dependency scoped styles; no build-time Tailwind overhead                     |
| **Custom hooks**            | `useMembers` isolates all async state logic from page components                   |
| **TypeScript**              | Catches shape mismatches between API responses and UI at compile time              |

---

## Project Structure

```
team-directory/
├── backend/
│   ├── src/
│   │   ├── data/
│   │   │   ├── db.json          # Flat-file database (seed data included)
│   │   │   └── store.js         # CRUD helpers — swap this for a real DB
│   │   ├── middleware/
│   │   │   └── errorHandler.js  # Global 404 + 500 error handlers
│   │   ├── routes/
│   │   │   └── members.js       # All /api/members endpoints
│   │   ├── validators/
│   │   │   └── members.js       # express-validator rules (POST + PUT/PATCH)
│   │   ├── app.js               # Express app factory (middleware + routes)
│   │   └── server.js            # HTTP server entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx        # Root layout + global CSS import
    │   │   ├── globals.css       # CSS variables / design tokens / fonts
    │   │   ├── page.tsx          # Main directory page (orchestrator)
    │   │   └── page.module.css
    │   ├── components/
    │   │   └── members/
    │   │       ├── MemberCard.tsx        # Individual member card (edit/delete)
    │   │       ├── MemberCard.module.css
    │   │       ├── MemberForm.tsx        # Create + Edit modal form
    │   │       └── MemberForm.module.css
    │   ├── hooks/
    │   │   └── useMembers.ts     # All CRUD state management in one hook
    │   ├── lib/
    │   │   └── api.ts            # Typed API client (fetch wrapper)
    │   └── types/
    │       └── member.ts         # Shared TypeScript interfaces
    ├── next.config.js            # API proxy rewrite to Express
    ├── tsconfig.json
    └── package.json
```

---

## API Reference

Base URL: `http://localhost:5000`

### GET `/api/health`

Health check endpoint.

---

### GET `/api/members`

Returns all team members.

**Query params (all optional):**
| Param | Type | Description |
|---|---|---|
| `search` | string | Filter by name, role, or email |
| `department` | string | Filter by exact department name |
| `status` | string | `active`, `away`, or `offline` |

**Response 200:**

```json
{
  "success": true,
  "count": 4,
  "data": [ { "id": "...", "name": "Sarah Chen", ... } ]
}
```

---

### POST `/api/members`

Create a new team member.

**Request body:**

```json
{
  "name": "Jane Smith",
  "role": "Frontend Developer",
  "department": "Engineering",
  "email": "jane@squarestech.com",
  "status": "active"
}
```

**Validation rules:**

- `name` — required, 2–80 chars
- `email` — required, valid email format, must be unique
- `role` — required, max 60 chars
- `department` — required, must be one of the allowed values
- `status` — optional, defaults to `"active"`

**Response 201:**

```json
{ "success": true, "data": { "id": "...", ... }, "message": "Member created successfully" }
```

**Response 422** (validation failure):

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Must be a valid email address" }]
}
```

---

### GET `/api/members/:id`

Get a single member by ID.

**Response 200:** `{ "success": true, "data": { ... } }`  
**Response 404:** `{ "success": false, "message": "Member not found" }`

---

### PUT `/api/members/:id`

Full update of a member (all fields optional in body).

Same validation rules as POST, but all fields are optional.  
Protected fields (`id`, `joinedAt`, `tasks`) are stripped from the update payload.

**Response 200:** `{ "success": true, "data": { ... }, "message": "Member updated successfully" }`

---

### PATCH `/api/members/:id`

Partial update — identical behavior to `PUT` for this implementation.

---

### DELETE `/api/members/:id`

Remove a member permanently.

**Response 200:** `{ "success": true, "message": "Member deleted successfully" }`  
**Response 404:** `{ "success": false, "message": "Member not found" }`

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher

---

### 1. Clone the repository

```bash
git clone https://github.com/musmmarR/Team-Directory-Task-Board.git
cd Team-Directory-Task-Board
```

---

### 2. Start the Backend

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start in development mode (auto-restarts on file change)
npm run dev

# OR start in production mode
npm start
```

The API will be running at **http://localhost:5000**

Verify it's working:

```bash
curl http://localhost:5000/api/health
# → {"success":true,"message":"API is running",...}

curl http://localhost:5000/api/members
# → {"success":true,"count":4,"data":[...]}
```

---

### 3. Start the Frontend

Open a **new terminal tab**:

```bash
cd frontend

# Install dependencies
npm install

# Start the Next.js development server
npm run dev
```

The app will be running at **http://localhost:3000**

> **Note:** `next.config.js` automatically proxies all `/api/*` requests from the Next.js dev server to `http://localhost:5000`, so you don't need to configure CORS manually in development.

---

### 4. Using the App

| Action            | How                                                      |
| ----------------- | -------------------------------------------------------- |
| **View members**  | Members load automatically on page load                  |
| **Search**        | Type in the search bar to filter by name, role, or email |
| **Filter**        | Use the Department or Status dropdowns                   |
| **Add member**    | Click **+ Add Member** button (top right)                |
| **Edit member**   | Click **Edit** on any member card                        |
| **Delete member** | Click **Delete** → confirm with **Yes, delete**          |

---

## Architecture Decisions

### Separation of Concerns (Backend)

The Express backend is split into distinct layers:

- **`routes/`** — HTTP handling only; delegates to store and validators
- **`validators/`** — All input validation rules, reusable across routes
- **`data/store.js`** — Single abstraction over the JSON file; replacing it with a real DB requires changing only this file
- **`middleware/`** — Cross-cutting concerns (error handling, 404s)
- **`app.js`** vs **`server.js`** — The app factory is separated from the server startup so that `app.js` can be imported in tests without binding a port

### State Management (Frontend)

Rather than reaching for Redux or Zustand, all server state lives in the `useMembers` custom hook. This hook:

- Fetches data on mount
- Applies optimistic local state updates after create/update/delete
- Surfaces `loading` and `error` states to page components
- Can be called from any component via simple import

Page components stay purely presentational — they receive state and callbacks, they don't know about `fetch`.

### API Client (`lib/api.ts`)

A thin typed wrapper around `fetch` ensures:

- All calls share the same base URL and headers
- Non-2xx responses are converted to thrown `Error` objects with attached `errors` arrays
- Components never call `fetch` directly

---

## Trade-offs & Shortcuts

| Decision                      | Trade-off                                                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **JSON flat-file DB**         | Simple to run anywhere, but not production-safe (no transactions, concurrent write conflicts). Replace `src/data/store.js` with a proper DB adapter for production.                   |
| **No authentication**         | The API has no auth layer. In production, add JWT middleware on all mutating routes.                                                                                                  |
| **No pagination**             | `GET /api/members` returns all records. Fine for a team of dozens; add `?page=&limit=` for larger datasets.                                                                           |
| **CSS Modules over Tailwind** | Avoids a build-time dependency, but requires slightly more CSS code. Tailwind would be faster to iterate with at scale.                                                               |
| **No unit tests**             | Skipped due to the 24-hour constraint. The architecture (isolated store, separate validators, app vs server) is specifically designed to be easily testable with Jest + Supertest.    |
| **Tasks are read-only**       | Tasks are seeded in `db.json` and displayed on cards, but task CRUD endpoints were not built in scope. The data model supports them; add a `/api/members/:id/tasks` router to extend. |

---

## Extending the Project

### Connecting a real database (SQLite example)

```bash
cd backend && npm install better-sqlite3
```

Replace the contents of `src/data/store.js` with SQLite queries. The route handlers don't need to change.

### Adding task CRUD

Create `src/routes/tasks.js` and mount it in `app.js`:

```js
app.use("/api/members/:memberId/tasks", require("./routes/tasks"));
```

### Running in production

```bash
# Backend
NODE_ENV=production PORT=5000 npm start

# Frontend
npm run build && npm start
```
