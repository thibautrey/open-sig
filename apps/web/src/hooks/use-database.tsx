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
  mapDefinitionService,
  viewDefinitionService,
  projectService,
  type RawDatasetRecord,
  type MapDefinitionRecord,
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
  const {
    setRawDatasets,
    setMapDefinitions,
    setViewDefinitions,
    setProjects,
    setLoading,
    setError,
  } = useDataStore();

  // Use Dexie live queries for reactive updates
  const rawDatasets = useLiveQuery(() => db.rawDatasets.toArray());
  const mapDefinitions = useLiveQuery(() => db.mapDefinitions.toArray());
  const viewDefinitions = useLiveQuery(() => db.viewDefinitions.toArray());
  const projects = useLiveQuery(() => db.projects.toArray());

  // Sync to Zustand when data changes
  useEffect(() => {
    if (rawDatasets !== undefined) {
      setRawDatasets(rawDatasets);
    }
  }, [rawDatasets, setRawDatasets]);

  useEffect(() => {
    if (mapDefinitions !== undefined) {
      setMapDefinitions(mapDefinitions);
    }
  }, [mapDefinitions, setMapDefinitions]);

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
      mapDefinitions !== undefined &&
      viewDefinitions !== undefined &&
      projects !== undefined;

    setLoading(!isLoaded);
  }, [rawDatasets, mapDefinitions, viewDefinitions, projects, setLoading]);

  return {
    isLoading:
      rawDatasets === undefined || mapDefinitions === undefined || viewDefinitions === undefined,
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
        const dependentMaps = await mapDefinitionService.getByRawDatasetId(id);
        if (dependentMaps.length > 0) {
          throw new Error(`Cannot delete: ${dependentMaps.length} map(s) depend on this dataset`);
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
// MAP Definition Hooks
// ============================================

export function useMapDefinitions() {
  const { mapDefinitions, isLoading, error } = useDataStore();
  return { data: mapDefinitions, isLoading, error };
}

export function useMapDefinition(id: string | null) {
  const mapDefinition = useLiveQuery(() => (id ? db.mapDefinitions.get(id) : undefined), [id]);
  return {
    data: mapDefinition,
    isLoading: mapDefinition === undefined && id !== null,
  };
}

export function useMapDefinitionsByRawDataset(rawDatasetId: string | null) {
  const maps = useLiveQuery(
    () =>
      rawDatasetId
        ? db.mapDefinitions.filter((map) => map.inputs.includes(rawDatasetId)).toArray()
        : [],
    [rawDatasetId]
  );
  return { data: maps ?? [], isLoading: maps === undefined };
}

export function useMapDefinitionActions() {
  const { setError } = useDataStore();

  const create = useCallback(
    async (data: Omit<MapDefinitionRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        // Validate that all input datasets exist
        for (const inputId of data.inputs) {
          const exists = await rawDatasetService.getById(inputId);
          if (!exists) {
            throw new Error(`Input dataset ${inputId} not found`);
          }
        }
        const result = await mapDefinitionService.create(data);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create map definition');
        throw err;
      }
    },
    [setError]
  );

  const update = useCallback(
    async (id: string, data: Partial<Omit<MapDefinitionRecord, 'id' | 'createdAt'>>) => {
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
        const result = await mapDefinitionService.update(id, data);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update map definition');
        throw err;
      }
    },
    [setError]
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        // Check for dependent views
        const dependentViews = await viewDefinitionService.getByMapId(id);
        if (dependentViews.length > 0) {
          throw new Error(`Cannot delete: ${dependentViews.length} view(s) depend on this map`);
        }
        await mapDefinitionService.delete(id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete map definition');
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

export function useViewDefinitionsByMap(mapId: string | null) {
  const views = useLiveQuery(
    () => (mapId ? db.viewDefinitions.where('mapId').equals(mapId).toArray() : []),
    [mapId]
  );
  return { data: views ?? [], isLoading: views === undefined };
}

export function useViewDefinitionActions() {
  const { setError } = useDataStore();

  const create = useCallback(
    async (data: Omit<ViewDefinitionRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        // Validate that the map exists
        const mapExists = await mapDefinitionService.getById(data.mapId);
        if (!mapExists) {
          throw new Error(`Map definition ${data.mapId} not found`);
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
        // Validate mapId if provided
        if (data.mapId) {
          const mapExists = await mapDefinitionService.getById(data.mapId);
          if (!mapExists) {
            throw new Error(`Map definition ${data.mapId} not found`);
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
