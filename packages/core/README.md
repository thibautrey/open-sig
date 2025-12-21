# @opensig/core

Core domain types and validators for the opensig platform.

## Purpose

This package defines the fundamental data structures for opensig's three-layer architecture:

- **RAW**: Immutable geospatial datasets
- **MAP**: Cartographic logic and transformations
- **VIEW**: Visual styles and presentation

## Architecture Principles

1. **Strict Separation**: RAW → MAP → VIEW (unidirectional dependency)
2. **Immutability**: RAW data is append-only, never mutated
3. **Type Safety**: Runtime validation with Zod schemas
4. **Provenance**: Every entity tracks its lineage

## Exports

- `RawDataset`: Schema for raw geospatial data storage
- `LayerDefinition`: Schema for cartographic transformations
- `ViewDefinition`: Schema for visual presentation
- Validators for all types

## Usage

```typescript
import { RawDataset, rawDatasetSchema } from '@opensig/core';

// Validate runtime data
const dataset = rawDatasetSchema.parse(unknownData);
```
