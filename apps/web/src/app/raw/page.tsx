"use client"

import {
  Calendar,
  Database,
  Download,
  Eye,
  FileSpreadsheet,
  Filter,
  Hexagon,
  Loader2,
  MapPin,
  MoreHorizontal,
  Plus,
  Route,
  Search,
  SortAsc,
  Table,
  Trash2,
  Upload,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useRawDatasetActions, useRawDatasets } from "@/hooks/use-database"

import { AppSidebar } from "@/components/app-sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ImportDatasetDialog } from "@/components/import-dataset-dialog"
import { Input } from "@/components/ui/input"
import { PreviewDatasetDialog } from "@/components/preview-dataset-dialog"
import type { RawDatasetRecord } from "@/lib/db"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { SidebarInset } from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { useState } from "react"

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
    month: "short",
    day: "numeric",
  })
}

function DatasetCardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-5 rounded" />
            <div>
              <Skeleton className="h-4 w-32 mb-1" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-10" />
        </div>
      </CardContent>
    </Card>
  )
}

function EmptyState() {
  return (
    <Card className="border-dashed">
      <CardContent className="flex h-64 flex-col items-center justify-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <Database className="h-8 w-8 text-muted-foreground" />
        </div>
        <div>
          <h3 className="font-semibold">Aucun dataset</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Importez votre premier dataset géospatial pour commencer.
          </p>
        </div>
        <ImportDatasetDialog
          trigger={
            <Button>
              <Upload className="mr-2 h-4 w-4" />
              Importer un dataset
            </Button>
          }
        />
      </CardContent>
    </Card>
  )
}

