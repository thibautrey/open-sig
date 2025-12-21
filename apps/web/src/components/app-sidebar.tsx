'use client';

import {
  ChevronDown,
  ChevronRight,
  Database,
  Eye,
  EyeOff,
  Folder,
  FolderOpen,
  Layers,
  Map,
  MoreHorizontal,
  Plus,
  Search,
} from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';

import { Badge } from '@/components/ui/badge';
import { useDataStore } from '@/lib/store';
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';

// Types pour les couches de données
interface Layer {
  id: string;
  name: string;
  type: 'raw' | 'map' | 'view';
  visible: boolean;
  children?: Layer[];
}

function LayerIcon({ type }: { type: 'raw' | 'map' | 'view' }) {
  switch (type) {
    case 'raw':
      return <Database className="h-4 w-4 text-blue-500" />;
    case 'map':
      return <Map className="h-4 w-4 text-green-500" />;
    case 'view':
      return <Eye className="h-4 w-4 text-purple-500" />;
  }
}

function LayerItem({ layer }: { layer: Layer }) {
  const t = useTranslations('sidebar');
  return (
    <SidebarMenuItem>
      <SidebarMenuButton className="group/item">
        <LayerIcon type={layer.type} />
        <span className="truncate">{layer.name}</span>
        {layer.visible ? (
          <Eye className="ml-auto h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover/item:opacity-100" />
        ) : (
          <EyeOff className="ml-auto h-3.5 w-3.5 text-muted-foreground/50 opacity-0 group-hover/item:opacity-100" />
        )}
      </SidebarMenuButton>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuAction>
            <MoreHorizontal className="h-4 w-4" />
          </SidebarMenuAction>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start">
          <DropdownMenuItem>
            {layer.visible ? (
              <>
                <EyeOff className="mr-2 h-4 w-4" />
                {t('hide')}
              </>
            ) : (
              <>
                <Eye className="mr-2 h-4 w-4" />
                {t('show')}
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem>{t('zoomToExtent')}</DropdownMenuItem>
          <DropdownMenuItem>{t('properties')}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive">{t('delete')}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  );
}

export function AppSidebar() {
  const t = useTranslations('sidebar');
  const tMenu = useTranslations('menu');
  const pathname = usePathname();
  const { selectedProject, rawDatasets, layers, viewDefinitions } = useDataStore();

  // Filtrer les données selon le projet sélectionné
  const projectRawDatasets = useMemo(() => {
    if (!selectedProject) return [];
    return rawDatasets.filter((raw) => selectedProject.rawDatasetIds.includes(raw.id));
  }, [selectedProject, rawDatasets]);

  const projectLayers = useMemo(() => {
    if (!selectedProject) return [];
    return layers.filter((layer) => selectedProject.layerIds.includes(layer.id));
  }, [selectedProject, layers]);

  const projectViewDefinitions = useMemo(() => {
    if (!selectedProject) return [];
    return viewDefinitions.filter((view) => selectedProject.viewDefinitionIds.includes(view.id));
  }, [selectedProject, viewDefinitions]);

  // Convertir les données en format Layer pour l'affichage
  const rawLayers: Layer[] = useMemo(
    () =>
      projectRawDatasets.map((raw) => ({
        id: raw.id,
        name: raw.name,
        type: 'raw' as const,
        visible: true,
      })),
    [projectRawDatasets]
  );

  const mapLayers: Layer[] = useMemo(
    () =>
      projectLayers.map((layer) => ({
        id: layer.id,
        name: layer.name,
        type: 'map' as const,
        visible: true,
      })),
    [projectLayers]
  );

  const viewLayers: Layer[] = useMemo(
    () =>
      projectViewDefinitions.map((view) => ({
        id: view.id,
        name: view.name,
        type: 'view' as const,
        visible: true,
      })),
    [projectViewDefinitions]
  );

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader className="border-b">
        <div className="px-2 pb-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <SidebarInput placeholder={t('search')} className="pl-8" />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Table of Contents - RAW Datasets */}
        <Collapsible defaultOpen className="group/collapsible">
          <SidebarGroup>
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger className="flex w-full items-center">
                <Database className="mr-2 h-4 w-4 text-blue-500" />
                {tMenu('rawDatasets')}
                <Badge variant="secondary" className="ml-auto mr-2 h-5 px-1.5 text-xs">
                  {rawLayers.length}
                </Badge>
                <ChevronRight className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <SidebarGroupAction asChild>
              <Link href="/raw">
                <Plus className="h-4 w-4" />
                <span className="sr-only">{t('addDataset')}</span>
              </Link>
            </SidebarGroupAction>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {rawLayers.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground">
                      {selectedProject ? t('noItems') : 'Sélectionnez un projet'}
                    </div>
                  ) : (
                    rawLayers.map((layer) => <LayerItem key={layer.id} layer={layer} />)
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>

        {/* Layers */}
        <Collapsible defaultOpen className="group/collapsible">
          <SidebarGroup>
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger className="flex w-full items-center">
                <Map className="mr-2 h-4 w-4 text-green-500" />
                {tMenu('layers')}
                <Badge variant="secondary" className="ml-auto mr-2 h-5 px-1.5 text-xs">
                  {mapLayers.length}
                </Badge>
                <ChevronRight className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <SidebarGroupAction asChild>
              <Link href="/map">
                <Plus className="h-4 w-4" />
                <span className="sr-only">Ajouter carte</span>
              </Link>
            </SidebarGroupAction>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {mapLayers.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground">
                      {selectedProject ? t('noItems') : 'Sélectionnez un projet'}
                    </div>
                  ) : (
                    mapLayers.map((layer) => <LayerItem key={layer.id} layer={layer} />)
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>

        {/* VIEW Visualizations */}
        <Collapsible defaultOpen className="group/collapsible">
          <SidebarGroup>
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger className="flex w-full items-center">
                <Eye className="mr-2 h-4 w-4 text-purple-500" />
                {tMenu('viewVisualizations')}
                <Badge variant="secondary" className="ml-auto mr-2 h-5 px-1.5 text-xs">
                  {viewLayers.length}
                </Badge>
                <ChevronRight className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <SidebarGroupAction asChild>
              <Link href="/view">
                <Plus className="h-4 w-4" />
                <span className="sr-only">Ajouter vue</span>
              </Link>
            </SidebarGroupAction>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {viewLayers.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground">
                      {selectedProject ? t('noItems') : 'Sélectionnez un projet'}
                    </div>
                  ) : (
                    viewLayers.map((layer) => <LayerItem key={layer.id} layer={layer} />)
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      </SidebarContent>

      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="sm">
              <span className="text-xs text-muted-foreground">© 2025 opensig</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
