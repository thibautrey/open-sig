/**
 * IndexedDB Database using Dexie.js
 *
 * Browser-based persistence for the RAW → MAP → VIEW data hierarchy.
 */

import Dexie, { type EntityTable } from 'dexie';

// Types matching the core domain model
export interface RawDatasetRecord {
  id: string;
  name: string;
  geometryType: 'Point' | 'LineString' | 'Polygon' | 'Raster';
  crs: string;
  schema: Record<string, string>;
  features: GeoJSON.Feature[]; // Actual GeoJSON features
  featureCount: number;
  bounds?: [number, number, number, number]; // [minLng, minLat, maxLng, maxLat]
  version: number;
  checksum?: string;
  source?: 'upload' | 'api' | 'sync';
  createdAt: string;
  updatedAt: string;
}

export interface LayerRecord {
  id: string;
  name: string;
  inputs: string[]; // RawDataset IDs
  query: string;
  transforms?: string[];
  outputGeometry: string;
  refreshStrategy: 'on-demand' | 'scheduled';
  cachePolicy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ViewDefinitionRecord {
  id: string;
  name: string;
  layerId: string;
  style: Record<string, unknown>;
  uiConfig: Record<string, unknown>;
  visibilityRules?: Record<string, unknown>;
  permissions?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectRecord {
  id: string;
  name: string;
  description?: string;
  rawDatasetIds: string[]; // IDs of associated raw datasets
  layerIds: string[]; // IDs of associated layers
  viewDefinitionIds: string[]; // IDs of associated view definitions
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

// Database class with typed tables
class OpenSigDatabase extends Dexie {
  rawDatasets!: EntityTable<RawDatasetRecord, 'id'>;
  layers!: EntityTable<LayerRecord, 'id'>;
  viewDefinitions!: EntityTable<ViewDefinitionRecord, 'id'>;
  projects!: EntityTable<ProjectRecord, 'id'>;

  constructor() {
    super('opensig');

    this.version(3).stores({
      // Primary key is 'id', indexed fields after comma
      rawDatasets: 'id, name, geometryType, createdAt',
      layers: 'id, name, createdAt',
      viewDefinitions: 'id, name, layerId, createdAt',
      projects: 'id, name, createdAt',
    });
  }
}

// Singleton instance
export const db = new OpenSigDatabase();

// Helper to generate UUIDs
export function generateId(): string {
  return crypto.randomUUID();
}

// Helper to get current ISO timestamp
export function now(): string {
  return new Date().toISOString();
}

// ============================================
// RAW Dataset Operations
// ============================================

export const rawDatasetService = {
  async getAll(): Promise<RawDatasetRecord[]> {
    return db.rawDatasets.toArray();
  },

  async getById(id: string): Promise<RawDatasetRecord | undefined> {
    return db.rawDatasets.get(id);
  },

  async create(
    data: Omit<RawDatasetRecord, 'id' | 'createdAt' | 'updatedAt' | 'version'>
  ): Promise<RawDatasetRecord> {
    const record: RawDatasetRecord = {
      ...data,
      id: generateId(),
      version: 1,
      createdAt: now(),
      updatedAt: now(),
    };
    await db.rawDatasets.add(record);
    return record;
  },

  async update(
    id: string,
    data: Partial<Omit<RawDatasetRecord, 'id' | 'createdAt'>>
  ): Promise<RawDatasetRecord | undefined> {
    const existing = await db.rawDatasets.get(id);
    if (!existing) return undefined;

    const updated: RawDatasetRecord = {
      ...existing,
      ...data,
      version: existing.version + 1,
      updatedAt: now(),
    };
    await db.rawDatasets.put(updated);
    return updated;
  },

  async delete(id: string): Promise<boolean> {
    const existing = await db.rawDatasets.get(id);
    if (!existing) return false;
    await db.rawDatasets.delete(id);
    return true;
  },

  async deleteAll(): Promise<void> {
    await db.rawDatasets.clear();
  },
};

// ============================================
// Layer Operations
// ============================================

export const layerService = {
  async getAll(): Promise<LayerRecord[]> {
    return db.layers.toArray();
  },

  async getById(id: string): Promise<LayerRecord | undefined> {
    return db.layers.get(id);
  },

  async getByRawDatasetId(rawId: string): Promise<LayerRecord[]> {
    return db.layers.filter((layer) => layer.inputs.includes(rawId)).toArray();
  },

  async create(data: Omit<LayerRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<LayerRecord> {
    const record: LayerRecord = {
      ...data,
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
    };
    await db.layers.add(record);
    return record;
  },

  async update(
    id: string,
    data: Partial<Omit<LayerRecord, 'id' | 'createdAt'>>
  ): Promise<LayerRecord | undefined> {
    const existing = await db.layers.get(id);
    if (!existing) return undefined;

    const updated: LayerRecord = {
      ...existing,
      ...data,
      updatedAt: now(),
    };
    await db.layers.put(updated);
    return updated;
  },

  async delete(id: string): Promise<boolean> {
    const existing = await db.layers.get(id);
    if (!existing) return false;
    await db.layers.delete(id);
    return true;
  },

  async deleteAll(): Promise<void> {
    await db.layers.clear();
  },
};

// ============================================
// VIEW Definition Operations
// ============================================

export const viewDefinitionService = {
  async getAll(): Promise<ViewDefinitionRecord[]> {
    return db.viewDefinitions.toArray();
  },

  async getById(id: string): Promise<ViewDefinitionRecord | undefined> {
    return db.viewDefinitions.get(id);
  },

  async getByLayerId(layerId: string): Promise<ViewDefinitionRecord[]> {
    return db.viewDefinitions.where('layerId').equals(layerId).toArray();
  },

  async create(
    data: Omit<ViewDefinitionRecord, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<ViewDefinitionRecord> {
    const record: ViewDefinitionRecord = {
      ...data,
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
    };
    await db.viewDefinitions.add(record);
    return record;
  },

  async update(
    id: string,
    data: Partial<Omit<ViewDefinitionRecord, 'id' | 'createdAt'>>
  ): Promise<ViewDefinitionRecord | undefined> {
    const existing = await db.viewDefinitions.get(id);
    if (!existing) return undefined;

    const updated: ViewDefinitionRecord = {
      ...existing,
      ...data,
      updatedAt: now(),
    };
    await db.viewDefinitions.put(updated);
    return updated;
  },

  async delete(id: string): Promise<boolean> {
    const existing = await db.viewDefinitions.get(id);
    if (!existing) return false;
    await db.viewDefinitions.delete(id);
    return true;
  },

  async deleteAll(): Promise<void> {
    await db.viewDefinitions.clear();
  },
};

// ============================================
// PROJECT Operations
// ============================================

export const projectService = {
  async getAll(): Promise<ProjectRecord[]> {
    return db.projects.toArray();
  },

  async getById(id: string): Promise<ProjectRecord | undefined> {
    return db.projects.get(id);
  },

  async create(
    data: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<ProjectRecord> {
    const record: ProjectRecord = {
      ...data,
      id: generateId(),
      createdAt: now(),
      updatedAt: now(),
    };
    await db.projects.add(record);
    return record;
  },

  async update(
    id: string,
    data: Partial<Omit<ProjectRecord, 'id' | 'createdAt'>>
  ): Promise<ProjectRecord | undefined> {
    const existing = await db.projects.get(id);
    if (!existing) return undefined;

    const updated: ProjectRecord = {
      ...existing,
      ...data,
      updatedAt: now(),
    };
    await db.projects.put(updated);
    return updated;
  },

  async delete(id: string): Promise<boolean> {
    const existing = await db.projects.get(id);
    if (!existing) return false;
    await db.projects.delete(id);
    return true;
  },

  async deleteAll(): Promise<void> {
    await db.projects.clear();
  },
};

// ============================================
// Database Utilities
// ============================================

export const dbUtils = {
  /**
   * Clear all data from all tables
   */
  async clearAll(): Promise<void> {
    await Promise.all([
      db.rawDatasets.clear(),
      db.layers.clear(),
      db.viewDefinitions.clear(),
      db.projects.clear(),
    ]);
  },

  /**
   * Export all data as JSON
   */
  async exportAll(): Promise<{
    rawDatasets: RawDatasetRecord[];
    layers: LayerRecord[];
    viewDefinitions: ViewDefinitionRecord[];
  }> {
    const [rawDatasets, layers, viewDefinitions] = await Promise.all([
      db.rawDatasets.toArray(),
      db.layers.toArray(),
      db.viewDefinitions.toArray(),
    ]);
    return { rawDatasets, layers, viewDefinitions };
  },

  /**
   * Import data from JSON (replaces existing data)
   */
  async importAll(data: {
    rawDatasets?: RawDatasetRecord[];
    layers?: LayerRecord[];
    viewDefinitions?: ViewDefinitionRecord[];
  }): Promise<void> {
    await db.transaction('rw', [db.rawDatasets, db.layers, db.viewDefinitions], async () => {
      if (data.rawDatasets) {
        await db.rawDatasets.clear();
        await db.rawDatasets.bulkAdd(data.rawDatasets);
      }
      if (data.layers) {
        await db.layers.clear();
        await db.layers.bulkAdd(data.layers);
      }
      if (data.viewDefinitions) {
        await db.viewDefinitions.clear();
        await db.viewDefinitions.bulkAdd(data.viewDefinitions);
      }
    });
  },
};
