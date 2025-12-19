"use client"

import {
  AlertCircle,
  CheckCircle2,
  FileJson,
  Loader2,
  Upload,
  X,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useCallback, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { RawDatasetRecord } from "@/lib/db"
import { useRawDatasetActions } from "@/hooks/use-database"

interface ImportDatasetDialogProps {
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

type GeometryType = RawDatasetRecord["geometryType"]

interface ParsedGeoJSON {
  features: GeoJSON.Feature[]
  geometryType: GeometryType
  schema: Record<string, string>
  featureCount: number
  bounds: [number, number, number, number]
}

function detectGeometryType(features: GeoJSON.Feature[]): GeometryType {
  if (features.length === 0) return "Point"

  const types = new Set<string>()
  for (const feature of features) {
    if (feature.geometry) {
      // Handle Multi* types by mapping to their base type
      const geoType = feature.geometry.type
      if (geoType.startsWith("Multi")) {
        types.add(geoType.replace("Multi", ""))
      } else {
        types.add(geoType)
      }
    }
  }

  // If mixed, prefer Polygon > LineString > Point
  if (types.has("Polygon")) return "Polygon"
  if (types.has("LineString")) return "LineString"
  return "Point"
}

function inferSchema(features: GeoJSON.Feature[]): Record<string, string> {
  const schema: Record<string, string> = {}

  for (const feature of features) {
    if (feature.properties) {
      for (const [key, value] of Object.entries(feature.properties)) {
        if (!(key in schema)) {
          if (typeof value === "number") {
            schema[key] = Number.isInteger(value) ? "integer" : "float"
          } else if (typeof value === "boolean") {
            schema[key] = "boolean"
          } else if (value instanceof Date) {
            schema[key] = "date"
          } else {
            schema[key] = "string"
          }
        }
      }
    }
  }

  return schema
}

function calculateBounds(
  features: GeoJSON.Feature[]
): [number, number, number, number] {
  let minLng = Infinity
  let minLat = Infinity
  let maxLng = -Infinity
  let maxLat = -Infinity

  function processCoord(coord: number[]) {
    if (coord.length >= 2) {
      minLng = Math.min(minLng, coord[0])
      maxLng = Math.max(maxLng, coord[0])
      minLat = Math.min(minLat, coord[1])
      maxLat = Math.max(maxLat, coord[1])
    }
  }

  function processCoords(coords: unknown) {
    if (!Array.isArray(coords)) return

    if (typeof coords[0] === "number") {
      processCoord(coords as number[])
    } else {
      for (const c of coords) {
        processCoords(c)
      }
    }
  }

  for (const feature of features) {
    if (feature.geometry && "coordinates" in feature.geometry) {
      processCoords(feature.geometry.coordinates)
    }
  }

  // Default to world bounds if no valid coordinates
  if (!isFinite(minLng)) {
    return [-180, -90, 180, 90]
  }

  return [minLng, minLat, maxLng, maxLat]
}

function parseGeoJSON(content: string): ParsedGeoJSON {
  const parsed = JSON.parse(content)

  let features: GeoJSON.Feature[] = []

  if (parsed.type === "FeatureCollection") {
    features = parsed.features || []
  } else if (parsed.type === "Feature") {
    features = [parsed]
  } else if (parsed.type && parsed.coordinates) {
    // Raw geometry
    features = [
      {
        type: "Feature",
        properties: {},
        geometry: parsed,
      },
    ]
  } else {
    throw new Error("Format GeoJSON invalide")
  }

  return {
    features,
    geometryType: detectGeometryType(features),
    schema: inferSchema(features),
    featureCount: features.length,
    bounds: calculateBounds(features),
  }
}

export function ImportDatasetDialog({
  trigger,
  open: controlledOpen,
  onOpenChange,
}: ImportDatasetDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen
  const setOpen = onOpenChange ?? setInternalOpen

  const { create } = useRawDatasetActions()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Form state
  const [name, setName] = useState("")
  const [crs, setCrs] = useState("EPSG:4326")

  // File state
  const [file, setFile] = useState<File | null>(null)
  const [parsedData, setParsedData] = useState<ParsedGeoJSON | null>(null)
  const [parseError, setParseError] = useState<string | null>(null)
  const [isParsing, setIsParsing] = useState(false)

  const resetForm = useCallback(() => {
    setName("")
    setCrs("EPSG:4326")
    setFile(null)
    setParsedData(null)
    setParseError(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }, [])

  const handleOpenChange = useCallback(
    (newOpen: boolean) => {
      if (!newOpen) {
        resetForm()
      }
      setOpen(newOpen)
    },
    [setOpen, resetForm]
  )

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0]
      if (!selectedFile) return

      setFile(selectedFile)
      setParseError(null)
      setParsedData(null)
      setIsParsing(true)

      // Auto-fill name from filename
      if (!name) {
        const fileName = selectedFile.name.replace(/\.(geo)?json$/i, "")
        setName(fileName)
      }

      try {
        const content = await selectedFile.text()
        const parsed = parseGeoJSON(content)
        setParsedData(parsed)
      } catch (err) {
        setParseError(
          err instanceof Error ? err.message : "Erreur lors de l'analyse du fichier"
        )
      } finally {
        setIsParsing(false)
      }
    },
    [name]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile && droppedFile.name.match(/\.(geo)?json$/i)) {
        // Create a synthetic event to reuse handleFileChange
        const dataTransfer = new DataTransfer()
        dataTransfer.items.add(droppedFile)
        if (fileInputRef.current) {
          fileInputRef.current.files = dataTransfer.files
          handleFileChange({
            target: { files: dataTransfer.files },
          } as React.ChangeEvent<HTMLInputElement>)
        }
      }
    },
    [handleFileChange]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError("Le nom du dataset est requis")
      return
    }

    if (!parsedData) {
      setError("Veuillez importer un fichier GeoJSON valide")
      return
    }

    setIsSubmitting(true)

    try {
      await create({
        name: name.trim(),
        geometryType: parsedData.geometryType,
        crs,
        schema: parsedData.schema,
        features: parsedData.features,
        featureCount: parsedData.featureCount,
        bounds: parsedData.bounds,
        source: "upload",
      })
      handleOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la création")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileJson className="h-5 w-5 text-primary" />
              Importer un dataset
            </DialogTitle>
            <DialogDescription>
              Importez un fichier GeoJSON pour créer un nouveau dataset géospatial.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* File Drop Zone */}
            <div className="grid gap-2">
              <Label>Fichier GeoJSON *</Label>
              <div
                className={`
                  relative border-2 border-dashed rounded-lg p-6 text-center
                  transition-colors cursor-pointer
                  ${file ? "border-primary/50 bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"}
                  ${parseError ? "border-destructive/50 bg-destructive/5" : ""}
                `}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.geojson"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={isSubmitting}
                />

                {isParsing ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Analyse du fichier...
                    </p>
                  </div>
                ) : parsedData ? (
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                    <p className="text-sm font-medium">{file?.name}</p>
                    <div className="flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
                      <span className="bg-muted px-2 py-1 rounded">
                        {parsedData.featureCount} entité
                        {parsedData.featureCount > 1 ? "s" : ""}
                      </span>
                      <span className="bg-muted px-2 py-1 rounded">
                        {parsedData.geometryType}
                      </span>
                      <span className="bg-muted px-2 py-1 rounded">
                        {Object.keys(parsedData.schema).length} attributs
                      </span>
                    </div>
                  </div>
                ) : parseError ? (
                  <div className="flex flex-col items-center gap-2">
                    <AlertCircle className="h-8 w-8 text-destructive" />
                    <p className="text-sm text-destructive">{parseError}</p>
                    <p className="text-xs text-muted-foreground">
                      Cliquez pour réessayer
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Glissez-déposez un fichier GeoJSON
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ou cliquez pour parcourir
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Name */}
            <div className="grid gap-2">
              <Label htmlFor="name">Nom du dataset *</Label>
              <Input
                id="name"
                placeholder="Ex: Parcelles cadastrales"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            {/* CRS */}
            <div className="grid gap-2">
              <Label htmlFor="crs">Système de coordonnées (CRS)</Label>
              <Select value={crs} onValueChange={setCrs} disabled={isSubmitting}>
                <SelectTrigger id="crs">
                  <SelectValue placeholder="Sélectionner un CRS" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EPSG:4326">WGS 84 (EPSG:4326)</SelectItem>
                  <SelectItem value="EPSG:2154">
                    Lambert 93 (EPSG:2154)
                  </SelectItem>
                  <SelectItem value="EPSG:3857">
                    Web Mercator (EPSG:3857)
                  </SelectItem>
                  <SelectItem value="EPSG:32631">
                    UTM Zone 31N (EPSG:32631)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Schema preview */}
            {parsedData && Object.keys(parsedData.schema).length > 0 && (
              <div className="grid gap-2">
                <Label>Schéma détecté</Label>
                <div className="max-h-32 overflow-y-auto rounded-lg border bg-muted/50 p-2">
                  <div className="grid gap-1 text-xs">
                    {Object.entries(parsedData.schema).map(([key, type]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between px-2 py-1 rounded bg-background"
                      >
                        <span className="font-mono">{key}</span>
                        <span className="text-muted-foreground">{type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <X className="h-4 w-4" />
                {error}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting || !parsedData}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Import en cours...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Importer
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
