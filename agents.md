# Agents & Responsibilities

This document defines the core agents (human or automated) interacting with the opensig platform,
and their respective responsibilities across the data hierarchy.

opensig is built around a strict separation of concerns:

RAW DATA → MAP (Cartography Logic) → VIEW (Visualization)

Each agent operates on **one level only** unless explicitly authorized.

---

## 1. Data Agent (RAW level)

### Role

Responsible for ingesting, validating, and maintaining raw geospatial datasets.

### Responsibilities

- Import datasets (files, APIs, streams)
- Validate schema, geometry, CRS
- Manage dataset versions
- Ensure immutability of historical data
- Maintain metadata and provenance

### Permissions

- Create RAW datasets
- Read RAW datasets
- Replace or append versions
- ❌ Cannot define maps or views

### Examples

- Data engineer
- ETL pipeline
- Automated sync agent

---

## 2. Cartography Agent (Layer level)

### Role

Defines logical geospatial interpretations based on one or more RAW datasets.

### Responsibilities

- Compose datasets
- Define spatial queries and joins
- Apply filters and transformations
- Define derived geometries
- Optimize queries for performance

### Permissions

- Read RAW datasets
- Create and update layer definitions
- Refresh materialized outputs
- ❌ Cannot alter RAW data
- ❌ Cannot define visual styles

### Examples

- GIS specialist
- Spatial analyst
- Automated processing pipeline

---

## 3. Visualization Agent (VIEW level)

### Role

Transforms cartographic outputs into consumable visual representations.

### Responsibilities

- Define styles (colors, symbols, labels)
- Configure interactions
- Assemble multi-layer scenes
- Control legends, ordering, visibility
- Configure export and sharing

### Permissions

- Read Layer outputs
- Create and update VIEW definitions
- Publish and share views
- ❌ Cannot access RAW datasets directly

### Examples

- Product designer
- Analyst
- Business user
- Public sharing service

---

## 4. System Agent

### Role

Platform-level automation and orchestration.

### Responsibilities

- Cache invalidation
- Tile generation
- Permission enforcement
- Audit logging
- Background processing

### Permissions

- Read all levels
- Write only derived artifacts (tiles, caches)
- ❌ Cannot mutate user-defined definitions

---

## 5. AI Agent (Optional)

### Role

Assist users without violating data boundaries.

### Capabilities

- Suggest layer definitions
- Generate VIEW styles
- Explain datasets and maps
- Detect anomalies

### Constraints

- Must respect permission boundaries
- No direct RAW mutation
- All outputs must be explicit and reviewable

---

## Principle

> An agent may **consume downstream artifacts**
> but may **never mutate upstream sources**.

This rule is enforced at both the API and storage layers.
