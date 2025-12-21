import { z } from 'zod';

/**
 * LAYER – Cartographic Logic & Transformations
 *
 * LayerDefinition defines how RAW datasets are queried, transformed,
 * and composed into cartographic outputs. Layers are deterministic and
 * reproducible—same inputs + same definition = same output.
 */

// Input binding: references a RAW dataset
export const datasetInputSchema = z.object({
  alias: z.string(), // Alias used in queries (e.g., "roads", "buildings")
  datasetId: z.string().uuid(), // Reference to RawDataset.id
  version: z.number().int().positive().optional(), // Pin to specific version (optional)
});

export type DatasetInput = z.infer<typeof datasetInputSchema>;

// Layer query: SQL-based transformation logic
export const layerQuerySchema = z.object({
  // The primary query defining the map output
  // Uses aliases from inputs (e.g., SELECT * FROM roads WHERE type = 'highway')
  sql: z.string().min(1),

  // Named parameters for query (safe parameterization)
  parameters: z.record(z.union([z.string(), z.number(), z.boolean()])).optional(),

  // Output CRS (defaults to WGS84)
  outputCrs: z
    .object({
      type: z.literal('EPSG'),
      code: z.number().int().positive().default(4326),
    })
    .optional(),
});

export type LayerQuery = z.infer<typeof layerQuerySchema>;

// Refresh policy: when to recompute the map
export const refreshPolicySchema = z.enum([
  'manual', // Only on explicit refresh
  'on-input', // When any input dataset changes
  'scheduled', // On a schedule (cron-like)
]);

export type RefreshPolicy = z.infer<typeof refreshPolicySchema>;

// Layer metadata
export const layerMetadataSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  tags: z.array(z.string()).default([]),
  category: z.string().optional(), // E.g., "transportation", "boundaries"
});

export type LayerMetadata = z.infer<typeof layerMetadataSchema>;

// Materialization strategy
export const materializationSchema = z.object({
  enabled: z.boolean().default(true),
  refreshPolicy: refreshPolicySchema.default('manual'),
  lastRefreshed: z.coerce.date().optional(),
  refreshSchedule: z.string().optional(), // Cron expression if scheduled
});

export type Materialization = z.infer<typeof materializationSchema>;

// Full LayerDefinition schema
export const layerDefinitionSchema = z.object({
  id: z.string().uuid(),
  metadata: layerMetadataSchema,

  // Inputs: one or more RAW datasets
  inputs: z.array(datasetInputSchema).min(1),

  // The cartographic query
  query: layerQuerySchema,

  // Output specification
  output: z.object({
    geometryType: z.enum([
      'Point',
      'MultiPoint',
      'LineString',
      'MultiLineString',
      'Polygon',
      'MultiPolygon',
      'GeometryCollection',
    ]),
    // Output fields (derived from query)
    fields: z.array(
      z.object({
        name: z.string(),
        type: z.enum(['string', 'number', 'boolean', 'date', 'json']),
      })
    ),
  }),

  // Storage for materialized output
  storageRef: z
    .object({
      table: z.string(),
      schema: z.string().default('layer'),
    })
    .optional(),

  // Materialization settings
  materialization: materializationSchema,

  // Provenance
  createdBy: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),

  // Status
  status: z.enum(['draft', 'active', 'deprecated']).default('draft'),
});

export type LayerDefinition = z.infer<typeof layerDefinitionSchema>;

/**
 * Validation: ensure layer definitions don't contain forbidden fields
 */
export function validateLayerDefinition(layer: LayerDefinition): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check for forbidden style/UI fields in query
  const forbiddenKeywords = ['color', 'style', 'symbol', 'icon', 'label', 'opacity', 'width'];
  const lowerQuery = layer.query.sql.toLowerCase();

  for (const keyword of forbiddenKeywords) {
    if (lowerQuery.includes(keyword)) {
      errors.push(
        `Query contains forbidden UI keyword: "${keyword}". Style logic belongs in VIEW layer.`
      );
    }
  }

  // Ensure all inputs are valid UUIDs
  for (const input of layer.inputs) {
    try {
      z.string().uuid().parse(input.datasetId);
    } catch {
      errors.push(`Invalid dataset ID: ${input.datasetId}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Create a new layer definition
 */
export function createLayerDefinition(
  partial: Omit<LayerDefinition, 'id' | 'createdAt' | 'updatedAt' | 'status'>
): LayerDefinition {
  const layer = layerDefinitionSchema.parse({
    ...partial,
    id: crypto.randomUUID(),
    createdAt: new Date(),
    updatedAt: new Date(),
    status: 'draft',
  });

  const validation = validateLayerDefinition(layer);
  if (!validation.valid) {
    throw new Error(`Invalid layer definition: ${validation.errors.join(', ')}`);
  }

  return layer;
}
