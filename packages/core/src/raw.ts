import { z } from 'zod';

/**
 * RAW LAYER – Immutable Geospatial Datasets
 *
 * RawDataset represents a versioned, immutable geospatial dataset.
 * Once created, a dataset version cannot be modified—only appended or replaced.
 */

// Coordinate Reference System
export const crsSchema = z.object({
  type: z.literal('EPSG'),
  code: z.number().int().positive().default(4326), // WGS84 by default
});

export type CRS = z.infer<typeof crsSchema>;

// Geometry type enum
export const geometryTypeSchema = z.enum([
  'Point',
  'MultiPoint',
  'LineString',
  'MultiLineString',
  'Polygon',
  'MultiPolygon',
  'GeometryCollection',
]);

export type GeometryType = z.infer<typeof geometryTypeSchema>;

// Provenance: who created this, when, and from what source
export const provenanceSchema = z.object({
  createdBy: z.string(), // User ID or system agent
  createdAt: z.coerce.date(),
  source: z.string(), // Origin (file, API, manual, etc.)
  sourceUrl: z.string().url().optional(),
  importMethod: z.enum(['upload', 'api', 'sync', 'manual']),
  checksum: z.string().optional(), // SHA256 of original data
});

export type Provenance = z.infer<typeof provenanceSchema>;

// Dataset metadata
export const rawDatasetMetadataSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  tags: z.array(z.string()).default([]),
  license: z.string().optional(),
  attribution: z.string().optional(),
});

export type RawDatasetMetadata = z.infer<typeof rawDatasetMetadataSchema>;

// Field schema: describes the structure of attribute data
export const fieldSchema = z.object({
  name: z.string(),
  type: z.enum(['string', 'number', 'boolean', 'date', 'json']),
  nullable: z.boolean().default(false),
  unique: z.boolean().default(false),
});

export type Field = z.infer<typeof fieldSchema>;

// Full RawDataset schema
export const rawDatasetSchema = z.object({
  id: z.string().uuid(),
  version: z.number().int().positive(), // Version counter (1, 2, 3...)
  metadata: rawDatasetMetadataSchema,
  provenance: provenanceSchema,

  // Geometry specification
  geometryType: geometryTypeSchema,
  crs: crsSchema,

  // Attribute schema
  fields: z.array(fieldSchema),

  // Storage reference (where the actual features are stored)
  storageRef: z.object({
    table: z.string(), // PostgreSQL table name
    schema: z.string().default('raw'), // Database schema
  }),

  // Computed metadata
  featureCount: z.number().int().nonnegative(),
  bounds: z.object({
    minX: z.number(),
    minY: z.number(),
    maxX: z.number(),
    maxY: z.number(),
  }).optional(),

  // Lifecycle
  status: z.enum(['active', 'deprecated', 'archived']).default('active'),
  deprecatedAt: z.coerce.date().optional(),
  deprecationReason: z.string().optional(),

  // Parent reference for versioning
  parentDatasetId: z.string().uuid().optional(), // Link to previous version
});

export type RawDataset = z.infer<typeof rawDatasetSchema>;

/**
 * Create a new dataset (version 1)
 */
export function createRawDataset(
  partial: Omit<RawDataset, 'id' | 'version' | 'status'>
): RawDataset {
  return rawDatasetSchema.parse({
    ...partial,
    id: crypto.randomUUID(),
    version: 1,
    status: 'active',
  });
}

/**
 * Create a new version of an existing dataset
 */
export function createDatasetVersion(
  parent: RawDataset,
  changes: Partial<Omit<RawDataset, 'id' | 'version' | 'parentDatasetId'>>
): RawDataset {
  return rawDatasetSchema.parse({
    ...parent,
    ...changes,
    id: crypto.randomUUID(),
    version: parent.version + 1,
    parentDatasetId: parent.id,
  });
}
