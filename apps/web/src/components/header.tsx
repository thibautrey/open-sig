import { Database, Eye, Map } from "lucide-react"

import { Button } from "@/components/ui/button"
import Link from "next/link"

export function Header() {
  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold">
            opensig
          </Link>
          <nav className="flex gap-6">
            <Link
              href="/raw"
              className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
            >
              <Database className="h-4 w-4" />
              RAW
            </Link>
            <Link
              href="/map"
              className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
            >
              <Map className="h-4 w-4" />
              MAP
            </Link>
            <Link
              href="/view"
              className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
            >
              <Eye className="h-4 w-4" />
              VIEW
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            Documentation
          </Button>
          <Button variant="default" size="sm">
            Se connecter
          </Button>
        </div>
      </div>
    </header>
  )
}
