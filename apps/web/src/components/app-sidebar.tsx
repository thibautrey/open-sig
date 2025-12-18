"use client"

import {
  ChevronDown,
  ChevronRight,
  Database,
  Eye,
  EyeOff,
  Folder,
  FolderOpen,
  Layers,
  Map,
  MoreHorizontal,
  Plus,
  Search,
} from "lucide-react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { usePathname } from "next/navigation"

// Types pour les couches de données
interface Layer {
  id: string
  name: string
  type: "raw" | "map" | "view"
  visible: boolean
  children?: Layer[]
}

// Données de démonstration
const demoLayers: Layer[] = [
  {
    id: "1",
    name: "Parcelles cadastrales",
    type: "raw",
    visible: true,
  },
  {
    id: "2",
    name: "Réseaux routiers",
    type: "raw",
    visible: true,
  },
  {
    id: "3",
    name: "Zones urbanisées",
    type: "map",
    visible: false,
  },
]

const demoMaps: Layer[] = [
  {
    id: "m1",
    name: "Plan de ville",
    type: "map",
    visible: true,
  },
  {
    id: "m2",
    name: "Réseau transport",
    type: "map",
    visible: false,
  },
]

const demoViews: Layer[] = [
  {
    id: "v1",
    name: "Vue publique",
    type: "view",
    visible: true,
  },
]

function LayerIcon({ type }: { type: "raw" | "map" | "view" }) {
  switch (type) {
    case "raw":
      return <Database className="h-4 w-4 text-blue-500" />
    case "map":
      return <Map className="h-4 w-4 text-green-500" />
    case "view":
      return <Eye className="h-4 w-4 text-purple-500" />
  }
}

function LayerItem({ layer }: { layer: Layer }) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton className="group/item">
        <LayerIcon type={layer.type} />
        <span className="truncate">{layer.name}</span>
        {layer.visible ? (
          <Eye className="ml-auto h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover/item:opacity-100" />
        ) : (
          <EyeOff className="ml-auto h-3.5 w-3.5 text-muted-foreground/50 opacity-0 group-hover/item:opacity-100" />
        )}
      </SidebarMenuButton>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuAction>
            <MoreHorizontal className="h-4 w-4" />
          </SidebarMenuAction>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start">
          <DropdownMenuItem>
            {layer.visible ? (
              <>
                <EyeOff className="mr-2 h-4 w-4" />
                Masquer
              </>
            ) : (
              <>
                <Eye className="mr-2 h-4 w-4" />
                Afficher
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem>Zoom sur l&apos;étendue</DropdownMenuItem>
          <DropdownMenuItem>Propriétés</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive">Supprimer</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader className="border-b">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Layers className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">opensig</span>
                  <span className="text-xs text-muted-foreground">RAW → MAP → VIEW</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="px-2 pb-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <SidebarInput placeholder="Rechercher..." className="pl-8" />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Table of Contents - RAW Datasets */}
        <Collapsible defaultOpen className="group/collapsible">
          <SidebarGroup>
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger className="flex w-full items-center">
                <Database className="mr-2 h-4 w-4 text-blue-500" />
                RAW Datasets
                <Badge variant="secondary" className="ml-auto mr-2 h-5 px-1.5 text-xs">
                  {demoLayers.length}
                </Badge>
                <ChevronRight className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <SidebarGroupAction asChild>
              <Link href="/raw">
                <Plus className="h-4 w-4" />
                <span className="sr-only">Ajouter dataset</span>
              </Link>
            </SidebarGroupAction>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {demoLayers.map((layer) => (
                    <LayerItem key={layer.id} layer={layer} />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>

        {/* MAP Definitions */}
        <Collapsible defaultOpen className="group/collapsible">
          <SidebarGroup>
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger className="flex w-full items-center">
                <Map className="mr-2 h-4 w-4 text-green-500" />
                MAP Definitions
                <Badge variant="secondary" className="ml-auto mr-2 h-5 px-1.5 text-xs">
                  {demoMaps.length}
                </Badge>
                <ChevronRight className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <SidebarGroupAction asChild>
              <Link href="/map">
                <Plus className="h-4 w-4" />
                <span className="sr-only">Ajouter carte</span>
              </Link>
            </SidebarGroupAction>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {demoMaps.map((layer) => (
                    <LayerItem key={layer.id} layer={layer} />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>

        {/* VIEW Visualizations */}
        <Collapsible defaultOpen className="group/collapsible">
          <SidebarGroup>
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger className="flex w-full items-center">
                <Eye className="mr-2 h-4 w-4 text-purple-500" />
                VIEW Visualizations
                <Badge variant="secondary" className="ml-auto mr-2 h-5 px-1.5 text-xs">
                  {demoViews.length}
                </Badge>
                <ChevronRight className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <SidebarGroupAction asChild>
              <Link href="/view">
                <Plus className="h-4 w-4" />
                <span className="sr-only">Ajouter vue</span>
              </Link>
            </SidebarGroupAction>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {demoViews.map((layer) => (
                    <LayerItem key={layer.id} layer={layer} />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      </SidebarContent>

      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="sm">
              <span className="text-xs text-muted-foreground">
                © 2025 opensig
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
