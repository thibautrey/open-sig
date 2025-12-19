"use client"

import "maplibre-gl/dist/maplibre-gl.css"

import {
  Database,
  Eye,
  FileSpreadsheet,
  Hexagon,
  Layers,
  MapPin,
  Route,
  Table,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import maplibregl, { Map as MapLibreMap } from "maplibre-gl"
import { useEffect, useRef, useState } from "react"

import { Badge } from "@/components/ui/badge"
import type { RawDatasetRecord } from "@/lib/db"
import { ScrollArea } from "@/components/ui/scroll-area"

interface PreviewDatasetDialogProps {
  dataset: RawDatasetRecord | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function GeometryIcon({ type }: { type: RawDatasetRecord["geometryType"] }) {
  switch (type) {
    case "Point":
      return <MapPin className="h-5 w-5 text-blue-500" />
    case "LineString":
      return <Route className="h-5 w-5 text-green-500" />
    case "Polygon":
      return <Hexagon className="h-5 w-5 text-yellow-500" />
    case "Raster":
      return <FileSpreadsheet className="h-5 w-5 text-purple-500" />
    default:
      return <Database className="h-5 w-5 text-gray-500" />
  }
}

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function getGeoJSON(dataset: RawDatasetRecord): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: dataset.features || [],
  }
}

function MapPreview({ dataset }: { dataset: RawDatasetRecord }) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<MapLibreMap | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!mapContainer.current) return

    if (map.current) {
      map.current.remove()
      map.current = null
    }

    const geojson = getGeoJSON(dataset)
    const hasFeatures = geojson.features.length > 0

    let initialCenter: [number, number] = [2.3488, 48.8534]
    const initialZoom = 5

    if (dataset.bounds && hasFeatures) {
      const [minLng, minLat, maxLng, maxLat] = dataset.bounds
      initialCenter = [(minLng + maxLng) / 2, (minLat + maxLat) / 2]
    }

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          "osm-tiles": {
            type: "raster",
            tiles: [
              "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
              "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
              "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png",
            ],
            tileSize: 256,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          },
        },
        layers: [
          {
            id: "osm-tiles",
            type: "raster",
            source: "osm-tiles",
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: initialCenter,
      zoom: initialZoom,
    })

    map.current.addControl(new maplibregl.NavigationControl(), "top-right")

    map.current.on("load", () => {
      if (!map.current) return

      if (!hasFeatures) {
        setIsLoading(false)
        return
      }

      map.current.addSource("preview-data", {
        type: "geojson",
        data: geojson,
      })

      map.current.addLayer({
        id: "preview-points",
        type: "circle",
        source: "preview-data",
        filter: [
          "any",
          ["==", ["geometry-type"], "Point"],
          ["==", ["geometry-type"], "MultiPoint"],
        ],
        paint: {
          "circle-radius": 6,
          "circle-color": "#3b82f6",
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      })

      map.current.addLayer({
        id: "preview-lines",
        type: "line",
        source: "preview-data",
        filter: [
          "any",
          ["==", ["geometry-type"], "LineString"],
          ["==", ["geometry-type"], "MultiLineString"],
        ],
        paint: {
          "line-color": "#22c55e",
          "line-width": 3,
        },
      })

      map.current.addLayer({
        id: "preview-polygons-fill",
        type: "fill",
        source: "preview-data",
        filter: [
          "any",
          ["==", ["geometry-type"], "Polygon"],
          ["==", ["geometry-type"], "MultiPolygon"],
        ],
        paint: {
          "fill-color": "#eab308",
          "fill-opacity": 0.4,
        },
      })

      map.current.addLayer({
        id: "preview-polygons-outline",
        type: "line",
        source: "preview-data",
        filter: [
          "any",
          ["==", ["geometry-type"], "Polygon"],
          ["==", ["geometry-type"], "MultiPolygon"],
        ],
        paint: {
          "line-color": "#eab308",
          "line-width": 2,
        },
      })

      if (dataset.bounds) {
        const [minLng, minLat, maxLng, maxLat] = dataset.bounds
        map.current.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat],
          ],
          { padding: 50, maxZoom: 16 }
        )
      }

      setIsLoading(false)
    })

    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [dataset])

  const hasFeatures = (dataset.features?.length || 0) > 0

  return (
    <div className="relative h-[300px] w-full rounded-lg overflow-hidden border">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted z-10">
          <p className="text-sm text-muted-foreground">
            Chargement de la carte...
          </p>
        </div>
      )}
      {!hasFeatures && !isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/50 z-10">
          <p className="text-sm text-muted-foreground">
            Aucune donnée géographique
          </p>
        </div>
      )}
      <div ref={mapContainer} className="h-full w-full" />
    </div>
  )
}

