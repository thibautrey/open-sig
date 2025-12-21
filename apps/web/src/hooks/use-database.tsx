/**
 * React hooks for database operations
 *
 * These hooks combine IndexedDB persistence with Zustand state management.
 * They use Dexie's live queries for reactive updates.
 */

'use client';

import { useCallback, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  db,
  rawDatasetService,
  layerService,
  viewDefinitionService,
  projectService,
  type RawDatasetRecord,
  type LayerRecord,
  type ViewDefinitionRecord,
  type ProjectRecord,
} from '@/lib/db';
import { useDataStore } from '@/lib/store';

// ============================================
// Database Initialization Hook
// ============================================

/**
 * Initialize the database and sync with Zustand store.
 * Call this once at the app root level.
 */
export function useInitializeDatabase() {
  const { setRawDatasets, setLayers, setViewDefinitions, setProjects, setLoading, setError } =
    useDataStore();

  // Use Dexie live queries for reactive updates
  const rawDatasets = useLiveQuery(() => db.rawDatasets.toArray());
  const layers = useLiveQuery(() => db.layers.toArray());
  const viewDefinitions = useLiveQuery(() => db.viewDefinitions.toArray());
  const projects = useLiveQuery(() => db.projects.toArray());

  // Sync to Zustand when data changes
  useEffect(() => {
    if (rawDatasets !== undefined) {
      setRawDatasets(rawDatasets);
    }
  }, [rawDatasets, setRawDatasets]);

  useEffect(() => {
    if (layers !== undefined) {
      setLayers(layers);
    }
  }, [layers, setLayers]);

  useEffect(() => {
    if (viewDefinitions !== undefined) {
      setViewDefinitions(viewDefinitions);
    }
  }, [viewDefinitions, setViewDefinitions]);

  useEffect(() => {
    if (projects !== undefined) {
      setProjects(projects);
    }
  }, [projects, setProjects]);

  // Set loading state
  useEffect(() => {
    const isLoaded =
      rawDatasets !== undefined &&
      layers !== undefined &&
      viewDefinitions !== undefined &&
      projects !== undefined;

    setLoading(!isLoaded);
  }, [rawDatasets, layers, viewDefinitions, projects, setLoading]);

  return {
    isLoading: rawDatasets === undefined || layers === undefined || viewDefinitions === undefined,
  };
}

// ============================================
// RAW Dataset Hooks
// ============================================

export function useRawDatasets() {
  const { rawDatasets, isLoading, error } = useDataStore();
  return { data: rawDatasets, isLoading, error };
}

export function useRawDataset(id: string | null) {
  const rawDataset = useLiveQuery(() => (id ? db.rawDatasets.get(id) : undefined), [id]);
  return { data: rawDataset, isLoading: rawDataset === undefined && id !== null };
}

export function useRawDatasetActions() {
  const { setError } = useDataStore();

  const create = useCallback(
    async (data: Omit<RawDatasetRecord, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => {
      try {
        const result = await rawDatasetService.create(data);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create dataset');
        throw err;
      }
    },
    [setError]
  );

  const update = useCallback(
    async (id: string, data: Partial<Omit<RawDatasetRecord, 'id' | 'createdAt'>>) => {
      try {
        const result = await rawDatasetService.update(id, data);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update dataset');
        throw err;
      }
    },
    [setError]
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        // Check for dependent maps
        const dependentMaps = await layerService.getByRawDatasetId(id);
        if (dependentMaps.length > 0) {
          throw new Error(`Cannot delete: ${dependentMaps.length} layer(s) depend on this dataset`);
        }
        await rawDatasetService.delete(id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete dataset');
        throw err;
      }
    },
    [setError]
  );

  return { create, update, remove };
}

// ============================================
// Layer Hooks
// ============================================

export function useLayers() {
  const { layers, isLoading, error } = useDataStore();
  return { data: layers, isLoading, error };
}

export function useLayer(id: string | null) {
  const layer = useLiveQuery(() => (id ? db.layers.get(id) : undefined), [id]);
  return {
    data: layer,
    isLoading: layer === undefined && id !== null,
  };
}

export function useLayersByRawDataset(rawDatasetId: string | null) {
  const layers = useLiveQuery(
    () =>
      rawDatasetId
        ? db.layers.filter((layer) => layer.inputs.includes(rawDatasetId)).toArray()
        : [],
    [rawDatasetId]
  );
  return { data: layers ?? [], isLoading: layers === undefined };
}

