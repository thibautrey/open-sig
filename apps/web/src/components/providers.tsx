"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

import { SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { useInitializeDatabase } from "@/hooks/use-database"
import { useState } from "react"

function DatabaseInitializer({ children }: { children: React.ReactNode }) {
  const { isLoading } = useInitializeDatabase()

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Chargement de la base de données...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider defaultOpen={true} className="flex flex-col h-full w-full">
          <DatabaseInitializer>{children}</DatabaseInitializer>
        </SidebarProvider>
      </TooltipProvider>
    </QueryClientProvider>
  )
}
