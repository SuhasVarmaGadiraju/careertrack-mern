# CareerTrack – Job Application & Placement Tracker

CareerTrack is a full-stack MERN web application built to help students, graduates, and job seekers organize job applications, track recruitment stages, manage upcoming interviews, and monitor placement progress from a centralized dashboard.

Built as a technical assessment project for the **Software Developer Internship at Frigga Cloud Labs**.

---

## Key Features

- **Interactive Dashboard**: Displays total applications, current interview-stage count, selected count, selection rate, a responsive Recharts status distribution donut chart, recent applications, and upcoming interviews.
- **Job Application CRUD**: Create, view, edit (partial `PATCH` updates), and delete job applications with confirmation.
- **Application Status Management**: Tracks applications across `Applied`, `Assessment`, `Interview`, `Selected`, and `Rejected` with consistent color-and-icon badges.
- **Search, Filtering & Sorting**: Case-insensitive search by company name or job role, filter by status or job type (`Internship` / `Full-time`), and sort by newest or oldest application date.
- **Upcoming Interview Tracking**: Automatically lists applications with future interview dates (excluding `Selected` and `Rejected` statuses) in chronological order.
- **Responsive Interface**: Deep navy sidebar on desktop (`1280px+`), tablet layout (`768px`), and accessible slide-out navigation drawer + mobile card layout (`375px`).
- **Validation & Error Handling**: Aligned frontend and backend validation, UTC-safe date normalization, centralized Express error middleware (`400`, `404`, `413`, `500`, `503`), and `AbortController` request cancellation.
- **MongoDB Persistence**: Powered by Mongoose with indexes on `status`, `jobType`, and `applicationDate`, supporting both MongoDB Atlas and local MongoDB.
- **Accessible Confirmation Dialogs**: Keyboard-trapped delete confirmation modal with initial focus on Cancel, `Escape` handling, loading lock, and focus restoration.
- **Automated Testing**: 24 backend/E2E tests (`node --test` + Supertest) and 14 frontend unit/component tests (Vitest + React Testing Library).

---

## Screenshots

### Dashboard

![CareerTrack Dashboard](docs/screenshots/dashboard.png)

### Applications Management

![CareerTrack Applications List](docs/screenshots/applications.png)

### Add Application Form

![CareerTrack Add Application Form](docs/screenshots/add-application.png)

> See [docs/screenshots/README.md](docs/screenshots/README.md) for instructions on capturing the remaining `application-details.png` and `mobile-dashboard.png` views.

---

## Technology Stack

| Layer                 | Technologies                                                                                                                                             |
| :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**          | React (`^19.3.1`), Vite (`^8.4.5`), React Router (`^7.5.0`), Axios (`^1.8.4`), Lucide React (`^0.487.0`), Recharts (`^2.15.2`), Custom CSS Design System |
| **Backend**           | Node.js, Express.js (`^4.21.2`), Mongoose (`^8.9.5`), Helmet (`^8.1.0`), CORS (`^2.8.5`), dotenv (`^16.4.7`)                                             |
| **Database**          | MongoDB (MongoDB Atlas or Local MongoDB)                                                                                                                 |
| **Testing**           | Node.js built-in test runner (`node --test`), Supertest (`^7.1.0`), Vitest (`^5.1.2`), React Testing Library (`^16.3.3`), jsdom                          |
| **Development Tools** | Git, npm, ESLint (`^9.18.0`), Prettier (`^3.5.3`), concurrently, nodemon, Antigravity, Frigga CodeZero VS Code Extension                                 |

---

## Application Architecture

CareerTrack separates the React client (`client/`) from the Express REST API (`server/`):

```mermaid
flowchart LR
  UI["React Pages & Components"] --> Service["Axios Service Layer (apiClient.js)"]
  Service -->|"HTTP / JSON"| Router["Express Routes (/api/*)"]
  Router --> Validator["Validation Middleware"]
  Validator --> Controller["Express Controllers"]
  Controller --> Model["Mongoose Application Model"]
  Model --> DB[("MongoDB (careertrack)")]
```

