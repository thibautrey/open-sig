import { create } from 'zustand';
import {
  type RawDatasetRecord,
  type MapDefinitionRecord,
  type ViewDefinitionRecord,
  type ProjectRecord,
} from './db';

// Re-export types for convenience
export type RawDataset = RawDatasetRecord;
export type MapDefinition = MapDefinitionRecord;
export type ViewDefinition = ViewDefinitionRecord;
export type Project = ProjectRecord;

interface DataStore {
  // Data collections
  rawDatasets: RawDataset[];
  mapDefinitions: MapDefinition[];
  viewDefinitions: ViewDefinition[];
  projects: Project[];

  // Selection state
  selectedRawDataset: RawDataset | null;
  selectedMapDefinition: MapDefinition | null;
  selectedViewDefinition: ViewDefinition | null;
  selectedProject: Project | null;

  // Loading state
  isLoading: boolean;
  error: string | null;

  // Actions - Data setters (called after DB operations)
  setRawDatasets: (datasets: RawDataset[]) => void;
  setMapDefinitions: (maps: MapDefinition[]) => void;
  setViewDefinitions: (views: ViewDefinition[]) => void;
  setProjects: (projects: Project[]) => void;

  // Actions - Selection
  setSelectedRawDataset: (dataset: RawDataset | null) => void;
  setSelectedMapDefinition: (map: MapDefinition | null) => void;
  setSelectedViewDefinition: (view: ViewDefinition | null) => void;
  setSelectedProject: (project: Project | null) => void;

  // Actions - Loading state
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Actions - Optimistic updates
  addRawDataset: (dataset: RawDataset) => void;
  updateRawDataset: (id: string, data: Partial<RawDataset>) => void;
  removeRawDataset: (id: string) => void;

  addMapDefinition: (map: MapDefinition) => void;
  updateMapDefinition: (id: string, data: Partial<MapDefinition>) => void;
  removeMapDefinition: (id: string) => void;

  addViewDefinition: (view: ViewDefinition) => void;
  updateViewDefinition: (id: string, data: Partial<ViewDefinition>) => void;
  removeViewDefinition: (id: string) => void;

  addProject: (project: Project) => void;
  updateProject: (id: string, data: Partial<Project>) => void;
  removeProject: (id: string) => void;
}

export const useDataStore = create<DataStore>((set) => ({
  // Initial state
  rawDatasets: [],
  mapDefinitions: [],
  viewDefinitions: [],
  projects: [],
  selectedRawDataset: null,
  selectedMapDefinition: null,
  selectedViewDefinition: null,
  selectedProject: null,
  isLoading: true,
  error: null,

  // Data setters
  setRawDatasets: (datasets) => set({ rawDatasets: datasets }),
  setMapDefinitions: (maps) => set({ mapDefinitions: maps }),
  setViewDefinitions: (views) => set({ viewDefinitions: views }),
  setProjects: (projects) => set({ projects }),

  // Selection setters
  setSelectedRawDataset: (dataset) => set({ selectedRawDataset: dataset }),
  setSelectedMapDefinition: (map) => set({ selectedMapDefinition: map }),
  setSelectedViewDefinition: (view) => set({ selectedViewDefinition: view }),
  setSelectedProject: (project) => set({ selectedProject: project }),

  // Loading state
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // Optimistic updates for RAW datasets
  addRawDataset: (dataset) => set((state) => ({ rawDatasets: [...state.rawDatasets, dataset] })),
  updateRawDataset: (id, data) =>
    set((state) => ({
      rawDatasets: state.rawDatasets.map((d) => (d.id === id ? { ...d, ...data } : d)),
    })),
  removeRawDataset: (id) =>
    set((state) => ({
      rawDatasets: state.rawDatasets.filter((d) => d.id !== id),
      selectedRawDataset: state.selectedRawDataset?.id === id ? null : state.selectedRawDataset,
    })),

  // Optimistic updates for MAP definitions
  addMapDefinition: (map) => set((state) => ({ mapDefinitions: [...state.mapDefinitions, map] })),
  updateMapDefinition: (id, data) =>
    set((state) => ({
      mapDefinitions: state.mapDefinitions.map((m) => (m.id === id ? { ...m, ...data } : m)),
    })),
  removeMapDefinition: (id) =>
    set((state) => ({
      mapDefinitions: state.mapDefinitions.filter((m) => m.id !== id),
      selectedMapDefinition:
        state.selectedMapDefinition?.id === id ? null : state.selectedMapDefinition,
    })),

  // Optimistic updates for VIEW definitions
  addViewDefinition: (view) =>
    set((state) => ({ viewDefinitions: [...state.viewDefinitions, view] })),
  updateViewDefinition: (id, data) =>
    set((state) => ({
      viewDefinitions: state.viewDefinitions.map((v) => (v.id === id ? { ...v, ...data } : v)),
    })),
  removeViewDefinition: (id) =>
    set((state) => ({
      viewDefinitions: state.viewDefinitions.filter((v) => v.id !== id),
      selectedViewDefinition:
        state.selectedViewDefinition?.id === id ? null : state.selectedViewDefinition,
    })),

  // Optimistic updates for PROJECTS
  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
  updateProject: (id, data) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? { ...p, ...data } : p)),
    })),
  removeProject: (id) =>
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
      selectedProject: state.selectedProject?.id === id ? null : state.selectedProject,
    })),
}));