export function useLayerActions() {
  const { setError } = useDataStore();

  const create = useCallback(
    async (data: Omit<LayerRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        // Validate that all input datasets exist
        for (const inputId of data.inputs) {
          const exists = await rawDatasetService.getById(inputId);
          if (!exists) {
            throw new Error(`Input dataset ${inputId} not found`);
          }
        }
        const result = await layerService.create(data);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create layer');
        throw err;
      }
    },
    [setError]
  );

  const update = useCallback(
    async (id: string, data: Partial<Omit<LayerRecord, 'id' | 'createdAt'>>) => {
      try {
        // Validate inputs if provided
        if (data.inputs) {
          for (const inputId of data.inputs) {
            const exists = await rawDatasetService.getById(inputId);
            if (!exists) {
              throw new Error(`Input dataset ${inputId} not found`);
            }
          }
        }
        const result = await layerService.update(id, data);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update layer');
        throw err;
      }
    },
    [setError]
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        // Check for dependent views
        const dependentViews = await viewDefinitionService.getByLayerId(id);
        if (dependentViews.length > 0) {
          throw new Error(`Cannot delete: ${dependentViews.length} view(s) depend on this layer`);
        }
        await layerService.delete(id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete layer');
        throw err;
      }
    },
    [setError]
  );

  return { create, update, remove };
}

// ============================================
// VIEW Definition Hooks
// ============================================

export function useViewDefinitions() {
  const { viewDefinitions, isLoading, error } = useDataStore();
  return { data: viewDefinitions, isLoading, error };
}

export function useViewDefinition(id: string | null) {
  const viewDefinition = useLiveQuery(() => (id ? db.viewDefinitions.get(id) : undefined), [id]);
  return {
    data: viewDefinition,
    isLoading: viewDefinition === undefined && id !== null,
  };
}

export function useViewDefinitionsByLayer(layerId: string | null) {
  const views = useLiveQuery(
    () => (layerId ? db.viewDefinitions.where('layerId').equals(layerId).toArray() : []),
    [layerId]
  );
  return { data: views ?? [], isLoading: views === undefined };
}

export function useViewDefinitionActions() {
  const { setError } = useDataStore();

  const create = useCallback(
    async (data: Omit<ViewDefinitionRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        // Validate that the layer exists
        const layerExists = await layerService.getById(data.layerId);
        if (!layerExists) {
          throw new Error(`Layer ${data.layerId} not found`);
        }
        const result = await viewDefinitionService.create(data);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create view definition');
        throw err;
      }
    },
    [setError]
  );

  const update = useCallback(
    async (id: string, data: Partial<Omit<ViewDefinitionRecord, 'id' | 'createdAt'>>) => {
      try {
        // Validate layerId if provided
        if (data.layerId) {
          const layerExists = await layerService.getById(data.layerId);
          if (!layerExists) {
            throw new Error(`Layer ${data.layerId} not found`);
          }
        }
        const result = await viewDefinitionService.update(id, data);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update view definition');
        throw err;
      }
    },
    [setError]
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        await viewDefinitionService.delete(id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete view definition');
        throw err;
      }
    },
    [setError]
  );

  return { create, update, remove };
}

// ============================================
// PROJECT Hooks
// ============================================

export function useProjects() {
  const { projects, isLoading, error } = useDataStore();
  return { data: projects, isLoading, error };
}

export function useProject(id: string | null) {
  const project = useLiveQuery(() => (id ? db.projects.get(id) : undefined), [id]);
  return {
    data: project,
    isLoading: project === undefined && id !== null,
  };
}

export function useProjectActions() {
  const { setError } = useDataStore();

  const create = useCallback(
    async (data: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        const result = await projectService.create(data);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create project');
        throw err;
      }
    },
    [setError]
  );

  const update = useCallback(
    async (id: string, data: Partial<Omit<ProjectRecord, 'id' | 'createdAt'>>) => {
      try {
        const result = await projectService.update(id, data);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update project');
        throw err;
      }
    },
    [setError]
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        await projectService.delete(id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete project');
        throw err;
      }
    },
    [setError]
  );

  return { create, update, remove };
}
