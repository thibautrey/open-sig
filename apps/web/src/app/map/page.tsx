"use client"

import {
  ArrowRight,
  Calendar,
  Code,
  Database,
  Filter,
  GitBranch,
  Layers,
  Map,
  MoreHorizontal,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  SortAsc,
  Table,
  Trash2,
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

// Demo data
const maps = [
  {
    id: "1",
    name: "Plan de ville complet",
    description: "Composition de parcelles, routes et POI",
    sources: ["Parcelles cadastrales", "Réseau routier", "Points d'intérêt"],
    status: "active",
    updated: "2024-12-17",
    queryCount: 3,
  },
  {
    id: "2",
    name: "Réseau de transport",
    description: "Routes et connexions filtées par type",
    sources: ["Réseau routier"],
    status: "draft",
    updated: "2024-12-15",
    queryCount: 1,
  },
  {
    id: "3",
    name: "Zones d'activité",
    description: "Jointure spatiale parcelles/POI",
    sources: ["Parcelles cadastrales", "Points d'intérêt"],
    status: "active",
    updated: "2024-12-18",
    queryCount: 2,
  },
]

function StatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20">Actif</Badge>
  }
  return <Badge variant="secondary">Brouillon</Badge>
}

export default function MapPage() {
  return (
    <div className="flex h-full w-full">
      <AppSidebar />
      <SidebarInset className="flex flex-1 flex-col min-w-0">
        {/* Page Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b px-4 md:px-6">
          <div className="flex items-center gap-3">
            <Map className="h-5 w-5 text-green-500" />
            <div>
              <h1 className="text-lg font-semibold">MAP Definitions</h1>
              <p className="hidden sm:block text-xs text-muted-foreground">
                Interprétations cartographiques • Requêtes et transformations
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="hidden sm:flex">
              <RefreshCw className="mr-2 h-4 w-4" />
              Rafraîchir tout
            </Button>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle carte
            </Button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 md:gap-4 border-b px-4 md:px-6 py-3">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Rechercher une définition..." className="pl-9" />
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
          <div className="p-4 md:p-6 space-y-4">
            {/* Quick Actions */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card className="border-dashed hover:border-primary/50 hover:bg-muted/50 transition-colors cursor-pointer">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                    <Plus className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium">Nouvelle carte</p>
                    <p className="text-xs text-muted-foreground">Créer une définition</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                    <Code className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">Éditeur de requêtes</p>
                    <p className="text-xs text-muted-foreground">SQL spatial avancé</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                    <GitBranch className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium">Historique</p>
                    <p className="text-xs text-muted-foreground">Versions et changements</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Separator />

            {/* Maps List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted-foreground">
                  {maps.length} définitions
                </h2>
              </div>

              {maps.map((map) => (
                <Card key={map.id} className="group hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
                          <Layers className="h-6 w-6 text-green-600" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{map.name}</h3>
                            <StatusBadge status={map.status} />
                          </div>
                          <p className="text-sm text-muted-foreground">{map.description}</p>
                          <div className="flex items-center gap-4 pt-2">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Database className="h-3.5 w-3.5" />
                              {map.sources.length} source{map.sources.length > 1 ? "s" : ""}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Code className="h-3.5 w-3.5" />
                              {map.queryCount} requête{map.queryCount > 1 ? "s" : ""}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Calendar className="h-3.5 w-3.5" />
                              {map.updated}
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1 pt-2">
                            {map.sources.map((source) => (
                              <Badge key={source} variant="outline" className="text-xs">
                                <Database className="mr-1 h-3 w-3 text-blue-500" />
                                {source}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Play className="mr-2 h-4 w-4" />
                          Exécuter
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Code className="mr-2 h-4 w-4" />
                              Modifier les requêtes
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Settings className="mr-2 h-4 w-4" />
                              Paramètres
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <ArrowRight className="mr-2 h-4 w-4" />
                              Créer une VIEW
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </ScrollArea>
      </SidebarInset>
    </div>
  )
}
