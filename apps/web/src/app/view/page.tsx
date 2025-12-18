"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, FileText, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { MapViewer } from "@/components/map-viewer"

export default function ViewPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Eye className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">VIEW Definitions</h1>
          </div>
          <p className="text-muted-foreground">
            Créez des visualisations interactives de vos cartes avec styles et légendes personnalisés.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <Card>
            <CardHeader>
              <Plus className="h-6 w-6 mb-2" />
              <CardTitle>Créer une vue</CardTitle>
              <CardDescription>
                Styliser une carte et configurer les interactions utilisateur
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                Nouvelle vue
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <FileText className="h-6 w-6 mb-2" />
              <CardTitle>Responsabilités</CardTitle>
              <CardDescription>Agents autorisés au niveau VIEW</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-1">
                <li>✅ Lire les sorties MAP</li>
                <li>✅ Définir styles visuels</li>
                <li>✅ Configurer interactions</li>
                <li>✅ Publier et partager</li>
                <li>❌ Accès direct aux datasets RAW</li>
                <li>❌ Modifier définitions MAP</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Aperçu de la carte</CardTitle>
            <CardDescription>Exemple de visualisation MapLibre GL JS</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[500px] rounded-lg overflow-hidden border">
              <MapViewer />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
