# opensig – Non-Goals

This document explicitly defines what opensig **will NOT do**.

Clarity on non-goals prevents scope creep and aligns expectations.

---

## 1. General-Purpose GIS Software

### ❌ Not a Goal
Replace desktop GIS tools like QGIS, ArcGIS, or GRASS GIS.

### ✅ Actual Goal
Provide a **web-native, shareable, structured** geospatial visualization platform.

### Why
Desktop GIS tools are mature, feature-rich, and designed for deep spatial analysis. opensig focuses on **collaborative web-based cartography** with strict architectural boundaries, not comprehensive GIS workflows.

---

## 2. Geospatial Database Management System

### ❌ Not a Goal
Be a direct replacement for PostGIS, SpatiaLite, or GeoPackage.

### ✅ Actual Goal
**Use** PostGIS as storage and enforce structured access through RAW/MAP/VIEW layers.

### Why
opensig adds governance, versioning, and visualization layers on top of spatial databases. It is **not** a database itself.

---

## 3. Spatial Analysis Engine

### ❌ Not a Goal
Provide advanced spatial operations like kriging, network analysis, or watershed modeling.

### ✅ Actual Goal
Support **basic spatial queries** (intersects, buffers, joins) via SQL-based MAP definitions.

### Why
opensig delegates heavy spatial computation to PostGIS. Complex analysis should be done upstream before ingesting into RAW datasets.

---

## 4. Real-Time Streaming Platform

### ❌ Not a Goal
Process live geospatial streams (e.g., real-time GPS tracking, IoT sensor feeds).

### ✅ Actual Goal
Support **periodic ingestion** of near-real-time data sources via scheduled syncs.

### Why
Real-time streaming requires fundamentally different architecture (event-driven, low-latency). opensig is optimized for **versioned, reproducible cartography**, not sub-second updates.

---

## 5. Collaborative Spatial Editing

### ❌ Not a Goal
Allow users to **edit geometries or attributes** directly in the map interface (like Felt or Google My Maps).

### ✅ Actual Goal
Collaborate on **cartographic decisions** (styles, filters, layers) via VIEW definitions. Data editing happens upstream.

### Why
Geometry editing introduces complex conflict resolution and data quality issues. opensig enforces **immutability at RAW level** and separates data management from visualization.

---

## 6. 3D / Globe Visualization

### ❌ Not a Goal (Phase 1)
Render 3D buildings, terrain, or globe views (Cesium, Mapbox GL JS 3D).

### ✅ Actual Goal
Focus on **2D vector/raster maps** for MVP.

### Why
3D adds significant complexity (rendering performance, data formats, UI controls). It's a **future enhancement**, not core functionality.

*Note: 3D is in the backlog for Phase 2+.*

---

## 7. Marketplace / Plugin System

### ❌ Not a Goal (Phase 1)
Third-party MAP/VIEW templates, plugin architecture, or extension APIs.

### ✅ Actual Goal
Provide a **core, opinionated platform** with clear architectural boundaries.

### Why
Plugins and marketplaces require mature governance, security, and compatibility layers. opensig must **stabilize core functionality first**.

*Note: Plugin system is in the backlog for future consideration.*

---

## 8. Offline-First Architecture

### ❌ Not a Goal (Phase 1)
Full offline support with local-first sync (e.g., CRDTs, service workers).

### ✅ Actual Goal
Web-first platform with **cloud-hosted data and rendering**.

### Why
Offline-first requires significant architectural investment (conflict-free data structures, background sync, client-side storage). opensig prioritizes **server-side data governance** and centralized access control.

*Note: Offline capabilities are in the backlog for mobile/field use cases.*

---

## 9. Custom Basemap Generation

### ❌ Not a Goal
Generate custom vector or raster basemaps (e.g., OpenMapTiles, Planetiler).

### ✅ Actual Goal
**Use existing basemaps** (Mapbox, MapTiler, OSM) and overlay user-defined layers via MAP/VIEW.

### Why
Basemap generation is infrastructure-heavy (global data processing, tile hosting). opensig focuses on **thematic data visualization**, not foundational cartography.

---

## 10. Print Layout Designer

### ❌ Not a Goal (Phase 1)
Advanced print layout tools (multiple map frames, scale bars, north arrows, legends as in ArcGIS Layout View).

### ✅ Actual Goal
Simple **PNG/PDF export** of current map view.

### Why
Print layout requires desktop-grade UI complexity. opensig is **web-first**. Basic export covers 80% of use cases.

*Note: Print templates are in the backlog.*

---

## 11. User-Generated Geocoding

### ❌ Not a Goal
Build a geocoding service or address parser.

### ✅ Actual Goal
**Integrate with existing geocoders** (Nominatim, Mapbox Geocoding API) for CSV uploads.

### Why
Geocoding is a solved problem with mature APIs. opensig should not reinvent it.

---

## 12. Multi-Tenant SaaS (Phase 1)

### ❌ Not a Goal (Phase 1)
Full multi-tenant SaaS with billing, organization management, and workspace isolation.

### ✅ Actual Goal
**Single-deployment, self-hosted** platform with basic user authentication.

### Why
Multi-tenancy requires significant engineering investment (data isolation, billing, compliance). MVP focuses on **core architecture and functionality**.

*Note: SaaS model is considered for future commercialization.*

---

## 13. AI-Powered Auto-Cartography

### ❌ Not a Goal (Core)
Fully automated map generation where AI decides symbology, classification, and layout without human input.

### ✅ Actual Goal
AI **assists** with style suggestions, query generation, and anomaly detection. **Humans retain final control.**

### Why
Automated cartography sacrifices interpretability and trust. opensig keeps **humans in the decision loop** while providing intelligent assistance.

---

## 14. Data Transformation Pipeline

### ❌ Not a Goal
Replace ETL tools like Apache Airflow, dbt, or FME for complex data pipelines.

### ✅ Actual Goal
Provide **simple SQL-based transformations** via MAP definitions. Complex transformations happen upstream.

### Why
opensig is not a general-purpose data pipeline tool. It assumes **reasonably clean data at RAW ingestion**.

---

## 15. Mobile App

### ❌ Not a Goal (Phase 1)
Native iOS/Android apps.

### ✅ Actual Goal
**Responsive web interface** that works on mobile browsers.

### Why
Native apps require separate development and maintenance. Progressive Web App (PWA) provides sufficient mobile experience for MVP.

*Note: Native apps are in the backlog for offline/field workflows.*

---

## Principle

> opensig is **opinionated and focused**.
> We explicitly reject features that violate RAW → MAP → VIEW separation
> or dilute the core value proposition.

---

## Decision Process

When a feature is proposed:
1. Does it fit within RAW, MAP, or VIEW?
2. Does it respect the dependency chain?
3. Is it **essential** to the core use case?
4. If not, add it to the **backlog parking lot** or reject it.

---

## Review

This document is reviewed quarterly and updated when:
- A feature request challenges scope
- An architectural boundary is questioned
- Market positioning evolves
