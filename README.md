# CareerTrack – Job Application & Placement Tracker

CareerTrack is a full-stack MERN web application built to help students, graduates, and job seekers organize job applications, track recruitment stages, manage upcoming interviews, and monitor placement progress from a centralized dashboard.

> **Current Status**: **Phase 5 Complete** — Full-stack MERN integration is complete and verified: React frontend (`http://localhost:5173`), Express API (`http://localhost:5000`), MongoDB Atlas (`careertrack`), route-based lazy loading, `AbortController` request cancellation, 12 automated frontend tests, and 24 automated backend/E2E tests (`careertrack_test`).

---

## Tech Stack

- **Frontend**: React.js (Vite), JavaScript (ES6+), CSS (custom design system), React Router, Axios, Lucide React, Recharts
- **Backend**: Node.js, Express.js, Mongoose, dotenv, CORS
- **Database**: MongoDB (configurable for local MongoDB or MongoDB Atlas via `MONGODB_URI`)
- **Tooling**: Git, npm, ESLint, Prettier

---

## Project Structure

```text
CareerTrack/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── eslint.config.js
│   └── package.json
├── server/                 # Node.js + Express backend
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
├── docs/                   # Architecture, API spec, testing plan, logs
│   ├── api-specification.md
│   ├── architecture.md
│   ├── codezero-usage.md
│   ├── implementation-plan.md
│   └── testing-plan.md
├── .gitignore
├── .prettierrc
├── package.json
└── README.md
```

---

## Getting Started

### 1. Prerequisites

- **Node.js** (v18+ recommended; verified with v24.14.1)
- **npm** (v9+ recommended; verified with v10.9.2)
- **Git**
- **MongoDB** (Local MongoDB Community Server or MongoDB Atlas account — required starting in Phase 2)

### 2. Install Dependencies

From the project root:

```bash
npm run install:all
```

### 3. Configure Environment Variables

Create `server/.env` from `server/.env.example` (never commit `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

- **Local MongoDB**: Set `MONGODB_URI=mongodb://127.0.0.1:27017/careertrack` and `MONGODB_TEST_URI=mongodb://127.0.0.1:27017/careertrack_test`
- **MongoDB Atlas**: Set `MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careertrack?retryWrites=true&w=majority` and `MONGODB_TEST_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careertrack_test?retryWrites=true&w=majority`
- **Troubleshooting**: If startup fails with `MONGODB_URI is required` or `MongoServerSelectionError`, ensure `server/.env` exists, your local `mongod` service is running (or your Atlas IP allowlist and credentials are valid).

> **Security Note**: CareerTrack is a single-user application intended for local development or trusted demonstration environments. Do not expose the unauthenticated backend as a public multi-user service.

### 4. Run Development Servers & Tests

Start both the React frontend (`http://localhost:5173`) and Express backend (`http://localhost:5000`) concurrently:

```bash
npm run dev
```

Or run them individually:

```bash
npm run client
npm run server
```

Run automated tests:

```bash
npm test                  # Backend unit, integration & E2E tests (24 tests, careertrack_test)
npm run test:client       # Frontend Vitest unit & component tests (12 tests)
npm run test:unit         # Backend unit, middleware & validation tests only
npm run test:integration  # Isolated careertrack_test integration tests
```

### 5. Linting & Formatting

```bash
npm run lint
npm run format:check
```

---

## Documentation

- [Implementation Plan](docs/implementation-plan.md)
- [System Architecture & Data Model](docs/architecture.md)
- [REST API Specification](docs/api-specification.md)
- [Testing Plan](docs/testing-plan.md)
- [CodeZero Usage Log](docs/codezero-usage.md)
