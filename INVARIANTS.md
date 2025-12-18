# opensig – Invariants Enforcement Strategy

This document defines how architectural invariants are enforced across the opensig platform.

---

## Core Invariant

> RAW data → MAP logic → VIEW presentation

This unidirectional dependency chain is **the foundational invariant** of opensig.

---

## 1. Type-Level Enforcement

### TypeScript Domain Types

Located in `packages/core/src/`:

```typescript
// raw.ts - Cannot reference Map or View
export type RawDataset = { ... }

// map.ts - Can reference Raw, cannot reference View
export type MapDefinition = {
  inputs: RawDatasetId[]
  // ❌ No style or visual properties
}

// view.ts - Can reference Map, cannot mutate Raw
export type ViewDefinition = {
  mapId: MapId
  style: MapLibreStyle
  // ❌ No direct raw data access
}
```

### Zod Runtime Validation

Each type has a Zod schema that **rejects** invalid fields:

```typescript
const MapDefinitionSchema = z.object({
  inputs: z.array(RawDatasetIdSchema),
  query: z.string(),
  // Style fields are explicitly excluded
}).strict() // Reject unknown keys
```

**Enforcement Point:** API layer validates all incoming definitions.

---

## 2. API-Level Enforcement

### Endpoint Separation

```
POST /api/raw        → Create RawDataset
POST /api/maps       → Create MapDefinition
POST /api/views      → Create ViewDefinition
```

Each endpoint:
1. Validates input against Zod schema
2. Checks dependency references exist
3. Prevents circular dependencies
4. Returns typed errors for violations

### Dependency Graph Validation

Before accepting a MapDefinition:
```typescript
function validateMapInputs(inputs: RawDatasetId[]) {
  for (const id of inputs) {
    if (!rawDatasetExists(id)) {
      throw new Error(`RAW dataset ${id} does not exist`)
    }
  }
}
```

Before accepting a ViewDefinition:
```typescript
function validateViewMap(mapId: MapId) {
  if (!mapExists(mapId)) {
    throw new Error(`MAP ${mapId} does not exist`)
  }
  // ❌ Cannot reference RAW directly
  if (viewDefinition.rawDatasetId) {
    throw new InvariantViolation('VIEW cannot reference RAW directly')
  }
}
```

---

## 3. Database-Level Enforcement

### Foreign Key Constraints

```sql
CREATE TABLE maps (
  id UUID PRIMARY KEY,
  inputs UUID[] NOT NULL, -- References raw_datasets
  CONSTRAINT fk_inputs 
    FOREIGN KEY (inputs) REFERENCES raw_datasets(id)
);

CREATE TABLE views (
  id UUID PRIMARY KEY,
  map_id UUID NOT NULL,
  CONSTRAINT fk_map 
    FOREIGN KEY (map_id) REFERENCES maps(id)
  -- ❌ NO raw_dataset_id column allowed
);
```

### Check Constraints

Prevent style fields in MAP definitions:
```sql
CREATE TABLE maps (
  definition JSONB NOT NULL,
  CONSTRAINT no_style_in_map 
    CHECK (definition->>'style' IS NULL)
);
```

Prevent query fields in VIEW definitions:
```sql
CREATE TABLE views (
  definition JSONB NOT NULL,
  CONSTRAINT no_query_in_view 
    CHECK (definition->>'query' IS NULL)
);
```

---

## 4. UI-Level Enforcement

### Disabled Actions

The UI **prevents** illegal operations before they reach the API:

- RAW editor: No style controls visible
- MAP editor: No color pickers, only data transformation
- VIEW editor: Style controls enabled, but no data query modification

### Visual Dependency Graph

Shows the chain:
```
RAW → MAP → VIEW
```

Attempting to create an edge that violates direction **is disabled**.

---

## 5. Permission-Level Enforcement

Agents are scoped to specific layers (see `agents.md`):

| Agent Type        | RAW | MAP | VIEW |
|-------------------|-----|-----|------|
| Data Agent        | RW  | R   | -    |
| Cartography Agent | R   | RW  | -    |
| Visualization     | -   | R   | RW   |

Attempting cross-layer writes → `403 Forbidden`

---

## 6. Test-Level Enforcement

### Invariant Tests

Located in `packages/core/src/index.test.ts`:

```typescript
describe('Invariants', () => {
  it('MAP cannot contain style fields', () => {
    const invalid = { ...validMap, style: { color: 'red' } }
    expect(() => MapDefinitionSchema.parse(invalid)).toThrow()
  })

  it('VIEW cannot reference RAW directly', () => {
    const invalid = { ...validView, rawDatasetId: 'uuid' }
    expect(() => ViewDefinitionSchema.parse(invalid)).toThrow()
  })

  it('RAW cannot depend on MAP', () => {
    const invalid = { ...validRaw, mapId: 'uuid' }
    expect(() => RawDatasetSchema.parse(invalid)).toThrow()
  })
})
```

**CI Requirement:** These tests must pass before merge.

---

## 7. Documentation Enforcement

### Code Review Checklist

Every PR is checked for:
- [ ] Does this add a field to the wrong layer?
- [ ] Does this create a reverse dependency?
- [ ] Does this bypass validation?
- [ ] Is this tested for invariant violations?

### ADR Requirement

Any change that affects the RAW/MAP/VIEW boundary **requires an ADR**.

---

## 8. Runtime Monitoring

### Audit Logs

Every mutation is logged with:
- Who performed it
- Which layer it affects
- Dependency chain snapshot

Anomaly detection flags:
- VIEW accessing RAW storage
- MAP writing to RAW tables
- Circular dependency attempts

---

## Enforcement Hierarchy

```
1. TypeScript Types (compile-time)
2. Zod Schemas (runtime validation)
3. API Guards (request validation)
4. Database Constraints (data integrity)
5. UI Prevention (user experience)
6. Permissions (authorization)
7. Tests (regression prevention)
8. Documentation (human review)
9. Monitoring (operational safety)
```

---

## Handling Violations

### Development
- TypeScript error: Fix type
- Zod error: Fix schema or data
- Test failure: Fix code or test

### Production
- Log violation with full context
- Return 400 Bad Request with explanation
- Alert engineering team if repeated
- Block mutation, preserve existing state

---

## Review Cadence

This strategy is reviewed:
- On every major feature addition
- When a violation is detected in production
- Quarterly as part of architecture review

---

## Principle

> Invariants are enforced at **every layer** of the system.
> A single enforcement point is insufficient.
