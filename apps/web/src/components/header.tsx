"use client"

import {
  Book,
  ChevronDown,
  Database,
  Download,
  Eye,
  FileUp,
  FolderOpen,
  HelpCircle,
  Keyboard,
  Layers,
  LogIn,
  Map,
  Plus,
  Save,
  Settings,
  Share2,
  Upload,
  User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { SidebarTrigger } from "@/components/ui/sidebar"

export function Header() {
  const pathname = usePathname()
  const isMapView = pathname !== "/"

  return (
    <header className="flex h-12 shrink-0 items-center border-b bg-background">
      {/* Logo & Sidebar Trigger */}
      <div className="flex items-center gap-2 px-2">
        {isMapView && <SidebarTrigger className="h-8 w-8" />}
        <Link href="/" className="flex items-center gap-2 px-2">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-primary">
            <Layers className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold">opensig</span>
        </Link>
      </div>

      {/* Menu Bar - ArcGIS Style */}
      <nav className="flex items-center gap-1 px-2">
        {/* File Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 px-3 text-sm">
              Fichier
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem>
              <Plus className="mr-2 h-4 w-4" />
              Nouveau projet
              <DropdownMenuShortcut>⌘N</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <FolderOpen className="mr-2 h-4 w-4" />
              Ouvrir projet
              <DropdownMenuShortcut>⌘O</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Save className="mr-2 h-4 w-4" />
              Enregistrer
              <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Download className="mr-2 h-4 w-4" />
              Exporter
              <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Share2 className="mr-2 h-4 w-4" />
              Partager
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Data Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 px-3 text-sm">
              Données
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel className="flex items-center gap-2 text-blue-600">
              <Database className="h-4 w-4" />
              RAW Datasets
            </DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href="/raw">
                <Upload className="mr-2 h-4 w-4" />
                Importer un dataset
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Gérer les sources
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center gap-2 text-green-600">
              <Map className="h-4 w-4" />
              MAP Definitions
            </DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href="/map">
                <Plus className="mr-2 h-4 w-4" />
                Créer une carte
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Éditeur de requêtes
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center gap-2 text-purple-600">
              <Eye className="h-4 w-4" />
              VIEW Visualizations
            </DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href="/view">
                <Plus className="mr-2 h-4 w-4" />
                Créer une vue
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Éditeur de styles
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Analysis Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 px-3 text-sm">
              Analyse
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem>
              Analyse spatiale
            </DropdownMenuItem>
            <DropdownMenuItem>
              Géotraitement
            </DropdownMenuItem>
            <DropdownMenuItem>
              Statistiques
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              Validation des données
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Help Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 px-3 text-sm">
              Aide
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem>
              <Book className="mr-2 h-4 w-4" />
              Documentation
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Keyboard className="mr-2 h-4 w-4" />
              Raccourcis clavier
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <HelpCircle className="mr-2 h-4 w-4" />
              À propos d&apos;opensig
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>

      {/* Right side actions */}
      <div className="ml-auto flex items-center gap-2 px-4">
        {/* Quick nav tabs */}
        <div className="hidden md:flex items-center gap-1 rounded-lg border bg-muted/50 p-1">
          <Link
            href="/raw"
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              pathname === "/raw"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Database className="h-3.5 w-3.5 text-blue-500" />
            RAW
          </Link>
          <Link
            href="/map"
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              pathname === "/map"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Map className="h-3.5 w-3.5 text-green-500" />
            MAP
          </Link>
          <Link
            href="/view"
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              pathname === "/view"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Eye className="h-3.5 w-3.5 text-purple-500" />
            VIEW
          </Link>
        </div>

        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Settings className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-2">
              <User className="h-4 w-4" />
              Connexion
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>
              <LogIn className="mr-2 h-4 w-4" />
              Se connecter
            </DropdownMenuItem>
            <DropdownMenuItem>
              Créer un compte
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
