# TaskFlow - Smart Personal Productivity Manager

> **Plan Better. Work Smarter. Achieve More.**

A multi-user personal task manager built for the GetFly Technologies Full Stack Developer Internship assignment (December 2026). Every user has a private account and can only ever see and change **their own** tasks, and this is enforced in the backend for every task operation.

**Stack:** React.js (Vite) | Node.js + Express.js | MongoDB (Mongoose)

![Dashboard](docs/screenshots/dashboard.png)

---

## 1. Overview and problem statement

People juggle work, study and personal errands, but shared or cluttered tools make it hard to see what actually needs doing today. TaskFlow gives each person a focused, private workspace: create tasks with priorities and deadlines, see what is overdue, view deadlines on a calendar, and understand productivity trends from real data.

## 2. Features

**Required by the assignment**

| Area | What is implemented |
|---|---|
| User accounts | Register, log in, log out. Passwords hashed with bcrypt. Sessions via JWT in an HttpOnly cookie. |
| Task management | Create, view, edit, delete. Mark complete and reopen. Delete asks for confirmation. |
| Task details | Title, description, priority (low / medium / high), due date and due time, created date, status. |
| Task overview | Tabs for All, Pending, Completed, Overdue, Due today and Upcoming. Search by title; filter by status, priority and due-date range; sort by newest, oldest, deadline or priority. Overdue tasks are visually highlighted. |
| Profile | View and update name and bio; change password (current password verified, new one validated and hashed). |
| Privacy | Task ownership enforced server-side on every task query (see section 6). No admin, no sharing, no assignment. |

**Additional pages and unique features**

- **Landing page** with feature overview and call-to-action.
- **Dashboard**: greeting, date, stat cards (total / pending / completed / overdue), today's tasks, upcoming deadlines, priority tasks, recently completed and a weekly productivity overview.
- **Smart Quick Add**: add a task from the dashboard (title, priority, date) without leaving the page.
- **Smart deadline indicators**: every task is classified as *Upcoming*, *Due today*, *Overdue* or *Completed*, using the real deadline (date and time). A completed task is never shown as overdue.
- **Calendar**: monthly view with month navigation, tasks shown on their due dates colour-coded by priority, click a task for details, select a day to see its tasks and add a new one.
- **Productivity analytics**: totals, completion percentage, weekly created-vs-completed chart, priority distribution, 4-week completion trend. All numbers are computed from the user's database records by the API (`GET /api/tasks/stats`), never hard-coded.
- **Productivity insights**: plain-language statements derived from the data (tasks completed this week, most productive weekday, completion rate, overdue count). These are simple calculations, **not AI**.
- **Persistent light / dark theme**, saved to the user's account (and to local storage so there is no flash before login).
- Responsive layout for desktop, tablet and mobile; accessible dialogs, labelled controls, keyboard support.

## 3. Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, Axios, Lucide icons. Charts are hand-built SVG components (no chart library). |
| Backend | Node.js 22, Express 5, express-validator, helmet, cors, express-rate-limit, cookie-parser |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Database | MongoDB with Mongoose |
| Tooling | Git / GitHub, Postman (collection steps below), dotenv, Node's built-in test runner |

## 4. Architecture

```
Browser (React SPA)
   |  Axios, cookie sent automatically (withCredentials)
   v
Vite dev proxy  /api  ->  Express API (port 5000)
                              |-- helmet, cors, JSON parser, cookie parser
                              |-- routes -> validators -> validate -> controllers
                              |-- protect middleware  (verifies JWT, loads req.user)
                              v
                          Mongoose models  ->  MongoDB
```

- The frontend talks to the API only through `src/services/api.js`.
- In development Vite proxies `/api` to the backend, so the browser sees a single origin and the HttpOnly cookie works without extra CORS settings.
- Shared state lives in React contexts: `AuthContext` (session + theme), `TasksContext` (tasks + shared create/edit modal), `ToastContext` (notifications).

### Folder structure

```
TaskFlow/
├── backend/
│   ├── config/         env loading + MongoDB connection
│   ├── controllers/    authController, userController, taskController
│   ├── middleware/     auth (JWT), validators, validate, error handling, rate limit
│   ├── models/         User, Task
│   ├── routes/         index.js (all routes)
│   ├── utils/          token, AppError, deadline classification, stats calculation
│   ├── tests/          unit tests + integration / privacy tests
│   ├── app.js          Express app (no listen, so tests can import it)
│   └── server.js       connects to MongoDB and starts the server
├── frontend/
│   └── src/
│       ├── components/ reusable UI (TaskCard, TaskForm, CalendarView, charts, modals ...)
│       ├── context/    Auth, Tasks, Toast providers
│       ├── layouts/    DashboardLayout
│       ├── pages/      Landing, Login, Register, Dashboard, Tasks, CalendarPage, Analytics, Profile
│       ├── services/   Axios API layer
│       ├── hooks/      useDebounce
│       └── utils/      date helpers, validation
├── docs/screenshots/
├── .gitignore
└── README.md
```

