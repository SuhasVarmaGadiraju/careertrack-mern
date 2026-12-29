# CareerTrack – Phased Implementation Plan

## Phase 1: Project Foundation & Architecture (Current)

- Inspect environment (Node.js, npm, Git) and initialize local Git repository.
- Establish root workspace configuration (`.gitignore`, `.prettierrc`, root `package.json` scripts).
- Scaffold React frontend (`client/`) with Vite, React Router, Axios, Lucide React, Recharts, and ESLint.
- Scaffold Express backend (`server/`) with Mongoose, dotenv, CORS, ESLint, centralized error handling, and `GET /api/health`.
- Document system architecture, MongoDB schema, REST API contract, testing plan, and CodeZero usage template.

## Phase 2: Backend Core & Database Integration

- Connect `server/src/config/db.js` to MongoDB (`MONGODB_URI` supporting local and Atlas).
- Implement `Application` Mongoose model (`server/src/models/Application.js`).
- Implement request validators (`server/src/validators/applicationValidator.js`).
- Implement CRUD controllers and routes for `/api/applications` and `/api/dashboard/stats`.
- Write and run backend integration/unit tests in `server/tests/`.

## Phase 3: Frontend Design System & Core UI

- Build responsive sidebar + topbar layout (`client/src/layouts/DashboardLayout.jsx`).
- Build reusable UI components (StatCard, StatusBadge, ConfirmDialog, ToastNotification, EmptyState, LoadingSpinner).
- Implement Axios API service layer (`client/src/services/`).
- Build Dashboard page with KPI cards, Recharts status distribution chart, recent applications, and upcoming interviews.
- Build Applications list page with search, status/type filters, date sorting, and quick status updates.
- Build Application details view and Create/Edit Application form with validation.

## Phase 4: Polish, Testing & Final Review

- End-to-end manual testing across desktop, tablet, and mobile viewports.
- Accessibility audit (keyboard navigation, form labels, focus states, ARIA attributes).
- Code quality review and refactoring with Frigga CodeZero (logged in `docs/codezero-usage.md`).
- Final README and documentation pass.
