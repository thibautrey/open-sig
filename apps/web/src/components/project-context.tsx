'use client';

import { X } from 'lucide-react';
import { useDataStore } from '@/lib/store';

export function ProjectContext() {
  const { selectedProject, setSelectedProject } = useDataStore();

  if (!selectedProject) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 px-3 border-r h-full bg-muted/30">
      <div className="flex items-center gap-2 text-sm">
        <div className="h-2 w-2 rounded-full bg-blue-500" />
        <span className="font-medium text-foreground">{selectedProject.name}</span>
        <button
          onClick={() => setSelectedProject(null)}
          className="ml-1 text-muted-foreground hover:text-foreground transition-colors"
          title="Fermer le projet"
          aria-label="Fermer le projet"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
