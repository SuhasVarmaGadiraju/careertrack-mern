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

- **Tools**: Node.js built-in test runner (`node --test`) or Vitest/Jest + Supertest (to be finalized in Phase 2).
- **Test Location**: `server/tests/`

### Planned Test Suites

1. **Health Endpoint (`health.test.js`)**
   - `GET /api/health` returns `200 OK` and expected JSON structure.
2. **Application CRUD & Validation (`applications.test.js`)**
   - `POST /api/applications` creates a valid application and returns `201`.
   - `POST /api/applications` rejects missing required fields (`companyName`, `jobRole`, `jobType`, `location`) with `400`.
   - `POST /api/applications` rejects invalid enum values (`status`, `jobType`) and malformed `jobUrl` with `400`.
   - `GET /api/applications` returns all applications sorted newest-first by default.
   - `GET /api/applications?search=...&status=...&jobType=...&sort=oldest` filters and sorts accurately.
   - `GET /api/applications/:id` returns `400` for malformed ObjectId and `404` for non-existent ID.
   - `PATCH /api/applications/:id` updates status or fields and returns `200`.
   - `DELETE /api/applications/:id` removes the record and returns `200`.
3. **Dashboard Statistics (`dashboard.test.js`)**
   - `GET /api/dashboard/stats` returns accurate counts per status, success rate, recent applications (limit 5), and upcoming interviews (future `interviewDate` sorted ascending).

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
