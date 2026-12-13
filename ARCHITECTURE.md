# Architecture

The React client uses a scroll-driven Three.js scene and Leaflet map. FastAPI and SQLAlchemy persist users, demo zones, reports, snapshots and audits. Alembic installs the baseline and, on PostgreSQL, a generated PostGIS geography point with a GiST index. Nearby recommendations use `ST_DWithin` on PostgreSQL and Haversine distance on SQLite.

Report state is recomputed from unexpired independent reporters. A periodic single-process worker compares state and confidence bands, persists snapshots on transitions and broadcasts updates to WebSocket clients. QR codes contain a signed zone identifier and only open a reporting shortcut. The assistant parses a limited set of multilingual terms and returns database-backed results. Admin analytics aggregate stored demo records; they do not infer real traffic or physical occupancy.

Confidence is not a calibrated probability; reporter reliability and historical consistency use uncalibrated feedback aggregates with neutral priors. Startup configuration validates production secrets and origins and disables demo seeding, but in-process rate limiting, browser-stored tokens and the single-process broadcast require further security and scalability work. README documents the limitations and deployment steps.
