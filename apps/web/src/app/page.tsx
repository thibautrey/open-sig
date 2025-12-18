import { ArrowRight, Database, Eye, Map } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">
            opensig
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Plateforme géospatiale avec séparation stricte RAW → MAP → VIEW
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/raw">Commencer</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/docs">Documentation</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-16">
          <Card>
            <CardHeader>
              <Database className="h-8 w-8 mb-2 text-primary" />
              <CardTitle>RAW</CardTitle>
              <CardDescription>Données géospatiales sources</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Données factuelles, versionnées et immuables. Aucune logique de rendu.
              </p>
              <Button asChild variant="ghost" size="sm" className="w-full">
                <Link href="/raw">
                  Explorer <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Map className="h-8 w-8 mb-2 text-primary" />
              <CardTitle>MAP</CardTitle>
              <CardDescription>Définitions cartographiques</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Interprétations logiques basées sur les données RAW. Filtres, jointures, transformations.
              </p>
              <Button asChild variant="ghost" size="sm" className="w-full">
                <Link href="/map">
                  Explorer <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Eye className="h-8 w-8 mb-2 text-primary" />
              <CardTitle>VIEW</CardTitle>
              <CardDescription>Visualisations interactives</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Représentations visuelles et interactives. Styles, légendes, partage.
              </p>
              <Button asChild variant="ghost" size="sm" className="w-full">
                <Link href="/view">
                  Explorer <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle>Principe fondamental</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Un agent peut <strong>consommer des artefacts en aval</strong> mais ne doit{" "}
              <strong>jamais muter les sources en amont</strong>. Cette règle est appliquée aux niveaux API et stockage.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
