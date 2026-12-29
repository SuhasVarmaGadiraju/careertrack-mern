# CareerTrack – Testing Plan & Verification

---

## 1. Testing Objectives

- Verify REST API contract compliance, input validation, and centralized error handling.
- Ensure MongoDB persistence, search/filtering/sorting, and dashboard aggregations are accurate.
- Verify React component rendering, accessibility, UTC date formatting, and form validation.
- Keep all destructive database tests strictly isolated to `careertrack_test`.

---

## 2. Automated Test Architecture

### Backend & End-to-End HTTP Suites (`server/tests/`)

- **Tools**: Node.js built-in test runner (`node --test --test-concurrency=1`) + Supertest.
- **Suites**:
  1. `healthAndMiddleware.test.js` — `GET /api/health`, Helmet headers, `404` handler, malformed JSON (`400`), oversized payload (`413`), and production `500` error masking.
  2. `validation.test.js` — Missing/whitespace fields, invalid enums, invalid dates, invalid URLs, unexpected fields, malformed ObjectIds, empty `PATCH` bodies, invalid query params, plus `parseStrictDate` and `escapeRegex` unit tests.
  3. `applicationsIntegration.test.js` — Full CRUD lifecycle, partial updates, clearing optional fields, isolated deletion, search/filter/sort, and dynamic `/api/dashboard/stats` against `careertrack_test`.
  4. `e2eWorkflow.test.js` — Boots an isolated HTTP server on an ephemeral port connected exclusively to `careertrack_test` and runs `Create -> Retrieve -> Search -> Filter -> Update -> Dashboard -> Delete` over real `fetch` requests.

### Test Database Isolation Safeguards

- Integration and E2E suites load `MONGODB_TEST_URI` from `server/.env` and immediately delete `process.env.MONGODB_URI` so tests can never fall back to the development database.
- Pre-connection and post-connection assertions abort immediately if the target database is not `careertrack_test`.
- Every test-created document `_id` is tracked in `createdIds` and cleaned up via `deleteMany({ _id: { $in: createdIds } })` with an additional `mongoose.connection.name === 'careertrack_test'` guard.

### Frontend Suites (`client/src/tests/`)

- **Tools**: Vitest (`^5.1.2`), React Testing Library (`^16.3.3`), jsdom.
- **Suites**:
  1. `utilsAndServices.test.js` — UTC date formatting (`formatDisplayDate`, `toDateInputValue`), `validateApplicationForm`, `isValidHttpUrl`, `extractErrorMessage`, `extractFieldErrors`, and `isRequestCanceled` (Axios + native `AbortError`).
  2. `componentsAndForms.test.jsx` — `StatusBadge` (all 5 statuses), `LoadingSpinner`, `EmptyState`, `ErrorState`, `ApplicationForm` validation/sanitization/error preservation, and `ConfirmDialog` accessibility (Cancel focus, Tab/Shift+Tab trapping, Escape, loading lock, focus restoration/fallback).

---

## 3. Latest Verified Results

- **Backend & E2E (`npm test`)**: **24 passed, 0 failed, 0 skipped** across **5 suites**.
- **Frontend (`npm run test:client`)**: **14 passed, 0 failed** across **2 files**.
- **Linting (`npm run lint`)**: **0 errors** (`client` + `server`).
- **Formatting (`npm run format:check`)**: **All matched files pass**.
- **Production Build (`npm run build`)**: Passed (`index` `267.32 kB`, lazy `DashboardPage` `369.19 kB`).

> **Scope Distinction**: Backend E2E tests verify full HTTP-to-MongoDB workflows against `careertrack_test`, and frontend tests verify components/forms in `jsdom`. They do not replace interactive browser verification across real viewports.

---

## 4. Manual Browser Verification Checklist

1. **Desktop (`1280px` / `1440px`)**:
   - Open `http://localhost:5173/` and confirm Dashboard KPIs, Recharts donut chart, Recent Applications, and Upcoming Interviews render cleanly.
   - Create an application on `/applications/new` (verify inline validation on empty submit, then save a valid record).
   - Search, filter by status/jobType, sort newest/oldest, and clear filters on `/applications`.
   - Open `/applications/:id`, verify external URL opens in a new tab, edit status on `/applications/:id/edit`, and verify Dashboard updates.
   - Delete a record via `ConfirmDialog` (test `Tab`, `Shift+Tab`, `Escape`, Cancel, and Confirm).
2. **Tablet (`768px`) & Mobile (`375px`)**:
   - Open DevTools device mode and verify zero horizontal overflow (`scrollWidth <= innerWidth`).
   - Open and close the mobile navigation drawer via the hamburger button and `Escape`.
   - Confirm `/applications` switches cleanly to the mobile card layout with accessible View/Edit/Delete buttons.
