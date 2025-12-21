'use client';

import { ImportDatasetDialog } from '@/components/import-dataset-dialog';
import { PreviewDatasetDialog } from '@/components/preview-dataset-dialog';
import { AppSidebar } from '@/components/app-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';
import { useDataStore } from '@/lib/store';
import { useMemo } from 'react';

export default function RawDataPage() {
  const { rawDatasets, selectedProject } = useDataStore();

  const projectRawDatasets = useMemo(() => {
    if (!selectedProject) return [];
    return rawDatasets.filter((raw) => selectedProject.rawDatasetIds.includes(raw.id));
  }, [selectedProject, rawDatasets]);

  return (
    <SidebarProvider>
      <div className="flex w-full h-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center space-y-4">
              <h1 className="text-2xl font-bold">RAW Datasets</h1>
              <p className="text-muted-foreground max-w-md">
                Importez et gérez vos données géospatiales brutes
              </p>
              <ImportDatasetDialog
                trigger={
                  <Button>
                    <Upload className="mr-2 h-4 w-4" />
                    Importer un dataset
                  </Button>
                }
              />
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
