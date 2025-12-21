# @opensig/core Implementation Summary

## ✅ Completed Tasks

All tasks from **F-1.1 Shared Domain Package (`@opensig/core`)** have been implemented:

1. ✅ Define RawDataset type
2. ✅ Define LayerDefinition type
3. ✅ Define ViewDefinition type
4. ✅ Define dependency graph rules
5. ✅ Add runtime validators (Zod)

## 📦 Package Structure

```
packages/core/
├── src/
│   ├── raw.ts              # RAW layer types & validators
│   ├── layer.ts            # LAYER types & validators
│   ├── view.ts             # VIEW layer types & validators
│   ├── dependencies.ts     # Dependency graph validation
│   ├── index.ts            # Main exports
│   └── index.test.ts       # Test suite (7 tests, all passing)
├── dist/                   # Compiled TypeScript output
├── package.json
├── tsconfig.json
└── README.md
```

## 🏗️ Architecture Implementation

### RAW Layer (`raw.ts`)

- **RawDataset** type with full schema
- Versioning system (parent-child relationships)
- Provenance tracking (source, creator, checksum)
- CRS and geometry type definitions
- Field schema for attributes
- Lifecycle management (active, deprecated, archived)
- Helper functions: `createRawDataset()`, `createDatasetVersion()`

### LAYER (`layer.ts`)

- **LayerDefinition** type with SQL-based queries
- Input binding to RAW datasets
- Materialization strategies (manual, on-input, scheduled)
- Output schema definition
- **Validation**: Prevents style/UI keywords in queries (enforces separation)
- Helper functions: `createLayerDefinition()`, `validateLayerDefinition()`

### VIEW Layer (`view.ts`)

- **ViewDefinition** type with MapLibre-compatible styles
- Map source binding (cannot access RAW directly)
- Layer configuration (paint, layout, filters)
- Interaction configuration (popups, legends)
- Viewport and controls settings
- Sharing and permissions
- **Validation**: Ensures layer sources are valid MAP references
- Helper functions: `createViewDefinition()`, `validateViewDefinition()`

### Dependency Management (`dependencies.ts`)

- Dependency graph builder
- Cycle detection
- Hierarchy validation (RAW → MAP → VIEW)
- Dependent identification
- Safe deletion checks

## 🔒 Enforced Invariants

1. **Immutability**: RAW datasets are append-only
2. **Unidirectional Flow**: RAW → MAP → VIEW (no backward dependencies)
3. **Separation of Concerns**:
   - Style keywords forbidden in MAP layer
   - VIEW cannot access RAW directly
4. **Type Safety**: Runtime validation with Zod schemas
5. **Provenance**: Every entity tracks creation metadata

## ✅ Test Coverage

All 7 tests passing:

- ✓ RawDataset creation
- ✓ MapDefinition creation
- ✓ Rejection of style keywords in MAP
- ✓ ViewDefinition creation
- ✓ Rejection of invalid source references
- ✓ Dependency graph validation
- ✓ Invalid cross-layer dependency detection

## 🚀 Next Steps

Following the task board, potential next tasks include:

### EPIC 0 – Foundations

- Setup linting & formatting
- Define commit & branch conventions
- Create ADR template

### EPIC 1 – Versioning

- Dataset versioning strategy implementation
- Map reproducibility rules
- Lineage metadata
- Audit trail model

### EPIC 2 – RAW Layer

- PostgreSQL + PostGIS setup
- Data ingestion (GeoJSON, Shapefile, CSV)
- Spatial indexing

### EPIC 3 – LAYER

- Layer Engine implementation
- DSL design (optional)
- Materialization system

## 📚 Usage Example

```typescript
import { createRawDataset, createLayerDefinition, createViewDefinition } from '@opensig/core';

// 1. Create a RAW dataset
const roads = createRawDataset({
  metadata: { name: 'Road Network' },
  provenance: {
    createdBy: 'user-123',
    createdAt: new Date(),
    source: 'roads.geojson',
    importMethod: 'upload',
  },
  geometryType: 'LineString',
  crs: { type: 'EPSG', code: 4326 },
  fields: [{ name: 'road_type', type: 'string', nullable: false, unique: false }],
  storageRef: { table: 'roads_v1', schema: 'raw' },
  featureCount: 5000,
});

// 2. Create a layer that filters highways
const highways = createLayerDefinition({
  metadata: { name: 'Highways Only' },
  inputs: [{ alias: 'roads', datasetId: roads.id }],
  query: { sql: "SELECT * FROM roads WHERE road_type = 'highway'" },
  output: {
    geometryType: 'LineString',
    fields: [{ name: 'road_type', type: 'string' }],
  },
  materialization: { enabled: true, refreshPolicy: 'manual' },
  createdBy: 'user-123',
});

// 3. Create a VIEW with visual styling
const mapView = createViewDefinition({
  metadata: { name: 'Highway Map' },
  sources: [{ alias: 'highways', mapId: highways.id, type: 'vector' }],
  layers: [
    {
      id: 'highway-lines',
      sourceAlias: 'highways',
      type: 'line',
      paint: { 'line-color': '#FF0000', 'line-width': 4 },
    },
  ],
  createdBy: 'user-123',
});
```

## 📝 Notes

- All types are runtime-validated using Zod
- The type system enforces architectural boundaries at compile time
- Validation functions catch violations at runtime
- The dependency graph ensures no circular references
- This foundation enables the rest of the platform to be built on solid principles
