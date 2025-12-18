
- **RAW**: factual, versioned geospatial data
- **MAP**: logical cartographic definitions
- **VIEW**: visual and interactive representations

Each layer depends only on the one below it — never the reverse.

---

## Why opensig?

Traditional GIS platforms mix:
- data storage
- spatial logic
- rendering
- permissions

This leads to:
- accidental data corruption
- poor reuse
- complex sharing
- unclear ownership

opensig solves this by design.

---

## Key Concepts

### RAW (Dataset)
- Source of truth
- Immutable, versioned
- No styling, no filters, no joins

### MAP (Cartography)
- Logical interpretation of RAW data
- Filters, joins, transformations
- Still no visual styling

### VIEW (Visualization)
- Styling and interaction
- Sharing and embedding
- Multiple views per map

---

## Tech Stack (Planned)

### Frontend
- React
- TypeScript
- shadcn/ui
- MapLibre GL JS
- Zustand
- TanStack Query

### Backend
- Node.js (NestJS)
- PostgreSQL + PostGIS
- GeoServer / Tegola
- Redis
- S3-compatible storage

---

## Repository Structure (Proposed)

/apps
/web # React frontend
/api # Backend API
/packages
/core # Shared domain models
/dsl # Map definition language
/ui # Design system
/docs
agents.md
spec.md

---

## Status

This project is currently in **architecture & specification phase**.

Next milestones:
- Core domain schema
- MAP definition DSL
- MVP tile pipeline
- View renderer POC

---

## License

TBD (recommended: Apache 2.0 or AGPL depending on strategy)