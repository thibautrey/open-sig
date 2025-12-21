'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Eye } from 'lucide-react';

export default function ViewPage() {
  return (
    <SidebarProvider>
      <div className="flex w-full h-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center space-y-4">
              <Eye className="h-16 w-16 mx-auto text-purple-500" />
              <h1 className="text-2xl font-bold">VIEW Visualizations</h1>
              <p className="text-muted-foreground max-w-md">Créez et gérez vos visualisations</p>
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
