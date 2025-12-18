import { z } from 'zod';

/**
 * VIEW LAYER – Visual Presentation & Interaction
 * 
 * ViewDefinition transforms MAP outputs into visual representations.
 * Views consume cartographic data but cannot access RAW datasets directly.
 * All style and interaction logic lives here.
 */

// Map source binding
export const mapSourceSchema = z.object({
  alias: z.string(), // Source alias in the view (e.g., "main-layer")
  mapId: z.string().uuid(), // Reference to MapDefinition.id
  type: z.enum(['vector', 'raster']).default('vector'),
});

export type MapSource = z.infer<typeof mapSourceSchema>;

// MapLibre-compatible style specification
// This is a subset - you can expand based on MapLibre GL JS spec
export const paintStyleSchema = z.object({
  // Fill styles (for polygons)
  'fill-color': z.union([z.string(), z.array(z.unknown())]).optional(),
  'fill-opacity': z.number().min(0).max(1).optional(),
  'fill-outline-color': z.string().optional(),
  
  // Line styles
  'line-color': z.union([z.string(), z.array(z.unknown())]).optional(),
  'line-width': z.union([z.number(), z.array(z.unknown())]).optional(),
  'line-opacity': z.number().min(0).max(1).optional(),
  'line-dasharray': z.array(z.number()).optional(),
  
  // Circle styles (for points)
  'circle-radius': z.union([z.number(), z.array(z.unknown())]).optional(),
  'circle-color': z.union([z.string(), z.array(z.unknown())]).optional(),
  'circle-opacity': z.number().min(0).max(1).optional(),
  'circle-stroke-width': z.number().optional(),
  'circle-stroke-color': z.string().optional(),
  
  // Symbol styles
  'text-color': z.string().optional(),
  'text-halo-color': z.string().optional(),
  'text-halo-width': z.number().optional(),
  'icon-opacity': z.number().min(0).max(1).optional(),
});

export type PaintStyle = z.infer<typeof paintStyleSchema>;

// Layout properties
export const layoutStyleSchema = z.object({
  visibility: z.enum(['visible', 'none']).default('visible'),
  'text-field': z.union([z.string(), z.array(z.unknown())]).optional(),
  'text-font': z.array(z.string()).optional(),
  'text-size': z.number().optional(),
  'icon-image': z.string().optional(),
  'icon-size': z.number().optional(),
  'symbol-placement': z.enum(['point', 'line', 'line-center']).optional(),
});

export type LayoutStyle = z.infer<typeof layoutStyleSchema>;

// Layer definition
export const viewLayerSchema = z.object({
  id: z.string(),
  sourceAlias: z.string(), // Reference to MapSource.alias
  type: z.enum(['fill', 'line', 'circle', 'symbol', 'raster']),
  
  // Filtering
  filter: z.array(z.unknown()).optional(), // MapLibre filter expression
  
  // Styling
  paint: paintStyleSchema.optional(),
  layout: layoutStyleSchema.optional(),
  
  // Layer ordering
  minzoom: z.number().min(0).max(24).optional(),
  maxzoom: z.number().min(0).max(24).optional(),
  
  // Interaction
  interactive: z.boolean().default(true),
});

export type ViewLayer = z.infer<typeof viewLayerSchema>;

// Popup configuration
export const popupConfigSchema = z.object({
  enabled: z.boolean().default(false),
  fields: z.array(z.object({
    label: z.string(),
    field: z.string(), // Field name from MAP output
    format: z.enum(['text', 'number', 'date', 'url']).optional(),
  })),
  template: z.string().optional(), // HTML template with {{field}} placeholders
});

export type PopupConfig = z.infer<typeof popupConfigSchema>;

// Legend configuration
export const legendConfigSchema = z.object({
  enabled: z.boolean().default(true),
  title: z.string().optional(),
  items: z.array(z.object({
    label: z.string(),
    color: z.string().optional(),
    symbol: z.enum(['circle', 'square', 'line', 'icon']).optional(),
    iconUrl: z.string().url().optional(),
  })),
  position: z.enum(['top-left', 'top-right', 'bottom-left', 'bottom-right']).default('bottom-right'),
});

export type LegendConfig = z.infer<typeof legendConfigSchema>;

// View metadata
export const viewMetadataSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  tags: z.array(z.string()).default([]),
  thumbnail: z.string().url().optional(),
});

export type ViewMetadata = z.infer<typeof viewMetadataSchema>;

// Camera/viewport settings
export const viewportSchema = z.object({
  center: z.tuple([z.number(), z.number()]).optional(), // [lng, lat]
  zoom: z.number().min(0).max(24).optional(),
  bearing: z.number().min(0).max(360).default(0),
  pitch: z.number().min(0).max(60).default(0),
});

export type Viewport = z.infer<typeof viewportSchema>;

// Full ViewDefinition schema
export const viewDefinitionSchema = z.object({
  id: z.string().uuid(),
  metadata: viewMetadataSchema,
  
  // Map sources (one or more MAP outputs)
  sources: z.array(mapSourceSchema).min(1),
  
  // Visual layers
  layers: z.array(viewLayerSchema).min(1),
  
  // Initial viewport
  viewport: viewportSchema.optional(),
  
  // Interaction configuration
  popup: popupConfigSchema.optional(),
  legend: legendConfigSchema.optional(),
  
  // UI controls
  controls: z.object({
    navigation: z.boolean().default(true),
    scale: z.boolean().default(true),
    fullscreen: z.boolean().default(false),
    geolocate: z.boolean().default(false),
  }).optional(),
  
  // Sharing & permissions
  sharing: z.object({
    public: z.boolean().default(false),
    publicToken: z.string().optional(), // For public access
    allowEmbed: z.boolean().default(false),
    expiresAt: z.coerce.date().optional(),
  }).optional(),
  
  // Provenance
  createdBy: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  
  // Status
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
});

export type ViewDefinition = z.infer<typeof viewDefinitionSchema>;

/**
 * Validation: ensure VIEW definitions only reference MAP outputs
 */
export function validateViewDefinition(view: ViewDefinition): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Ensure all sources are valid UUIDs (MAP IDs)
  for (const source of view.sources) {
    try {
      z.string().uuid().parse(source.mapId);
    } catch {
      errors.push(`Invalid map ID: ${source.mapId}`);
    }
  }
  
  // Ensure all layers reference valid sources
  const sourceAliases = new Set(view.sources.map(s => s.alias));
  for (const layer of view.layers) {
    if (!sourceAliases.has(layer.sourceAlias)) {
      errors.push(`Layer "${layer.id}" references unknown source: "${layer.sourceAlias}"`);
    }
  }
  
  // Ensure layer IDs are unique
  const layerIds = view.layers.map(l => l.id);
  const uniqueIds = new Set(layerIds);
  if (layerIds.length !== uniqueIds.size) {
    errors.push('Layer IDs must be unique');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Create a new view definition
 */
export function createViewDefinition(
  partial: Omit<ViewDefinition, 'id' | 'createdAt' | 'updatedAt' | 'status'>
): ViewDefinition {
  const view = viewDefinitionSchema.parse({
    ...partial,
    id: crypto.randomUUID(),
    createdAt: new Date(),
    updatedAt: new Date(),
    status: 'draft',
  });
  
  const validation = validateViewDefinition(view);
  if (!validation.valid) {
    throw new Error(`Invalid view definition: ${validation.errors.join(', ')}`);
  }
  
  return view;
}
