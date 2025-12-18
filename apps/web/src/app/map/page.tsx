import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Map, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function MapPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Map className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">MAP Definitions</h1>
          </div>
          <p className="text-muted-foreground">
            Créez des interprétations cartographiques logiques basées sur vos datasets RAW.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <Card>
            <CardHeader>
              <Plus className="h-6 w-6 mb-2" />
              <CardTitle>Créer une carte</CardTitle>
              <CardDescription>
                Composer des datasets, définir des requêtes spatiales et des transformations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                Nouvelle carte
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <FileText className="h-6 w-6 mb-2" />
              <CardTitle>Responsabilités</CardTitle>
              <CardDescription>Agents autorisés au niveau MAP</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-1">
                <li>✅ Lire les datasets RAW</li>
                <li>✅ Composer plusieurs datasets</li>
                <li>✅ Définir filtres et jointures</li>
                <li>✅ Appliquer transformations spatiales</li>
                <li>❌ Modifier les données RAW</li>
                <li>❌ Définir des styles visuels</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Cartes disponibles</CardTitle>
            <CardDescription>Aucune carte pour le moment</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12 text-muted-foreground">
              <Map className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Créez votre première carte en composant des datasets RAW</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
