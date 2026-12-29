# CareerTrack – Application Screenshots

## Captured Screenshots (Actual Running Application)

- `dashboard.png` — Desktop Dashboard (`1280px+`) showing KPI cards, Recharts status distribution donut chart, upcoming interviews, and recent applications.
- `applications.png` — Applications Management page showing the search/filter/sort toolbar, status badges, and row actions.
- `add-application.png` — Add Application form with required field indicators, date controls, URL validation hint, and notes character counter.

## Remaining Screenshots to Capture Manually

1. **`application-details.png`**
   - Open `http://localhost:5173/applications`, click any company name to open `/applications/:id`, and capture the full details card (including Edit, Delete, and Back actions).
2. **`mobile-dashboard.png`**
   - Open `http://localhost:5173/` in browser DevTools (`F12`), toggle device toolbar to **375×812** (mobile), verify zero horizontal overflow, and capture the mobile Dashboard (and optionally the open mobile navigation drawer).

> **Note**: Only use real screenshots from the running application with synthetic/non-sensitive records. Never include `.env` files or MongoDB credentials.
