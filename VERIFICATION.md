# Verification report

Status: expanded local demonstration, not production-ready or deployed. All parking records and approvals are simulated.

Executed 12 December 2026:

- Backend: `..\.venv\Scripts\python -m pytest -q` — 12 passed, 6 dependency/deprecation warnings. Tests cover access control, report privacy, reporting, live broadcast, expiry, QR, reviews, moderation, assistant and demo zone approval.
- SQLite migration: `alembic upgrade head` — migrated a local test database to revision `0003`; report feedback and moderation tables were verified. PostgreSQL/PostGIS was not available for testing.
- Frontend: `npx vitest run src --pool=threads --maxWorkers=1` — 3 passed. A prior concurrent run timed out starting a worker; the separate threaded run passed.
- Browser: `npx playwright test` — 2 passed in headless Microsoft Edge against local Vite and FastAPI servers. The tests exercise homepage neighbourhood selection and a two-browser report/WebSocket update. External fonts and map tiles were deliberately blocked during these tests; they do not verify external services. An initial run failed while waiting for external resources and was rerun with those requests blocked and `domcontentloaded` navigation.
- Frontend production build: `npm run build` — passed; Vite reports React Router directive and large JavaScript chunk warnings.
- Desktop screenshot checked in reduced-motion mode. The empty scene fallback found during this check was replaced with a static rendering of the procedural scene; broader browser, mobile, visual and accessibility testing has not been completed.

Not verified: actual PostgreSQL/PostGIS queries, Docker Compose, physical QR scanning, performance on ordinary devices, full screen-reader/keyboard behavior, independent security review, deployment or a real municipal pilot. The 3D model is procedural and is not a realistic Nagpur street model; the frontend is primarily JSX rather than the requested TypeScript/Tailwind architecture. Real traffic impact and statistically calibrated confidence are not available. See README and docs/PROTOTYPE.md.
