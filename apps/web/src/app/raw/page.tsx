import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Database, FileText, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function RawPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Database className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">RAW Datasets</h1>
          </div>
          <p className="text-muted-foreground">
            Gérez vos données géospatiales sources. Les datasets RAW sont immuables et versionnés.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <Card>
            <CardHeader>
              <Upload className="h-6 w-6 mb-2" />
              <CardTitle>Importer un dataset</CardTitle>
              <CardDescription>
                Téléverser des fichiers GeoJSON, Shapefile, ou se connecter à une source externe
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                Nouveau dataset
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <FileText className="h-6 w-6 mb-2" />
              <CardTitle>Responsabilités</CardTitle>
              <CardDescription>Agents autorisés au niveau RAW</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-1">
                <li>✅ Importer des datasets</li>
                <li>✅ Valider schéma et géométrie</li>
                <li>✅ Gérer les versions</li>
                <li>❌ Définir des cartes</li>
                <li>❌ Appliquer des styles</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Datasets disponibles</CardTitle>
            <CardDescription>Aucun dataset pour le moment</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12 text-muted-foreground">
              <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Commencez par importer votre premier dataset</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
