"use client"

import "maplibre-gl/dist/maplibre-gl.css"

import maplibregl, { Map as MapLibreMap } from "maplibre-gl"
import { useEffect, useRef, useState } from "react"

interface MapViewerProps {
  center?: [number, number]
  zoom?: number
  className?: string
  onMapLoad?: (map: MapLibreMap) => void
}

export function MapViewer({
  center = [2.3488, 48.8534], // Paris par défaut
  zoom = 12,
  className = "",
  onMapLoad,
}: MapViewerProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<MapLibreMap | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!mapContainer.current || map.current) return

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
      center,
      zoom,
    })

    map.current.addControl(new maplibregl.NavigationControl(), "top-right")
    map.current.addControl(new maplibregl.ScaleControl(), "bottom-left")

    map.current.on("load", () => {
      setIsLoading(false)
      if (onMapLoad && map.current) {
        onMapLoad(map.current)
      }
    })

    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [center, zoom, onMapLoad])

  return (
    <div className={`relative ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted z-10">
          <p className="text-sm text-muted-foreground">Chargement de la carte...</p>
        </div>
      )}
      <div ref={mapContainer} className="h-full w-full" />
    </div>
  )
}
