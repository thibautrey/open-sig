import { ArrowRight, Database, Eye, Globe, Layers, Map, Shield, Zap } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Home() {
  return (
    <div className="flex flex-col h-full w-full overflow-auto">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b bg-gradient-to-br from-background via-background to-muted/30">
        <div className="container mx-auto px-6 py-16 md:py-24">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Layers className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">opensig</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl mb-6">
              Plateforme géospatiale
              <span className="text-primary"> professionnelle</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl">
              Architecture moderne avec séparation stricte des responsabilités.
              Du stockage à la visualisation en passant par la cartographie.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="h-12 px-6">
                <Link href="/view">
                  <Globe className="mr-2 h-5 w-5" />
                  Ouvrir la carte
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 px-6">
                <Link href="/raw">
                  <Database className="mr-2 h-5 w-5" />
                  Gérer les données
                </Link>
              </Button>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-1/3 h-full opacity-5">
          <Globe className="w-full h-full" />
        </div>
      </div>

      {/* Architecture Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold mb-3">Architecture RAW → MAP → VIEW</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Une séparation claire des responsabilités pour une gestion professionnelle de vos données géospatiales
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* RAW */}
          <Card className="relative overflow-hidden group hover:shadow-lg transition-all hover:border-blue-500/50">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-500/10">
                  <Database className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <CardTitle className="text-xl">RAW</CardTitle>
                  <CardDescription>Données sources</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Stockage immuable et versionné de vos données géospatiales. 
                Aucune logique de rendu, uniquement des faits.
              </p>
              <ul className="text-sm space-y-1.5">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Import GeoJSON, Shapefile, WFS
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Validation schéma & géométrie
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Gestion des versions
                </li>
              </ul>
              <Button asChild variant="ghost" className="w-full justify-between group-hover:bg-blue-500/10">
                <Link href="/raw">
                  Explorer les datasets
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* MAP */}
          <Card className="relative overflow-hidden group hover:shadow-lg transition-all hover:border-green-500/50">
            <div className="absolute top-0 left-0 w-1 h-full bg-green-500" />
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
                  <Map className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <CardTitle className="text-xl">MAP</CardTitle>
                  <CardDescription>Définitions cartographiques</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Interprétations logiques et requêtes spatiales.
                Compose et transforme les données RAW.
              </p>
              <ul className="text-sm space-y-1.5">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Composition multi-sources
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Filtres et jointures spatiales
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Transformations géométriques
                </li>
              </ul>
              <Button asChild variant="ghost" className="w-full justify-between group-hover:bg-green-500/10">
                <Link href="/map">
                  Créer une carte
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* VIEW */}
          <Card className="relative overflow-hidden group hover:shadow-lg transition-all hover:border-purple-500/50">
            <div className="absolute top-0 left-0 w-1 h-full bg-purple-500" />
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-500/10">
                  <Eye className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <CardTitle className="text-xl">VIEW</CardTitle>
                  <CardDescription>Visualisations</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Représentations visuelles interactives.
                Styles, légendes et partage public.
              </p>
              <ul className="text-sm space-y-1.5">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Styles personnalisés
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Interactions utilisateur
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Export et partage
                </li>
              </ul>
              <Button asChild variant="ghost" className="w-full justify-between group-hover:bg-purple-500/10">
                <Link href="/view">
                  Ouvrir le visualiseur
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Features Section */}
      <div className="border-t bg-muted/30">
        <div className="container mx-auto px-6 py-16">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Séparation des responsabilités</h3>
                <p className="text-sm text-muted-foreground">
                  Chaque niveau ne peut que consommer en aval, jamais muter en amont.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Performance optimisée</h3>
                <p className="text-sm text-muted-foreground">
                  Cache intelligent et génération de tuiles vectorielles à la demande.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Globe className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Standards ouverts</h3>
                <p className="text-sm text-muted-foreground">
                  Compatible GeoJSON, WFS, WMS et formats SIG standards.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <p>© 2025 opensig. Plateforme géospatiale open-source.</p>
            <div className="flex gap-4">
              <Link href="/docs" className="hover:text-foreground transition-colors">
                Documentation
              </Link>
              <Link href="https://github.com" className="hover:text-foreground transition-colors">
                GitHub
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