1. **React Frontend (`client/src/`)**: Uses `React.lazy` route-based code splitting, reusable UI primitives, and `AbortController` to cancel stale in-flight requests.
2. **Axios Service Layer**: Communicates exclusively with Express over `VITE_API_BASE_URL` and normalizes API and field-level validation errors.
3. **Express Routing & Validation**: Validates ObjectIds, request payloads, and query parameters before reaching controllers.
4. **Controllers & Mongoose Model**: Executes queries and MongoDB aggregations, normalizing `YYYY-MM-DD` dates to UTC midnight and enforcing schema constraints.

For full architectural details, see [docs/architecture.md](docs/architecture.md).

---

## Project Structure

```text
CareerTrack/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── applications/
│   │   │   ├── dashboard/
│   │   │   └── ui/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── tests/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   ├── eslint.config.js
│   └── package.json
├── docs/
│   ├── screenshots/
│   ├── api-specification.md
│   ├── architecture.md
│   ├── codezero-usage.md
│   ├── implementation-plan.md
│   ├── submission-checklist.md
│   └── testing-plan.md
├── .gitignore
├── .prettierrc
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** `v18+` (verified with `v24.14.1`)
- **npm** `v9+` (verified with `v10.9.2`)
- **Git**
- **MongoDB** (MongoDB Atlas cluster or local MongoDB Community Server)

---

## Installation

1. **Clone the repository**:

   ```bash
   git clone https://github.com/SuhasVarmaGadiraju/careertrack-mern.git
   cd careertrack-mern
   ```

2. **Install root, frontend, and backend dependencies**:

   ```bash
   npm run install:all
   ```

---

## Environment Configuration

Copy the example environment templates (never commit actual `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### Backend (`server/.env`)

| Variable           | Description                                                   | Example Placeholder                                                                                      |
| :----------------- | :------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------- |
| `PORT`             | Express server port                                           | `5000`                                                                                                   |
| `NODE_ENV`         | Runtime environment (`development`, `test`, `production`)     | `development`                                                                                            |
| `MONGODB_URI`      | Development database connection string (`careertrack`)        | `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careertrack?retryWrites=true&w=majority`      |
| `MONGODB_TEST_URI` | Isolated test database connection string (`careertrack_test`) | `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careertrack_test?retryWrites=true&w=majority` |
| `CLIENT_URL`       | Allowed frontend origin(s) for CORS                           | `http://localhost:5173`                                                                                  |

- **`careertrack` vs `careertrack_test`**: `MONGODB_URI` is used by the running application (`npm run server`), while `MONGODB_TEST_URI` is used exclusively by automated integration and E2E tests. Integration tests strip `MONGODB_URI` from the test process and abort if the connected database is not `careertrack_test`.

### Frontend (`client/.env`)

| Variable            | Description                   | Default                     |
| :------------------ | :---------------------------- | :-------------------------- |
| `VITE_API_BASE_URL` | Base URL for Express REST API | `http://localhost:5000/api` |

---

## Running the Application

- **Run both frontend and backend concurrently**:

  ```bash
  npm run dev
  ```

- **Run frontend only** (`http://localhost:5173`):

  ```bash
  npm run client
  ```

- **Run backend only** (`http://localhost:5000`):

  ```bash
  npm run server
  ```

- **Health Check**: `GET http://localhost:5000/api/health` returns `{ "status": "ok", "service": "CareerTrack API", "database": "connected", ... }` when Express and MongoDB are healthy.

---

## API Reference

| Method   | Endpoint                | Description                                                            |
| :------- | :---------------------- | :--------------------------------------------------------------------- |
| `GET`    | `/api/health`           | Service and MongoDB connection status                                  |
| `GET`    | `/api/applications`     | List applications (`search`, `status`, `jobType`, `sort`)              |
| `GET`    | `/api/applications/:id` | Get a single application by MongoDB ObjectId                           |
| `POST`   | `/api/applications`     | Create a new job application                                           |
| `PATCH`  | `/api/applications/:id` | Partially update an application or clear optional fields               |
| `DELETE` | `/api/applications/:id` | Delete an application                                                  |
| `GET`    | `/api/dashboard/stats`  | Aggregated KPIs, status distribution, recent apps, upcoming interviews |