## 5. Database models

**User**

| Field | Type | Notes |
|---|---|---|
| fullName | String | required, 2-80 chars |
| email | String | required, **unique**, lower-cased |
| password | String | bcrypt hash, `select: false`, removed from all JSON output |
| themePreference | `light` / `dark` | default `light` |
| bio | String | optional, max 200 |
| createdAt / updatedAt | Date | automatic |

**Task**

| Field | Type | Notes |
|---|---|---|
| title | String | required, max 120 |
| description | String | optional, max 1000 |
| priority | `low` / `medium` / `high` | default `medium` |
| status | `pending` / `completed` | default `pending` |
| dueDate | String `YYYY-MM-DD` | required, validated |
| dueTime | String `HH:mm` or empty | optional, validated |
| user | ObjectId -> User | **required**, set from the JWT only; indexed |
| completedAt | Date or null | set when completed, cleared on reopen |
| createdAt / updatedAt | Date | automatic |

Indexes: `{user, status, dueDate}` and `{user, createdAt}`.

*Design note:* the due date and time are stored as the user's local calendar strings rather than UTC timestamps. That way "due 5 Dec" means the same thing whatever timezone the server runs in, and "overdue" checks are simple, correct string comparisons.

## 6. Authentication and privacy implementation

**Authentication**
1. `POST /api/auth/register` or `/login` verifies credentials, then signs a JWT (`sub` = user id, 7-day expiry).
2. The token is set as an **HttpOnly, SameSite cookie** (`Secure` in production), so page JavaScript cannot read it. The token is also returned in the JSON body so tools like Postman can use `Authorization: Bearer <token>`.
3. `protect` middleware verifies the signature and expiry, loads the user and sets `req.user`.
4. Login returns one generic "Invalid email or password" message for both unknown emails and wrong passwords.
5. Login and register are rate-limited (30 requests / 15 min / IP).

**Privacy: how a user can only reach their own tasks**
- Every task route sits behind `protect`.
- The owner is always `req.user._id` taken from the verified token. A `user` or `userId` in a request body is ignored (the controller whitelists `title, description, priority, dueDate, dueTime`).
- **Every** task query includes the owner, for example `Task.findOne({ _id: req.params.id, user: req.user._id })`, and the same for update, complete/reopen and delete. List and analytics queries are also filtered by `user`.
- A task that belongs to someone else behaves exactly like a task that does not exist: `404 Task not found`, so nothing about other users' tasks leaks.
- The frontend never filters for security. It simply displays what the API returns.

**Other security measures:** bcrypt (12 rounds), input validation with express-validator, regex-escaped search (no regex injection), body size limit, `helmet` headers, CORS restricted to `CLIENT_URL`, generic error messages with no stack traces, secrets only in environment variables.

**Cookie vs. Bearer token trade-off:** HttpOnly cookies protect the token from XSS theft, which is why they are the default. Cookies are sent automatically, which raises CSRF concerns; these are reduced by `SameSite`, by CORS being limited to the configured origin, and by the API only accepting `application/json` bodies. If frontend and API are deployed on different sites, set `SameSite=None; Secure` (already done when `NODE_ENV=production`) and keep `CLIENT_URL` exact.

## 7. API documentation

Base URL: `http://localhost:5000/api`. All responses are JSON: `{ success, ... }`; errors are `{ success: false, message, errors? }`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | - | Create account. Body: `fullName, email, password, confirmPassword` |
| POST | `/auth/login` | - | Log in. Body: `email, password` |
| POST | `/auth/logout` | - | Clear the session cookie |
| GET | `/auth/me` | yes | Current user |
| GET | `/users/profile` | yes | Get profile |
| PUT | `/users/profile` | yes | Update `fullName`, `bio`, `themePreference` (email cannot change) |
| PATCH | `/users/change-password` | yes | Body: `currentPassword, newPassword, confirmPassword` |
| POST | `/tasks` | yes | Create task. Body: `title, dueDate` (+ `description, priority, dueTime`) |
| GET | `/tasks` | yes | List **own** tasks. Query: `search, status, priority, bucket (overdue/today/upcoming), dueFrom, dueTo, sort (newest/oldest/deadline/priority), today, time` |
| GET | `/tasks/stats` | yes | Analytics for own tasks. Query: `today, time, tzOffset` |
| GET | `/tasks/:id` | yes | One own task (404 if not yours) |
| PUT | `/tasks/:id` | yes | Update own task |
| PATCH | `/tasks/:id/complete` | yes | Complete; send `{ "completed": false }` to reopen |
| DELETE | `/tasks/:id` | yes | Delete own task |
| GET | `/health` | - | Health check |

