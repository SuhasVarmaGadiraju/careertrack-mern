# CareerTrack – REST API Specification

Base URL (Development): `http://localhost:5000/api`

All request and response bodies use `application/json`.

---

## Common Response Formats

### Success (Single Resource / Action)

```json
{
  "success": true,
  "data": { ... }
}
```

### Success (Collection with Metadata)

```json
{
  "success": true,
  "count": 12,
  "data": [ ... ]
}
```

### Error Response

```json
{
  "success": false,
  "message": "Human-readable error summary",
  "errors": [
    {
      "field": "companyName",
      "message": "Company name is required"
    }
  ]
}
```

---

## Endpoints

### 1. Health Check

- **Method & Path**: `GET /api/health`
- **Status**: Implemented (Phase 1, enhanced in Phase 2)
- **Description**: Verifies that the Express server is running and reports Mongoose connection state.
- **Response (`200 OK`)**:

```json
{
  "status": "ok",
  "service": "CareerTrack API",
  "environment": "development",
  "database": "connected",
  "timestamp": "2026-12-29T12:00:00.000Z"
}
```

---

### 2. List Job Applications

- **Method & Path**: `GET /api/applications`
- **Status**: Implemented (Phase 2)
- **Description**: Retrieves all job applications with optional search, filtering, and sorting.
- **Query Parameters**:
  - `search` (string, optional): Case-insensitive partial match on `companyName` or `jobRole`.
  - `status` (string, optional): Filter by exact status (`Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`).
  - `jobType` (string, optional): Filter by exact job type (`Internship`, `Full-time`).
  - `sort` (string, optional): Sort order by `applicationDate`. Supported values: `newest` (default, `-applicationDate`), `oldest` (`+applicationDate`).
- **Response (`200 OK`)**:

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "67714a1b2c3d4e5f6a7b8c9d",
      "companyName": "Frigga Cloud Labs",
      "jobRole": "Software Developer Intern",
      "jobType": "Internship",
      "location": "Remote",
      "applicationDate": "2026-12-20T00:00:00.000Z",
      "status": "Interview",
      "interviewDate": "2026-12-30T10:00:00.000Z",
      "jobUrl": "https://example.com/jobs/sde-intern",
      "notes": "Prepare MERN stack architecture questions.",
      "createdAt": "2026-12-20T09:15:00.000Z",
      "updatedAt": "2026-12-22T14:30:00.000Z"
    }
  ]
}
```

- **Error Responses**:
  - `400 Bad Request`: Invalid `status`, `jobType`, or `sort` query parameter.

---

### 3. Get Single Job Application

- **Method & Path**: `GET /api/applications/:id`
- **Status**: Implemented (Phase 2)
- **Description**: Retrieves detailed information for a single application by MongoDB ObjectId.
- **Response (`200 OK`)**:

```json
{
  "success": true,
  "data": { ... }
}
```

- **Error Responses**:
  - `400 Bad Request`: Invalid MongoDB ObjectId format.
  - `404 Not Found`: No application found with the given `id`.

---

### 4. Create Job Application

- **Method & Path**: `POST /api/applications`
- **Status**: Implemented (Phase 2)
- **Description**: Creates a new job application record.
- **Request Body**:

```json
{
  "companyName": "Frigga Cloud Labs",
  "jobRole": "Software Developer Intern",
  "jobType": "Internship",
  "location": "Bengaluru",
  "applicationDate": "2026-12-20",
  "status": "Applied",
  "interviewDate": null,
  "jobUrl": "https://example.com/jobs/123",
  "notes": "Submitted via careers portal."
}
```

- **Validation Rules**:
  - `companyName`: Required, non-empty string, max 100 chars.
  - `jobRole`: Required, non-empty string, max 100 chars.
  - `jobType`: Required, must be `'Internship'` or `'Full-time'`.
  - `location`: Required, non-empty string, max 100 chars.
  - `applicationDate`: Required, valid ISO date (cannot be malformed).
  - `status`: Optional (defaults to `'Applied'`), must be one of `'Applied'`, `'Assessment'`, `'Interview'`, `'Selected'`, `'Rejected'`.
  - `interviewDate`: Optional, valid ISO date or `null`.
  - `jobUrl`: Optional, valid `http://` or `https://` URL if non-empty.
  - `notes`: Optional string, max 2000 chars.
- **Response (`201 Created`)**: Returns `{ "success": true, "data": <createdApplication> }`.
- **Error Responses**:
  - `400 Bad Request`: Validation failure with field-level `errors` array.

---

### 5. Update Job Application

- **Method & Path**: `PATCH /api/applications/:id`
- **Status**: Implemented (Phase 2)
- **Description**: Partially updates an existing job application (including quick status updates).
- **Request Body**: Any subset of the fields allowed in `POST /api/applications`. Optional fields can be cleared (`interviewDate: null`, `jobUrl: null` or `""`, `notes: null` or `""`). Empty bodies or unsupported fields are rejected with `400`.
- **Response (`200 OK`)**: Returns `{ "success": true, "data": <updatedApplication> }`.
- **Error Responses**:
  - `400 Bad Request`: Invalid ObjectId or validation failure on supplied fields.
  - `404 Not Found`: Application does not exist.

---

### 6. Delete Job Application

- **Method & Path**: `DELETE /api/applications/:id`
- **Status**: Implemented (Phase 2)
- **Description**: Permanently deletes a job application record.
- **Response (`200 OK`)**:

```json
{
  "success": true,
  "message": "Application deleted successfully"
}
```

- **Error Responses**:
  - `400 Bad Request`: Invalid ObjectId format.
  - `404 Not Found`: Application does not exist.

---

### 7. Dashboard Statistics

- **Method & Path**: `GET /api/dashboard/stats`
- **Status**: Implemented (Phase 2)
- **Description**: Returns aggregated placement metrics, status distribution counts, recent applications (newest 5), and upcoming interviews (`interviewDate >= now` in UTC, excluding `Selected` and `Rejected` statuses, sorted ascending).
- **Metric Definitions**:
  - `successRate`: `(Selected / Total) * 100`, rounded to 1 decimal place (`0` when `Total === 0`).
  - `interviewRate`: `(Current Interview Status / Total) * 100`, rounded to 1 decimal place. This represents the **current interview-stage rate**, not a historical interview conversion rate, because status history is not stored.
- **Response (`200 OK`)**:

```json
{
  "success": true,
  "data": {
    "summary": {
      "total": 15,
      "applied": 6,
      "assessment": 3,
      "interview": 3,
      "selected": 1,
      "rejected": 2,
      "successRate": 6.7,
      "interviewRate": 20.0
    },
    "statusDistribution": [
      { "status": "Applied", "count": 6 },
      { "status": "Assessment", "count": 3 },
      { "status": "Interview", "count": 3 },
      { "status": "Selected", "count": 1 },
      { "status": "Rejected", "count": 2 }
    ],
    "recentApplications": [ ... ],
    "upcomingInterviews": [ ... ]
  }
}
```
