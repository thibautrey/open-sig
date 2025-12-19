import { create } from "zustand"
import {
  type RawDatasetRecord,
  type MapDefinitionRecord,
  type ViewDefinitionRecord,
} from "./db"

// Re-export types for convenience
export type RawDataset = RawDatasetRecord
export type MapDefinition = MapDefinitionRecord
export type ViewDefinition = ViewDefinitionRecord

interface DataStore {
  // Data collections
  rawDatasets: RawDataset[]
  mapDefinitions: MapDefinition[]
  viewDefinitions: ViewDefinition[]

  // Selection state
  selectedRawDataset: RawDataset | null
  selectedMapDefinition: MapDefinition | null
  selectedViewDefinition: ViewDefinition | null

  // Loading state
  isLoading: boolean
  error: string | null

  // Actions - Data setters (called after DB operations)
  setRawDatasets: (datasets: RawDataset[]) => void
  setMapDefinitions: (maps: MapDefinition[]) => void
  setViewDefinitions: (views: ViewDefinition[]) => void

  // Actions - Selection
  setSelectedRawDataset: (dataset: RawDataset | null) => void
  setSelectedMapDefinition: (map: MapDefinition | null) => void
  setSelectedViewDefinition: (view: ViewDefinition | null) => void

  // Actions - Loading state
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void

  // Actions - Optimistic updates
  addRawDataset: (dataset: RawDataset) => void
  updateRawDataset: (id: string, data: Partial<RawDataset>) => void
  removeRawDataset: (id: string) => void

  addMapDefinition: (map: MapDefinition) => void
  updateMapDefinition: (id: string, data: Partial<MapDefinition>) => void
  removeMapDefinition: (id: string) => void

  addViewDefinition: (view: ViewDefinition) => void
  updateViewDefinition: (id: string, data: Partial<ViewDefinition>) => void
  removeViewDefinition: (id: string) => void
}

export const useDataStore = create<DataStore>((set) => ({
  // Initial state
  rawDatasets: [],
  mapDefinitions: [],
  viewDefinitions: [],
  selectedRawDataset: null,
  selectedMapDefinition: null,
  selectedViewDefinition: null,
  isLoading: true,
  error: null,

  // Data setters
  setRawDatasets: (datasets) => set({ rawDatasets: datasets }),
  setMapDefinitions: (maps) => set({ mapDefinitions: maps }),
  setViewDefinitions: (views) => set({ viewDefinitions: views }),

  // Selection setters
  setSelectedRawDataset: (dataset) => set({ selectedRawDataset: dataset }),
  setSelectedMapDefinition: (map) => set({ selectedMapDefinition: map }),
  setSelectedViewDefinition: (view) => set({ selectedViewDefinition: view }),

  // Loading state
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // Optimistic updates for RAW datasets
  addRawDataset: (dataset) =>
    set((state) => ({ rawDatasets: [...state.rawDatasets, dataset] })),
  updateRawDataset: (id, data) =>
    set((state) => ({
      rawDatasets: state.rawDatasets.map((d) =>
        d.id === id ? { ...d, ...data } : d
      ),
    })),
  removeRawDataset: (id) =>
    set((state) => ({
      rawDatasets: state.rawDatasets.filter((d) => d.id !== id),
      selectedRawDataset:
        state.selectedRawDataset?.id === id ? null : state.selectedRawDataset,
    })),

  // Optimistic updates for MAP definitions
  addMapDefinition: (map) =>
    set((state) => ({ mapDefinitions: [...state.mapDefinitions, map] })),
  updateMapDefinition: (id, data) =>
    set((state) => ({
      mapDefinitions: state.mapDefinitions.map((m) =>
        m.id === id ? { ...m, ...data } : m
      ),
    })),
  removeMapDefinition: (id) =>
    set((state) => ({
      mapDefinitions: state.mapDefinitions.filter((m) => m.id !== id),
      selectedMapDefinition:
        state.selectedMapDefinition?.id === id
          ? null
          : state.selectedMapDefinition,
    })),

  // Optimistic updates for VIEW definitions
  addViewDefinition: (view) =>
    set((state) => ({ viewDefinitions: [...state.viewDefinitions, view] })),
  updateViewDefinition: (id, data) =>
    set((state) => ({
      viewDefinitions: state.viewDefinitions.map((v) =>
        v.id === id ? { ...v, ...data } : v
      ),
    })),
  removeViewDefinition: (id) =>
    set((state) => ({
      viewDefinitions: state.viewDefinitions.filter((v) => v.id !== id),
      selectedViewDefinition:
        state.selectedViewDefinition?.id === id
          ? null
          : state.selectedViewDefinition,
    })),
}))
