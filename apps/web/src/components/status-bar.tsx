"use client"

import { cn } from "@/lib/utils"

interface StatusBarProps {
  className?: string
  coordinates?: { lat: number; lng: number }
  zoom?: number
  scale?: string
  crs?: string
}

export function StatusBar({
  className,
  coordinates = { lat: 48.8534, lng: 2.3488 },
  zoom = 12,
  scale = "1:50,000",
  crs = "EPSG:4326",
}: StatusBarProps) {
  return (
    <div
      className={cn(
        "flex h-7 shrink-0 items-center justify-between border-t bg-muted/50 px-2 md:px-3 text-xs text-muted-foreground overflow-x-auto",
        className
      )}
    >
      <div className="flex items-center gap-2 md:gap-4">
        <div className="flex items-center gap-1 md:gap-1.5">
          <span className="hidden sm:inline font-medium">Coord:</span>
          <span className="font-mono text-[10px] md:text-xs">
            {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
          </span>
        </div>
        <div className="h-3 w-px bg-border" />
        <div className="flex items-center gap-1 md:gap-1.5">
          <span className="hidden sm:inline font-medium">Zoom:</span>
          <span className="font-mono">{zoom}</span>
        </div>
        <div className="hidden sm:block h-3 w-px bg-border" />
        <div className="hidden sm:flex items-center gap-1.5">
          <span className="font-medium">Échelle:</span>
          <span>{scale}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        <div className="hidden md:flex items-center gap-1.5">
          <span className="font-medium">CRS:</span>
          <span>{crs}</span>
        </div>
        <div className="hidden md:block h-3 w-px bg-border" />
        <div className="flex items-center gap-1 md:gap-1.5">
          <span className="text-green-600">●</span>
          <span className="hidden sm:inline">Connecté</span>
        </div>
      </div>
    </div>
  )
}
