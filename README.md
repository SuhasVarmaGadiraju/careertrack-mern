# CareerTrack – Job Application & Placement Tracker

CareerTrack is a full-stack MERN web application built to help students, graduates, and job seekers organize job applications, track recruitment stages, manage upcoming interviews, and monitor placement progress from a centralized dashboard.

> **Current Status**: **Phase 1 Complete** — Project scaffolding, architecture, API specification, tooling, basic React placeholder, and Express `/api/health` endpoint are set up. Full CRUD APIs, database connection, and dashboard UI will be implemented in subsequent phases.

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

Copy the example environment files (never commit actual `.env` files):

```bash
# Backend
cp server/.env.example server/.env

# Frontend
cp client/.env.example client/.env
```

### 4. Run Development Servers

Start both the React frontend (`http://localhost:5173`) and Express backend (`http://localhost:5000`) concurrently:

```bash
npm run dev
```

Or run them individually:

```bash
npm run client
npm run server
```

Verify the backend health endpoint:

```bash
curl http://localhost:5000/api/health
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
