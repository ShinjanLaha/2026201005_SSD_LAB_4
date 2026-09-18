# Student Notes — MERN CRUD Micro-App

A decoupled, two-tier notes management application built with the MERN stack
(MongoDB, Express, React, Node.js) for the Full-Stack Cloud Architectures lab
activity.

---

## Candidate Details

| Field | Value |
| --- | --- |
| **Student ID** | **2026201005** |
| Course | Full-Stack Cloud Architectures — MERN Stack Lab Activity |
| Submission | `2026201005_MERN_Lab.zip` |
| GitHub | https://github.com/ShinjanLaha2026201005 |
| GitHub Repository | https://github.com/ShinjanLaha2026201005/2026201005_SSD_LAB_4 |

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Database | MongoDB (`mongodb://localhost:27017/notes_db`) |
| ODM | Mongoose |
| Server | Node.js + Express (port **5000**) |
| Client | React 19 + Vite (port **5173**) |
| HTTP client | Axios |
| Cross-origin | `cors` middleware |

---

## Repository Structure

```
notes-app/
|-- .gitignore
|-- README.md
|-- screenshots/
|   |-- ui-preview.png          # Browser view with multiple notes rendered
|   |-- delete-action.png       # DevTools Network tab: DELETE -> 200 OK
|-- server/                     # Node.js + Express backend layer
|   |-- config/
|   |   |-- db.js               # Mongoose connection logic
|   |-- models/
|   |   |-- Note.js             # Mongoose schema & model definition
|   |-- routes/
|   |   |-- noteRoutes.js       # REST API route handlers
|   |-- package.json
|   |-- server.js               # Express entry point & middleware
|-- client/                     # Vite + React client layer
    |-- index.html
    |-- vite.config.js
    |-- package.json
    |-- src/
        |-- App.jsx             # State orchestration, form & note list
        |-- main.jsx            # React DOM root mounting
        |-- index.css           # Styling
```

---

## Setup & Run — Step by Step

### 0. Prerequisites

- Node.js 18+ and npm
- A local MongoDB daemon listening on the default port `27017`

Start MongoDB if it is not already running:

```bash
# Linux (systemd)
sudo systemctl start mongod

# macOS (Homebrew)
brew services start mongodb-community

# Verify it is up
mongosh --eval "db.runCommand({ ping: 1 })"
```

No database needs to be created by hand — Mongoose creates `notes_db` on the
first write.

### 1. Backend (Terminal 1)

```bash
cd notes-app/server
npm install
npm start
```

Expected output:

```
[db] MongoDB connected -> mongodb://localhost:27017/notes_db
[server] Listening on http://localhost:5000
```

### 2. Frontend (Terminal 2)

```bash
cd notes-app/client
npm install
npm run dev
```

Then open **http://localhost:5173** in the browser.

---

## REST API Contract

Base URL: `http://localhost:5000/api/notes`

| Method | Endpoint | Success | Description |
| --- | --- | --- | --- |
| `POST` | `/api/notes` | **201 Created** | Persists a new note, returns the serialized entity |
| `GET` | `/api/notes` | **200 OK** | Returns all notes sorted by `{ createdAt: -1 }` |
| `DELETE` | `/api/notes/:id` | **200 OK** / **404 Not Found** | Deletes the note with the given `_id` |

### Mongoose Schema

```js
{
  title:     String,   // Heading / subject of the note (required)
  content:   String,   // Detailed body text (required)
  createdAt: Date      // Default: Date.now
}
```

### Error responses

| Case | Status |
| --- | --- |
| `title` or `content` missing / blank / non-string | `400 Bad Request` |
| `:id` is a valid ObjectId but no such document | `404 Not Found` |
| `:id` is not a valid ObjectId | `404 Not Found` |
| Unknown route | `404 Not Found` |

---

## Endpoint Smoke-Testing (curl)

Run these with the server up, before touching the frontend.

```bash
# 1. CREATE -> expect 201 Created
curl -i -X POST http://localhost:5000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Consensus","content":"Raft splits consensus into leader election and log replication."}'

# 2. CREATE a second note -> expect 201 Created
curl -i -X POST http://localhost:5000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Bayes rule","content":"P(A|B) = P(B|A)P(A)/P(B)."}'

# 3. READ ALL -> expect 200 OK, newest note first
curl -i http://localhost:5000/api/notes

# 4. VALIDATION -> expect 400 Bad Request
curl -i -X POST http://localhost:5000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Missing the body"}'

# 5. DELETE (paste an _id from step 3) -> expect 200 OK
curl -i -X DELETE http://localhost:5000/api/notes/<PASTE_ID_HERE>

# 6. DELETE the same id again -> expect 404 Not Found
curl -i -X DELETE http://localhost:5000/api/notes/<PASTE_ID_HERE>

# 7. DELETE a malformed id -> expect 404 Not Found (not a 500)
curl -i -X DELETE http://localhost:5000/api/notes/not-an-objectid
```

---

## Implemented Features

**Part A — Backend API layer**

- Mongoose model with `title` (required), `content` (required) and
  `createdAt` (defaults to `Date.now`).
- `POST /api/notes` returns `201` with the serialized note.
- `GET /api/notes` returns every note sorted `{ createdAt: -1 }`.
- `DELETE /api/notes/:id` returns `200`, or `404` when the id is absent or
  malformed.
- `cors()` mounted **before** the routes, plus `express.json()` body parsing.
- `.catch()` chained onto `mongoose.connect()` so connection failures produce a
  clear terminal log instead of an unhandled rejection.

**Part B — Client UI layer**

- Controlled creation form bound to `title` / `content` component state; on
  submit it dispatches an Axios `POST`, clears both inputs, and prepends the
  new note to the list.
- `useEffect` + `useState` fetch all notes on initial mount and render the
  title, content and a localized `createdAt` date.
- Each note card carries a **Delete** button that calls
  `DELETE /api/notes/:id` and filters the note out of local state, so the card
  disappears immediately with no page refresh.

**Part C — Defensive states**

- `Loading notes...` indicator while the initial HTTP promise is unresolved.
- `No notes yet — add one above!` fallback when the list is empty.
- Inline error banner when the API is unreachable or a request fails.

---

## Screenshots

| File | What it shows |
| --- | --- |
| `screenshots/ui-preview.png` | The running app at `localhost:5173` with three notes rendered newest-first |
| `screenshots/delete-action.png` | DevTools **Network** tab after a delete: `Request Method: DELETE`, `Status Code: 200 OK`, and the note removed from the list without a refresh |

---

## Notes for the Evaluator

- `node_modules/` and `dist/` are excluded from the archive; run
  `npm install` in both `server/` and `client/` to regenerate them.
- The database connection defaults to
  `mongodb://localhost:27017/notes_db` with no environment variables or secret
  keys required. An optional `MONGO_URI` env var can override it, and an
  optional `PORT` env var can override port 5000.
- Runnable scripts: `npm start` in `server/`, `npm run dev` in `client/`.