export default function RawPage() {
  const { data: datasets, isLoading, error } = useRawDatasets()
  const { remove } = useRawDatasetActions()
  const [searchQuery, setSearchQuery] = useState("")
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [previewDataset, setPreviewDataset] = useState<RawDatasetRecord | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  // Filter datasets by search query
  const filteredDatasets = datasets.filter((dataset) =>
    dataset.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await remove(id)
    } catch (err) {
      // Error is handled by the hook
    } finally {
      setDeletingId(null)
    }
  }

  const handlePreview = (dataset: RawDatasetRecord) => {
    setPreviewDataset(dataset)
    setPreviewOpen(true)
  }

  return (
    <div className="flex h-full w-full">
      <AppSidebar />
      <SidebarInset className="flex flex-1 flex-col min-w-0">
        {/* Page Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b px-4 md:px-6">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5 text-blue-500" />
            <div>
              <h1 className="text-lg font-semibold">RAW Datasets</h1>
              <p className="hidden sm:block text-xs text-muted-foreground">
                Données géospatiales sources • Immuables et versionnées
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ImportDatasetDialog
              trigger={
                <Button size="sm">
                  <Upload className="mr-2 h-4 w-4" />
                  Importer
                </Button>
              }
            />
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 md:gap-4 border-b px-4 md:px-6 py-3">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher un dataset..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <Separator orientation="vertical" className="h-6" />
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Filtres
            </Button>
            <Button variant="outline" size="sm">
              <SortAsc className="mr-2 h-4 w-4" />
              Trier
            </Button>
          </div>
        </div>

        {/* Content */}
        <ScrollArea className="flex-1">
          <div className="p-4 md:p-6">
            <Tabs defaultValue="grid" className="space-y-4">
              <div className="flex items-center justify-between">
                <TabsList>
                  <TabsTrigger value="grid">
                    <Database className="mr-2 h-4 w-4" />
                    Grille
                  </TabsTrigger>
                  <TabsTrigger value="table">
                    <Table className="mr-2 h-4 w-4" />
                    Table
                  </TabsTrigger>
                </TabsList>
                <p className="text-sm text-muted-foreground">
                  {isLoading ? (
                    <Skeleton className="h-4 w-20 inline-block" />
                  ) : (
                    `${filteredDatasets.length} dataset${filteredDatasets.length !== 1 ? "s" : ""}`
                  )}
                </p>
              </div>

            <TabsContent value="grid" className="m-0">
              {isLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <DatasetCardSkeleton />
                  <DatasetCardSkeleton />
                  <DatasetCardSkeleton />
                </div>
              ) : filteredDatasets.length === 0 && !searchQuery ? (
                <EmptyState />
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {/* Add New Dataset Card */}
                  <ImportDatasetDialog
                    trigger={
                      <Card className="border-dashed hover:border-primary/50 hover:bg-muted/50 transition-colors cursor-pointer">
                        <CardContent className="flex h-48 flex-col items-center justify-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed">
                            <Plus className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <div className="text-center">
                            <p className="font-medium">Importer un dataset</p>
                            <p className="text-xs text-muted-foreground">
                              GeoJSON, Shapefile, CSV, WFS...
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    }
                  />

                  {/* Dataset Cards */}
                  {filteredDatasets.map((dataset) => (
                    <Card key={dataset.id} className="group hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <GeometryIcon type={dataset.geometryType} />
                            <div>
                              <CardTitle className="text-base">{dataset.name}</CardTitle>
                              <CardDescription className="text-xs">
                                {dataset.geometryType} • {dataset.crs}
                              </CardDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => handlePreview(dataset)}
                              title="Prévisualiser"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                  disabled={deletingId === dataset.id}
                                >
                                  {deletingId === dataset.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <MoreHorizontal className="h-4 w-4" />
                                  )}
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handlePreview(dataset)}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  Prévisualiser
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Download className="mr-2 h-4 w-4" />
                                  Exporter
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => handleDelete(dataset.id)}
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Supprimer
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5" />
                            {dataset.featureCount || 0} entités
                          </div>
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Table className="h-3.5 w-3.5" />
                            {Object.keys(dataset.schema).length} attributs
                          </div>
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(dataset.updatedAt)}
                          </div>
                          <Badge variant="secondary" className="w-fit text-xs">
                            v{dataset.version}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {filteredDatasets.length === 0 && searchQuery && (
                <Card className="border-dashed">
                  <CardContent className="flex h-32 flex-col items-center justify-center gap-2 text-center">
                    <Search className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Aucun dataset trouvé pour &quot;{searchQuery}&quot;
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="table" className="m-0">
              {isLoading ? (
                <Card>
                  <CardContent className="p-4 space-y-3">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </CardContent>
                </Card>
              ) : filteredDatasets.length === 0 && !searchQuery ? (
                <EmptyState />
              ) : (
                <Card>
                  <CardContent className="p-0">
                    <table className="w-full text-sm">
                      <thead className="border-b bg-muted/50">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium">Nom</th>
                          <th className="px-4 py-3 text-left font-medium">Type</th>
                          <th className="px-4 py-3 text-left font-medium">Entités</th>
                          <th className="px-4 py-3 text-left font-medium">Attributs</th>
                          <th className="px-4 py-3 text-left font-medium">CRS</th>
                          <th className="px-4 py-3 text-left font-medium">Version</th>
                          <th className="px-4 py-3 text-left font-medium">Mis à jour</th>
                          <th className="px-4 py-3 w-10"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDatasets.map((dataset) => (
                          <tr key={dataset.id} className="border-b hover:bg-muted/50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <GeometryIcon type={dataset.geometryType} />
                                {dataset.name}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">{dataset.geometryType}</td>
                            <td className="px-4 py-3">{dataset.featureCount || 0}</td>
                            <td className="px-4 py-3">{Object.keys(dataset.schema).length}</td>
                            <td className="px-4 py-3 font-mono text-xs">{dataset.crs}</td>
                            <td className="px-4 py-3">
                              <Badge variant="secondary">v{dataset.version}</Badge>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">{formatDate(dataset.updatedAt)}</td>
                            <td className="px-4 py-3">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    disabled={deletingId === dataset.id}
                                  >
                                    {deletingId === dataset.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <MoreHorizontal className="h-4 w-4" />
                                    )}
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => handlePreview(dataset)}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Prévisualiser
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Download className="mr-2 h-4 w-4" />
                                    Exporter
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    className="text-destructive"
                                    onClick={() => handleDelete(dataset.id)}
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Supprimer
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              )}

              {filteredDatasets.length === 0 && searchQuery && (
                <Card className="border-dashed mt-4">
                  <CardContent className="flex h-32 flex-col items-center justify-center gap-2 text-center">
                    <Search className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Aucun dataset trouvé pour &quot;{searchQuery}&quot;
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
          </div>
        </ScrollArea>
      </SidebarInset>

      {/* Preview Dialog */}
      <PreviewDatasetDialog
        dataset={previewDataset}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
      />
    </div>
  )
}
