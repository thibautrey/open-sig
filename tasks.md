# opensig – Task Board

This document acts as the canonical task tracker for the opensig project.
It replaces traditional issue trackers for early-stage development.

Tasks are grouped by **Epic → Feature → Task**.

Status legend:
- [ ] TODO
- [~] IN PROGRESS
- [x] DONE
- [!] BLOCKED

---

## EPIC 0 – Foundations & Governance

### F-0.1 Project Bootstrapping
- [x] Initialize monorepo structure
- [x] Define package boundaries (`apps`, `packages`, `docs`)
- [x] Configure TypeScript base config
- [x] Setup linting & formatting
- [x] Define commit & branch conventions

### F-0.2 Architectural Principles
- [x] Define RAW / MAP / VIEW separation
- [x] Write core specification (`spec.md`)
- [x] Define invariants enforcement strategy
- [x] Document non-goals explicitly
- [x] Create ADR template

---

## EPIC 1 – Domain Model & Core Types

### F-1.1 Shared Domain Package (`@opensig/core`)
- [x] Define RawDataset type
- [x] Define MapDefinition type
- [x] Define ViewDefinition type
- [x] Define dependency graph rules
- [x] Add runtime validators (Zod)

### F-1.2 Versioning & Provenance
- [x] Dataset versioning strategy
- [x] Map reproducibility rules
- [x] Lineage metadata (who depends on what)
- [x] Audit trail model

---

## EPIC 2 – RAW Layer (Data Ingestion)

### F-2.1 RAW Storage
- [ ] Setup PostgreSQL + PostGIS
- [ ] Define RAW tables schema
- [ ] Geometry validation pipeline
- [ ] CRS normalization
- [ ] Spatial indexing strategy

### F-2.2 Data Ingestion
- [ ] Upload GeoJSON
- [ ] Upload Shapefile
- [ ] Upload CSV + geocoding
- [ ] External API sync (placeholder)
- [ ] Dataset checksum computation

### F-2.3 RAW Governance
- [ ] Immutability enforcement
- [ ] Append vs replace logic
- [ ] Dataset deprecation strategy
- [ ] RAW permissions model

---

## EPIC 3 – MAP Layer (Cartography Logic)

### F-3.1 MAP Definition Engine
- [ ] MapDefinition schema
- [ ] Input dataset binding
- [ ] SQL-based map definitions
- [ ] Deterministic output guarantees
- [ ] Validation of forbidden fields (style, UI)

### F-3.2 Cartography DSL (Optional but Recommended)
- [ ] DSL syntax design
- [ ] DSL → SQL compiler
- [ ] Static analysis (invalid joins, CRS mismatch)
- [ ] Versioned DSL definitions

### F-3.3 MAP Materialization
- [ ] Materialized views strategy
- [ ] Refresh policies (manual / scheduled)
- [ ] Incremental recompute
- [ ] Map cache invalidation

---

## EPIC 4 – Tile & Rendering Pipeline

### F-4.1 Vector Tile Generation
- [ ] Choose tile server (Tegola / TileServer GL)
- [ ] Connect MAP outputs to tile server
- [ ] Tile caching strategy
- [ ] Tile invalidation on MAP update

### F-4.2 Raster Support (Phase 2)
- [ ] Raster storage format
- [ ] GDAL processing pipeline
- [ ] Raster tiling
- [ ] Projection handling

---

## EPIC 5 – VIEW Layer (Visualization)

### F-5.1 ViewDefinition Model
- [ ] View schema
- [ ] Map binding enforcement
- [ ] Style schema (MapLibre JSON)
- [ ] UI configuration schema

### F-5.2 Frontend Viewer
- [ ] MapLibre base integration
- [ ] Load tiles from MAP
- [ ] Apply VIEW style
- [ ] Layer ordering & visibility
- [ ] Legend rendering

### F-5.3 View Interaction
- [ ] Feature hover
- [ ] Feature selection
- [ ] Popup configuration
- [ ] Time-based filtering (if applicable)

---

## EPIC 6 – Permissions & Sharing

### F-6.1 Authentication
- [ ] Auth provider integration
- [ ] User identity model
- [ ] API auth middleware

### F-6.2 Authorization
- [ ] RAW permissions
- [ ] MAP permissions
- [ ] VIEW permissions
- [ ] Cross-level access enforcement

### F-6.3 Sharing
- [ ] Public VIEW tokens
- [ ] Read-only embeds
- [ ] Expiring links
- [ ] Share audit logs

---

## EPIC 7 – UI & UX (shadcn-based)

### F-7.1 Admin UI
- [ ] RAW dataset manager
- [ ] MAP builder interface
- [ ] VIEW editor
- [ ] Dependency visualization graph

### F-7.2 UX Guardrails
- [ ] Prevent illegal actions via UI
- [ ] Explain RAW/MAP/VIEW separation
- [ ] Dependency impact warnings
- [ ] Safe delete confirmations

---

## EPIC 8 – Collaboration & Realtime (Phase 2)

### F-8.1 Presence
- [ ] User presence in editors
- [ ] View-only presence mode

### F-8.2 Collaborative Editing
- [ ] VIEW collaborative edits
- [ ] Conflict resolution
- [ ] Change history

---

## EPIC 9 – Export & Delivery

### F-9.1 Map Export
- [ ] PNG export
- [ ] PDF export
- [ ] Print layout templates
- [ ] Legend embedding

### F-9.2 Data Export
- [ ] MAP → GeoJSON export
- [ ] MAP → CSV export
- [ ] Controlled RAW export

---

## EPIC 10 – Observability & Quality

### F-10.1 Monitoring
- [ ] Tile generation metrics
- [ ] Query performance tracking
- [ ] Cache hit ratio

### F-10.2 Testing
- [ ] Domain invariants tests
- [ ] MAP determinism tests
- [ ] Permission boundary tests
- [ ] Regression test datasets

---

## EPIC 11 – AI Assistance (Optional)

### F-11.1 AI MAP Assistant
- [ ] MAP suggestion from RAW schema
- [ ] Query explanation
- [ ] Performance warnings

### F-11.2 AI VIEW Assistant
- [ ] Style generation
- [ ] Color accessibility checks
- [ ] Legend auto-generation

---

## EPIC 12 – Release & Roadmap

### F-12.1 MVP Definition
- [ ] MVP scope validation
- [ ] Feature freeze checklist
- [ ] Demo dataset preparation

### F-12.2 Documentation
- [ ] User guide
- [ ] Developer guide
- [ ] Architecture diagrams

---

## Backlog Parking Lot

- [ ] Offline-first support
- [ ] Mobile optimization
- [ ] Cesium 3D views
- [ ] Plugin system
- [ ] Marketplace for MAP / VIEW templates

---

## Guiding Rule

> If a task violates RAW → MAP → VIEW separation,
> it is **invalid by design** and must be reworked.