Status codes: `200/201` success, `400` validation error, `401` not authenticated / bad credentials, `404` not found (including other users' tasks), `409` duplicate email, `429` rate limited.

## 8. Installation and setup

**Prerequisites:** Node.js 20+ (developed on 22), npm, and MongoDB (local install, Docker, or a free MongoDB Atlas cluster).

```bash
git clone <your-repo-url> TaskFlow
cd TaskFlow
npm run install:all        # installs backend and frontend dependencies
```

### MongoDB configuration
- **Local:** install MongoDB Community and start it; the default URI `mongodb://127.0.0.1:27017/taskflow` works.
- **Docker:** `docker run -d -p 27017:27017 --name taskflow-mongo mongo:7`
- **Atlas:** create a free cluster, add a database user, allow your IP, and put the connection string in `MONGODB_URI`.

### Backend setup
```bash
cd backend
cp .env.example .env       # then edit .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # paste output as JWT_SECRET
npm run dev                # http://localhost:5000
```

### Frontend setup
```bash
cd frontend
npm run dev                # http://localhost:5173  (proxies /api to the backend)
```

### Environment variables

`backend/.env`

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `NODE_ENV` | `development` / `production` | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/taskflow` |
| `JWT_SECRET` | Long random string (**required**, min 16 chars; the server refuses to start without it) | *(generate your own)* |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s), comma separated | `http://localhost:5173` |

`frontend/.env` (optional): `VITE_API_URL` - only needed when the API is deployed on another origin (e.g. `https://api.example.com/api`). Real secrets are never committed; `.env` files are git-ignored.

### How to run
From the repository root, use two terminals: `npm run dev:backend` and `npm run dev:frontend`, then open http://localhost:5173, register an account and start adding tasks. Production build of the frontend: `npm run build` (output in `frontend/dist`).

## 9. Testing

```bash
npm test          # from repo root (runs backend tests)
```

`backend/tests/` contains:
- `unit.test.js`: deadline classification (completed is never overdue), analytics calculations, and API checks that need no database (every protected route returns 401 without a valid token; forged tokens rejected; registration/login validation).
- `api.test.js`: integration tests on a real MongoDB (an in-memory one via `mongodb-memory-server`, downloaded on first run; or set `TEST_MONGODB_URI` to use your own empty test database). They cover registration (hashing, duplicates), login/logout, full task CRUD, complete/reopen, validation, search/filter/sort and overdue buckets, analytics, profile and password change, and the **privacy suite**: User A and User B each create tasks, and User A's attempts to read, edit, complete, reopen and delete User B's tasks by ID must all return 404 and leave B's data untouched; ownership cannot be spoofed through `user` / `userId` / `status` in request bodies.

### Manual / Postman checks
1. Register two users (A and B) and keep each user's token.
2. Create a task as B and copy its `_id`.
3. As A, call `GET`, `PUT`, `PATCH /complete` and `DELETE` on `/tasks/<B's id>` with A's token. Every call must return `404`.
4. Call any `/tasks` route without a token. It must return `401`.

### Frontend checklist
Form validation messages, loading spinners, error banners, empty states, confirmation before delete, responsive layout (sidebar collapses to a menu on mobile; calendar switches to dots), light/dark theme persistence.

## 10. Screenshots

| | |
|---|---|
| ![Landing](docs/screenshots/landing.png) | ![Tasks](docs/screenshots/tasks.png) |
| ![Overdue filter](docs/screenshots/overdue-filter.png) | ![Calendar](docs/screenshots/calendar.png) |
| ![Analytics](docs/screenshots/analytics.png) | ![Dark theme](docs/screenshots/analytics-dark.png) |
| ![Profile](docs/screenshots/profile.png) | ![Mobile](docs/screenshots/mobile-dashboard.png) |

*Screenshots show sample data.*

## 11. Future improvements

- Recurring tasks, reminders and email/push notifications.
- Sub-tasks, tags / categories and drag-and-drop ordering.
- Password reset by email and email verification.
- Refresh-token rotation and CSRF tokens for cross-site deployments.
- Pagination for very large task lists.
- End-to-end browser tests (Playwright) and CI on GitHub Actions.
- Docker Compose setup and deployment guide.
- TypeScript migration.

## License
MIT - built as an internship assignment.
