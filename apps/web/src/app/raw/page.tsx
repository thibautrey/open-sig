"use client"

import {
  Calendar,
  Database,
  Download,
  Eye,
  FileJson,
  FileSpreadsheet,
  Filter,
  FolderOpen,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  SortAsc,
  Table,
  Trash2,
  Upload,
} from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { SidebarInset } from "@/components/ui/sidebar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Demo data
const datasets = [
  {
    id: "1",
    name: "Parcelles cadastrales",
    type: "GeoJSON",
    features: 12453,
    size: "24.5 MB",
    crs: "EPSG:2154",
    updated: "2024-12-15",
    version: "v3.2",
  },
  {
    id: "2",
    name: "Réseau routier",
    type: "Shapefile",
    features: 8921,
    size: "18.2 MB",
    crs: "EPSG:4326",
    updated: "2024-12-10",
    version: "v2.1",
  },
  {
    id: "3",
    name: "Points d'intérêt",
    type: "GeoJSON",
    features: 3456,
    size: "2.1 MB",
    crs: "EPSG:4326",
    updated: "2024-12-18",
    version: "v1.0",
  },
]

function DatasetIcon({ type }: { type: string }) {
  if (type === "GeoJSON") return <FileJson className="h-5 w-5 text-yellow-500" />
  if (type === "Shapefile") return <FileSpreadsheet className="h-5 w-5 text-green-500" />
  return <Table className="h-5 w-5 text-blue-500" />
}

export default function RawPage() {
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
            <Button variant="outline" size="sm" className="hidden sm:flex">
              <RefreshCw className="mr-2 h-4 w-4" />
              Actualiser
            </Button>
            <Button size="sm">
              <Upload className="mr-2 h-4 w-4" />
              Importer
            </Button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 md:gap-4 border-b px-4 md:px-6 py-3">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Rechercher un dataset..." className="pl-9" />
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
                  {datasets.length} datasets
                </p>
              </div>

            <TabsContent value="grid" className="m-0">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* Add New Dataset Card */}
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

                {/* Dataset Cards */}
                {datasets.map((dataset) => (
                  <Card key={dataset.id} className="group hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <DatasetIcon type={dataset.type} />
                          <div>
                            <CardTitle className="text-base">{dataset.name}</CardTitle>
                            <CardDescription className="text-xs">
                              {dataset.type} • {dataset.crs}
                            </CardDescription>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              Prévisualiser
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="mr-2 h-4 w-4" />
                              Exporter
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Table className="h-3.5 w-3.5" />
                          {dataset.features.toLocaleString()} entités
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <FolderOpen className="h-3.5 w-3.5" />
                          {dataset.size}
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          {dataset.updated}
                        </div>
                        <Badge variant="secondary" className="w-fit text-xs">
                          {dataset.version}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="table" className="m-0">
              <Card>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium">Nom</th>
                        <th className="px-4 py-3 text-left font-medium">Type</th>
                        <th className="px-4 py-3 text-left font-medium">Entités</th>
                        <th className="px-4 py-3 text-left font-medium">Taille</th>
                        <th className="px-4 py-3 text-left font-medium">CRS</th>
                        <th className="px-4 py-3 text-left font-medium">Version</th>
                        <th className="px-4 py-3 text-left font-medium">Mis à jour</th>
                        <th className="px-4 py-3 w-10"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {datasets.map((dataset) => (
                        <tr key={dataset.id} className="border-b hover:bg-muted/50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <DatasetIcon type={dataset.type} />
                              {dataset.name}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{dataset.type}</td>
                          <td className="px-4 py-3">{dataset.features.toLocaleString()}</td>
                          <td className="px-4 py-3 text-muted-foreground">{dataset.size}</td>
                          <td className="px-4 py-3 font-mono text-xs">{dataset.crs}</td>
                          <td className="px-4 py-3">
                            <Badge variant="secondary">{dataset.version}</Badge>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{dataset.updated}</td>
                          <td className="px-4 py-3">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                  <Eye className="mr-2 h-4 w-4" />
                                  Prévisualiser
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Download className="mr-2 h-4 w-4" />
                                  Exporter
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
            </TabsContent>
          </Tabs>
          </div>
        </ScrollArea>
      </SidebarInset>
    </div>
  )
}
