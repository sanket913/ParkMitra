# PARKMITRA

**Find the space. Skip the traffic.**

[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?logo=react&logoColor=142f20)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostGIS](https://img.shields.io/badge/Database-PostgreSQL%20%2B%20PostGIS-4169E1?logo=postgresql&logoColor=white)](https://postgis.net/)
[![OpenStreetMap](https://img.shields.io/badge/Maps-OpenStreetMap-7EBC6F?logo=openstreetmap&logoColor=white)](https://www.openstreetmap.org/)
[![Status](https://img.shields.io/badge/Status-Demo%20prototype-F5B94F)](#demo-and-safety-notes)

PARKMITRA is a smart parking **demonstration** for Nagpur. It brings parking discovery, community reports, in-app directions and a city administration workspace into one experience.

> **Demo data:** Locations, parking capacities, approvals and reports are simulated. They are not verified parking facilities or legal parking guidance. Availability is not guaranteed.

## Highlights

- **Explore parking:** Search, filter by vehicle and select demo locations on an interactive map.
- **In-app directions:** View a driving route, turn instructions, location tracking and automatic rerouting when supported.
- **Parking assistant:** Ask parking questions or find nearby demo locations with straight-line distance. Gemini is optional; nearby search has a local fallback.
- **Community reports:** Share and review updates without a user account. Reported availability expires rather than remaining indefinitely fresh.
- **Admin workspace:** Sign in separately to manage demo zones, review reports, explore city insights and download zone QR codes.
- **Cinematic homepage:** Follow an animated, scroll-driven introduction to the parking discovery concept.

## How it works

```mermaid
flowchart TD
    A[Open PARKMITRA] --> B[Find parking]
    B --> C[Search or explore the map]
    C --> D[Select a demo zone]
    D --> E[See capacity and report status]
    E --> F[Get in-app driving directions]
    E --> G[Share a community update]
    B --> H[Ask the parking assistant]
    H --> I[Allow location for nearby search]
    I --> D
    J[Admin sign-in] --> K[Manage zones and reports]
    K --> L[Insights and QR codes]
    G --> M[Updates and expiry]
    M --> E
```

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, GSAP, Three.js, React Leaflet |
| Backend | FastAPI, SQLAlchemy, Alembic |
| Database | SQLite for local development; PostgreSQL and PostGIS for Docker |
| Maps and routing | OpenStreetMap and OSRM |
| Assistant | Optional Gemini API with local nearby-search fallback |

## Run locally

### Prerequisites

- Python 3.10 or newer
- Node.js and npm
- Internet access for map tiles and routing

### 1. Start the backend

From the project root in PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
Set-Location backend
python -m alembic upgrade head
python -m uvicorn app.main:app --reload
```

The API runs at **http://localhost:8000**. Interactive API documentation is at **http://localhost:8000/docs**. Development uses a local SQLite database and seeds simulated data by default.

### 2. Start the frontend

Open another terminal from the project root:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The parking map is at `/map` and the separate admin login is at `/admin`.

### 3. Try the admin workspace

In development, use the **Try the demo admin account** button on the admin login page. The demo credentials are `admin@parkmitra.demo` / `parkmitra-demo`. They are for local demonstration only and must not be used in a shared deployment.

## Optional: Gemini assistant

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/).
2. Add `GEMINI_API_KEY=your-key` to a local `.env` file in the project root. The backend reads this file on startup; `.env` is ignored by Git.
3. Restart the backend. The default model is `gemini-3.1-flash-lite`; set `GEMINI_MODEL` to override it if your project supports another model.

Never put an API key in frontend code or commit it. Gemini free-tier availability and limits depend on the Google project. If the key is missing or the service is unavailable, nearby demo searches use local matching; general AI chat will report that it is unavailable.

Nearby search requests browser location permission, uses a 50 km straight-line radius and shows the closest demo location when none are within that radius. Messages may be sent to Gemini; device coordinates are sent to the PARKMITRA backend and routing service when their respective features are used, not to Gemini by the assistant. Location requires HTTPS or localhost.

## Docker and PostGIS

With Docker Desktop running, create or update a root `.env` using `.env.example` as a reference, replace the demo secrets, then run:

```powershell
docker compose up --build
```

The backend container applies Alembic migrations on startup. PostgreSQL must permit creation of the PostGIS extension. The PostGIS path has not been verified here against a live PostgreSQL server; back up existing databases before migration.

## Tests

```powershell
# From backend, with the project virtual environment installed
..\.venv\Scripts\python -m pytest -q

# From frontend
npm run build
npm test
```

Browser tests are in `frontend/e2e`; see [VERIFICATION.md](VERIFICATION.md) for their setup. See [ARCHITECTURE.md](ARCHITECTURE.md) for more implementation detail.

## Demo and safety notes

- This is a prototype, not a production-ready parking service. Demo zone approval is not municipal or legal approval.
- Capacity means total simulated spaces, not the number currently free. Community reports and confidence indicators are not guarantees.
- Directions use OSRM and OpenStreetMap data; they do not include live traffic or voice navigation. Routing needs network access and shares the route origin and destination with the routing provider.
- Admin and guest sessions, rate limits, expiry broadcasts and deployment security have prototype limitations. See [ARCHITECTURE.md](ARCHITECTURE.md) and [VERIFICATION.md](VERIFICATION.md) before any deployment.
- Never commit `.env`, API keys, local databases, dependencies or build output.
