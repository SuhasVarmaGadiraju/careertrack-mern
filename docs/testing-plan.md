# CareerTrack – Testing Plan

> **Note**: This document defines the verification strategy for Phase 1 through Phase 4. Test execution results will only be recorded after tests are actually written and run in their respective phases.

---

## 1. Testing Objectives

- Verify API contract compliance, input validation, and error handling.
- Ensure MongoDB persistence, querying, filtering, and aggregation behave accurately.
- Verify frontend UI rendering, form validation, routing, and responsive layout.
- Confirm zero regressions when adding new features.

---

## 2. Backend Testing Strategy

- **Tools**: Node.js built-in test runner (`node --test`) + Supertest.
- **Test Location**: `server/tests/`

### Implemented Backend Test Suites (Phase 2 & Phase 3)

1. **Health & Middleware (`healthAndMiddleware.test.js`)**
   - `GET /api/health` returns `200 OK`, expected JSON structure, and Helmet security headers.
   - Unknown endpoints return `404`.
   - Malformed JSON returns `400`, oversized JSON returns `413`, and production mode masks internal `500` error details.
2. **Validation & Helpers (`validation.test.js`)**
   - Rejects missing/whitespace required fields, invalid enums, invalid dates, invalid URLs, unexpected fields, malformed ObjectIds, empty `PATCH` payloads, and invalid query parameters with `400`.
   - Unit tests `parseStrictDate`, `escapeRegex`, `validateCreateApplication`, and `validateUpdateApplication`.
3. **Applications & Dashboard Integration (`applicationsIntegration.test.js`)**
   - Loads `MONGODB_TEST_URI` from `server/.env` and explicitly deletes `MONGODB_URI` in the test process so it can never fall back to the development database.
   - Enforces pre-connection and post-connection checks requiring `mongoose.connection.name === 'careertrack_test'` (aborts immediately if `careertrack` or missing).
   - Tracks created document IDs and cleans up only test-created records via `deleteMany({ _id: { $in: createdIds } })`.
   - Verifies empty DB stats, full CRUD lifecycle (defaults, timestamps, partial updates, clearing optional fields, isolated deletion, `404` checks), case-insensitive & special-character search, filters, sorting, combined queries, and dynamic dashboard stats.

### Phase 3 & Phase 5 Recorded Test Results

- **Backend & E2E Suite (`npm test` -> `node --test --test-concurrency=1 tests/*.test.js`)**:
  - **24 passed, 0 failed, 0 skipped** across **5 suites** (`healthAndMiddleware`, `validation`, `applicationsIntegration`, `e2eWorkflow` against `careertrack_test`).
  - Sequential execution (`--test-concurrency=1`) prevents parallel test files from racing on the shared `careertrack_test` database.
- **Frontend Suite (`npm run test:client` -> `vitest run`)**:
  - **12 passed, 0 failed** across **2 files** (`utilsAndServices.test.js`, `componentsAndForms.test.jsx`), covering UTC date formatting, form/URL validation, Axios error extraction, `StatusBadge`, `LoadingSpinner`, `EmptyState`, `ErrorState`, and `ApplicationForm` validation/submission.
- **Known Limitation**: Interactive browser-based visual inspection via Chrome DevTools could not run automatically because Chrome remote debugging was not active; manual browser verification steps are provided in the Phase 5 report.

---

## 3. Frontend Testing & Verification Strategy

1. **Build & Lint Verification**
   - `npm run lint` passes with zero errors in both `client/` and `server/`.
   - `npm run build` (`vite build`) produces a clean production bundle.
2. **Component & Flow Verification**
   - Dashboard renders summary cards, Recharts status distribution chart, recent applications, and upcoming interviews.
   - Empty states render meaningfully when no applications exist.
   - Create/Edit forms validate required fields and display accessible inline errors.
   - Delete action requires explicit confirmation via modal dialog before calling `DELETE /api/applications/:id`.
   - Responsive check across Desktop (`1280px+`), Tablet (`768px`), and Mobile (`375px`).

---

## 4. Phase 1 Verification Checklist

- [ ] `npm install` succeeds across root, `client/`, and `server/`
- [ ] `GET /api/health` responds with `200 OK`
- [ ] Vite dev server starts and serves the React placeholder
- [ ] `npm run lint` passes in both `client/` and `server/`
- [ ] `.env` files are ignored by Git and no secrets are committed
