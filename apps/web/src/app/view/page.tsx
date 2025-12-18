"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { MapToolbar } from "@/components/map-toolbar"
import { MapViewer } from "@/components/map-viewer"
import { PropertiesPanel } from "@/components/properties-panel"
import { StatusBar } from "@/components/status-bar"
import { SidebarInset } from "@/components/ui/sidebar"

export default function ViewPage() {
  return (
    <div className="flex h-full w-full">
      <AppSidebar />
      <SidebarInset className="flex flex-1 flex-col min-w-0 h-full">
        {/* Map Area with Toolbar */}
        <div className="relative flex-1 min-h-0 h-full">
          {/* Floating Toolbar */}
          <div className="absolute left-2 top-2 z-10 md:left-4 md:top-4">
            <MapToolbar />
          </div>

          {/* Map */}
          <MapViewer className="h-full w-full" />
        </div>

        {/* Status Bar */}
        <StatusBar />
      </SidebarInset>
      
      {/* Properties Panel */}
      <PropertiesPanel />
    </div>
  )
}