function DataTable({ dataset }: { dataset: RawDatasetRecord }) {
  const features = dataset.features || []

  if (features.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center text-muted-foreground">
        Aucune donnée à afficher
      </div>
    )
  }

  const propertyKeys = new Set<string>()
  features.forEach((feature) => {
    if (feature.properties) {
      Object.keys(feature.properties).forEach((key) => propertyKeys.add(key))
    }
  })
  const columns = Array.from(propertyKeys)

  return (
    <div className="rounded-lg border overflow-hidden">
      <ScrollArea className="h-[250px]">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50 sticky top-0">
            <tr>
              <th className="px-3 py-2 text-left font-medium whitespace-nowrap">
                #
              </th>
              {columns.map((key) => (
                <th
                  key={key}
                  className="px-3 py-2 text-left font-medium whitespace-nowrap"
                >
                  {key}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {features.map((feature, index) => (
              <tr key={index} className="border-b hover:bg-muted/50">
                <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                  {index + 1}
                </td>
                {columns.map((key) => (
                  <td
                    key={key}
                    className="px-3 py-2 whitespace-nowrap max-w-[200px] truncate"
                  >
                    {String(feature.properties?.[key] ?? "-")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
    </div>
  )
}

export function PreviewDatasetDialog({
  dataset,
  open,
  onOpenChange,
}: PreviewDatasetDialogProps) {
  if (!dataset) return null

  const featureCount = dataset.featureCount || dataset.features?.length || 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <GeometryIcon type={dataset.geometryType} />
            <div>
              <DialogTitle className="flex items-center gap-2">
                {dataset.name}
                <Badge variant="secondary" className="ml-2">
                  v{dataset.version}
                </Badge>
              </DialogTitle>
              <DialogDescription className="mt-1">
                {dataset.geometryType} • {dataset.crs} • {featureCount} entité
                {featureCount > 1 ? "s" : ""}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="map" className="flex-1 flex flex-col min-h-0">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="map">
              <Layers className="mr-2 h-4 w-4" />
              Carte
            </TabsTrigger>
            <TabsTrigger value="table">
              <Table className="mr-2 h-4 w-4" />
              Données
            </TabsTrigger>
            <TabsTrigger value="info">
              <Eye className="mr-2 h-4 w-4" />
              Métadonnées
            </TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="flex-1 mt-4">
            <MapPreview dataset={dataset} />
          </TabsContent>

          <TabsContent value="table" className="flex-1 mt-4">
            <DataTable dataset={dataset} />
            <p className="text-xs text-muted-foreground mt-2 text-center">
              {featureCount} entité{featureCount > 1 ? "s" : ""}
            </p>
          </TabsContent>

          <TabsContent value="info" className="flex-1 mt-4">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border p-4">
                  <h4 className="text-sm font-medium mb-2">
                    Informations générales
                  </h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">ID</dt>
                      <dd className="font-mono text-xs truncate max-w-[150px]">
                        {dataset.id}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">
                        Type de géométrie
                      </dt>
                      <dd>{dataset.geometryType}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">CRS</dt>
                      <dd className="font-mono">{dataset.crs}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Source</dt>
                      <dd>{dataset.source || "upload"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Entités</dt>
                      <dd>{featureCount}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-lg border p-4">
                  <h4 className="text-sm font-medium mb-2">Historique</h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Version</dt>
                      <dd>
                        <Badge variant="secondary">v{dataset.version}</Badge>
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Créé le</dt>
                      <dd>{formatDate(dataset.createdAt)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Modifié le</dt>
                      <dd>{formatDate(dataset.updatedAt)}</dd>
                    </div>
                    {dataset.bounds && (
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Étendue</dt>
                        <dd className="font-mono text-xs">
                          {dataset.bounds.map((b) => b.toFixed(2)).join(", ")}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <h4 className="text-sm font-medium mb-2">
                  Schéma ({Object.keys(dataset.schema).length} attributs)
                </h4>
                {Object.keys(dataset.schema).length > 0 ? (
                  <div className="grid gap-2 max-h-40 overflow-y-auto">
                    {Object.entries(dataset.schema).map(([key, type]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between text-sm py-1 px-2 rounded bg-muted/50"
                      >
                        <span className="font-mono">{key}</span>
                        <Badge variant="outline" className="text-xs">
                          {type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Aucun attribut détecté dans les données.
                  </p>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
