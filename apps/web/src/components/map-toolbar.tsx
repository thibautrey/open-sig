"use client"

import {
  Crosshair,
  Download,
  Grid3X3,
  Hand,
  Maximize2,
  Minus,
  MousePointer,
  Move,
  Plus,
  RotateCcw,
  Ruler,
  Upload,
  ZoomIn,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useState } from "react"

type Tool = "select" | "pan" | "zoom-in" | "measure" | "identify"

interface MapToolbarProps {
  className?: string
  onToolChange?: (tool: Tool) => void
  onZoomIn?: () => void
  onZoomOut?: () => void
  onZoomExtent?: () => void
  onResetView?: () => void
}

export function MapToolbar({
  className,
  onToolChange,
  onZoomIn,
  onZoomOut,
  onZoomExtent,
  onResetView,
}: MapToolbarProps) {
  const [activeTool, setActiveTool] = useState<Tool>("pan")

  const handleToolChange = (tool: Tool) => {
    setActiveTool(tool)
    onToolChange?.(tool)
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div
        className={cn(
          "flex flex-wrap items-center gap-1 rounded-lg border bg-background/95 p-1 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/80",
          className
        )}
      >
        {/* Selection Tools */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={activeTool === "select" ? "secondary" : "ghost"}
              size="icon"
              className="h-7 w-7 md:h-8 md:w-8"
              onClick={() => handleToolChange("select")}
            >
              <MousePointer className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Sélectionner (S)</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={activeTool === "pan" ? "secondary" : "ghost"}
              size="icon"
              className="h-7 w-7 md:h-8 md:w-8"
              onClick={() => handleToolChange("pan")}
            >
              <Hand className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Déplacer (H)</p>
          </TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="h-5 md:h-6 mx-0.5 md:mx-1" />

        {/* Zoom Tools */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={activeTool === "zoom-in" ? "secondary" : "ghost"}
              size="icon"
              className="h-7 w-7 md:h-8 md:w-8"
              onClick={() => handleToolChange("zoom-in")}
            >
              <ZoomIn className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Zoom rectangle (Z)</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 md:h-8 md:w-8"
              onClick={onZoomIn}
            >
              <Plus className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Zoom avant (+)</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 md:h-8 md:w-8"
              onClick={onZoomOut}
            >
              <Minus className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Zoom arrière (-)</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 md:h-8 md:w-8"
              onClick={onZoomExtent}
            >
              <Maximize2 className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Étendue complète (E)</p>
          </TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="hidden sm:block h-5 md:h-6 mx-0.5 md:mx-1" />

        {/* Measurement Tools - Hidden on very small screens */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={activeTool === "measure" ? "secondary" : "ghost"}
              size="icon"
              className="hidden sm:flex h-7 w-7 md:h-8 md:w-8"
              onClick={() => handleToolChange("measure")}
            >
              <Ruler className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Mesurer (M)</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={activeTool === "identify" ? "secondary" : "ghost"}
              size="icon"
              className="hidden sm:flex h-7 w-7 md:h-8 md:w-8"
              onClick={() => handleToolChange("identify")}
            >
              <Crosshair className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Identifier (I)</p>
          </TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="hidden md:block h-5 md:h-6 mx-0.5 md:mx-1" />

        {/* Actions - Hidden on small screens */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex h-7 w-7 md:h-8 md:w-8"
              onClick={onResetView}
            >
              <RotateCcw className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Réinitialiser la vue</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="hidden md:flex h-7 w-7 md:h-8 md:w-8">
              <Grid3X3 className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Basculer la grille</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}
