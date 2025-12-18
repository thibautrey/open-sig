import { create } from "zustand"

export interface RawDataset {
  id: string
  name: string
  geometryType: "Point" | "LineString" | "Polygon" | "Raster"
  crs: string
  schema: Record<string, string>
  version: number
  createdAt: string
}

export interface MapDefinition {
  id: string
  name: string
  inputs: string[] // RawDataset IDs
  query: string
  outputGeometry: string
  refreshStrategy: "on-demand" | "scheduled"
}

export interface ViewDefinition {
  id: string
  name: string
  mapId: string
  style: Record<string, any>
  uiConfig: Record<string, any>
}

interface DataStore {
  rawDatasets: RawDataset[]
  mapDefinitions: MapDefinition[]
  viewDefinitions: ViewDefinition[]
  selectedRawDataset: RawDataset | null
  selectedMapDefinition: MapDefinition | null
  selectedViewDefinition: ViewDefinition | null
  setRawDatasets: (datasets: RawDataset[]) => void
  setMapDefinitions: (maps: MapDefinition[]) => void
  setViewDefinitions: (views: ViewDefinition[]) => void
  setSelectedRawDataset: (dataset: RawDataset | null) => void
  setSelectedMapDefinition: (map: MapDefinition | null) => void
  setSelectedViewDefinition: (view: ViewDefinition | null) => void
}

export const useDataStore = create<DataStore>((set) => ({
  rawDatasets: [],
  mapDefinitions: [],
  viewDefinitions: [],
  selectedRawDataset: null,
  selectedMapDefinition: null,
  selectedViewDefinition: null,
  setRawDatasets: (datasets) => set({ rawDatasets: datasets }),
  setMapDefinitions: (maps) => set({ mapDefinitions: maps }),
  setViewDefinitions: (views) => set({ viewDefinitions: views }),
  setSelectedRawDataset: (dataset) => set({ selectedRawDataset: dataset }),
  setSelectedMapDefinition: (map) => set({ selectedMapDefinition: map }),
  setSelectedViewDefinition: (view) => set({ selectedViewDefinition: view }),
}))