- **Query Parameters (`GET /api/applications`)**: `search` (case-insensitive match on `companyName` or `jobRole`), `status` (`Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`), `jobType` (`Internship`, `Full-time`), and `sort` (`newest` default, or `oldest`).
- See [docs/api-specification.md](docs/api-specification.md) for complete schemas, validation rules, and error formats.

---

## Testing & Verification

```bash
npm test                  # Backend unit, integration & E2E tests (against careertrack_test)
npm run test:unit         # Backend unit, middleware & HTTP validation tests only
npm run test:integration  # Isolated careertrack_test integration tests only
npm run test:client       # Frontend Vitest unit & React component tests
npm run lint              # ESLint across client and server
npm run format:check      # Prettier formatting check
npm run build             # Vite production build
```

- **Latest Verified Results**:
  - **Backend (`npm test`)**: **24 passed, 0 failed, 0 skipped** across 5 suites (isolated `careertrack_test` database).
  - **Frontend (`npm run test:client`)**: **14 passed, 0 failed** across 2 test files.
  - **Lint, Format & Build**: `npm run lint`, `npm run format:check`, and `npm run build` all pass with zero errors.

See [docs/testing-plan.md](docs/testing-plan.md) for test architecture and manual verification steps.

---

## CodeZero Development Experience

Four genuine architecture, safety, API-client, and accessibility reviews were performed using the **Frigga CodeZero** VS Code extension (review-only; implementation and test fixes were carried out with Antigravity):

| Activity                       | Task & Scope                               | Key Verified Findings                                                                                                               | Outcome                                                                                      |
| :----------------------------- | :----------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------- |
| **1. Architecture Review**     | Reviewed Phase 1 Express & Mongoose setup  | Missing `connectDB()` wiring, missing graceful shutdown, `"careertrack": "file:.."` artifact, JSON `400` / production `500` masking | Wired DB + `SIGINT`/`SIGTERM`, cleaned `package.json`, hardened `errorHandler.js` & `helmet` |
| **2. Integration Test Safety** | Reviewed `applicationsIntegration.test.js` | Confirmed `careertrack_test` enforcement & `createdIds` cleanup; rejected contradicted `TEST_DB_URI` risk                           | Added extra `mongoose.connection.name === 'careertrack_test'` guard in cleanup hooks         |
| **3. Frontend API Client**     | Reviewed `apiClient.js`                    | Confirmed `10000ms` timeout, error normalization, field error map, and single-user scope                                            | Extended `isRequestCanceled` to also handle native `AbortError`                              |
| **4. Modal Accessibility**     | Reviewed `ConfirmDialog.jsx`               | Confirmed missing initial focus/Tab trap and missing focus restoration on close                                                     | Added Cancel initial focus, `Tab`/`Shift+Tab` trap, and trigger/fallback focus restoration   |

See [docs/codezero-usage.md](docs/codezero-usage.md) for the complete activity log.

---

## Known Limitations

- **Single-User Scope**: No authentication, login, or multi-user data isolation (intended for local or trusted demonstration environments).
- **No Server-Side Pagination**: `GET /api/applications` returns all matching records, suitable for individual job-seeker volumes.
- **Interview Rate Metric**: `interviewRate` reflects the percentage of applications _currently_ in `Interview` status rather than historical stage-conversion rates, as status history is not stored.
- **Development-Only Preview Mode**: Synthetic sample data toggle is restricted to `import.meta.env.DEV` and never persists to MongoDB.
- **MongoDB Required**: Requires a configured `MONGODB_URI` in `server/.env` to start the backend.
- **Browser Automation**: Automated Chrome DevTools inspection was unavailable on the development machine; `application-details.png` and `mobile-dashboard.png` remain to be captured manually.

---

## Future Improvements

- User authentication (JWT/session) and per-user application ownership.
- Application status transition history for funnel conversion analytics.
- Automated email/calendar reminders for upcoming interviews.
- CSV/PDF export of application history.
- Server-side pagination for large application datasets.

---

## Documentation Index

- [System Architecture & Data Model](docs/architecture.md)
- [REST API Specification](docs/api-specification.md)
- [Testing Plan & Manual Checklist](docs/testing-plan.md)
- [CodeZero Usage Log](docs/codezero-usage.md)
- [Submission Readiness Checklist](docs/submission-checklist.md)
- [Screenshot Guide](docs/screenshots/README.md)
