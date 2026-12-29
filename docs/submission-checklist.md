# CareerTrack – Submission Readiness Checklist

## Verified Complete

- [x] **Functional MERN Application**: React 19 + Vite frontend, Express.js REST API, Mongoose ODM, MongoDB Atlas (`careertrack`).
- [x] **MongoDB Persistence**: `Application` schema with indexes and UTC date normalization.
- [x] **CRUD Workflows**: `POST`, `GET`, `PATCH` (partial updates + clearing optional fields), and `DELETE` endpoints integrated with React UI.
- [x] **Dashboard Statistics**: Real-time aggregation (`summary`, `statusDistribution`, `recentApplications`, `upcomingInterviews`).
- [x] **Responsive & Accessible UI**: Desktop sidebar, tablet grid, mobile drawer + card layout, `ConfirmDialog` focus trap & restoration, `StatusBadge` icons + labels.
- [x] **Backend Automated Tests**: `npm test` — 24/24 passed against isolated `careertrack_test`.
- [x] **Frontend Automated Tests**: `npm run test:client` — 14/14 passed (Vitest + React Testing Library).
- [x] **Code Quality & Build**: `npm run lint`, `npm run format:check`, and `npm run build` all pass with zero errors.
- [x] **CodeZero Documentation**: All 4 genuine CodeZero activities documented in [docs/codezero-usage.md](codezero-usage.md).
- [x] **README & Architecture Docs**: Complete [README.md](../README.md), [architecture.md](architecture.md), [api-specification.md](api-specification.md), and [testing-plan.md](testing-plan.md).
- [x] **Secret & Credential Protection**: `server/.env` and `server/.env.test` ignored by Git; zero credentials in tracked files, commit history, or frontend bundles.
- [x] **Partial Screenshots Captured**: `dashboard.png`, `applications.png`, and `add-application.png` saved in [docs/screenshots/](screenshots/).

## Remaining Manual Tasks Before Final Submission

- [ ] **Remaining Screenshots**: Capture `application-details.png` and `mobile-dashboard.png` in `docs/screenshots/` (see [docs/screenshots/README.md](screenshots/README.md)).
- [ ] **Manual Mobile/Details Browser Check**: Complete the `375px` mobile drawer and `/applications/:id` manual check in Chrome/Edge DevTools.
- [ ] **GitHub Repository Creation & Push**: Create a public GitHub repository, update `<repository-url>` in `README.md`, and push commits.
