'use client';

import { Info, Layers, Settings, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useTranslations } from 'next-intl';

interface PropertiesPanelProps {
  className?: string;
  defaultOpen?: boolean;
}

export function PropertiesPanel({ className, defaultOpen = false }: PropertiesPanelProps) {
  const t = useTranslations('propertiesPanel');
  const tBasemap = useTranslations('basemap');
  const tCrs = useTranslations('crs');
  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (!isOpen) {
    return (
      <div className={cn('hidden md:flex flex-col gap-2 p-2 border-l bg-background', className)}>
        <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setIsOpen(true)}>
          <Info className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" className="h-9 w-9">
          <Layers className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" className="h-9 w-9">
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className={cn('hidden md:flex w-80 shrink-0 flex-col border-l bg-background', className)}>
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h3 className="font-semibold">{t('title')}</h3>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsOpen(false)}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      <Tabs defaultValue="info" className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-3 px-2 pt-2">
          <TabsTrigger value="info" className="text-xs">
            <Info className="mr-1.5 h-3.5 w-3.5" />
            {t('info')}
          </TabsTrigger>
          <TabsTrigger value="layers" className="text-xs">
            <Layers className="mr-1.5 h-3.5 w-3.5" />
            {t('layers')}
          </TabsTrigger>
          <TabsTrigger value="settings" className="text-xs">
            <Settings className="mr-1.5 h-3.5 w-3.5" />
            {t('settings')}
          </TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1">
          <TabsContent value="info" className="m-0 p-4">
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">
                  {t('selectedElement')}
                </h4>
                <p className="text-sm">{t('noSelection')}</p>
              </div>

              <div className="rounded-lg border p-3 space-y-2">
                <h4 className="text-sm font-medium">{t('cursorPosition')}</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">{t('lat')}</span>
                    <span className="ml-1 font-mono">48.8534</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">{t('lng')}</span>
                    <span className="ml-1 font-mono">2.3488</span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border p-3 space-y-2">
                <h4 className="text-sm font-medium">{t('scale')}</h4>
                <p className="text-xs text-muted-foreground">1:50,000</p>
              </div>

              <div className="rounded-lg border p-3 space-y-2">
                <h4 className="text-sm font-medium">{t('coordinateSystem')}</h4>
                <p className="text-xs text-muted-foreground">WGS 84 (EPSG:4326)</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="layers" className="m-0 p-4">
            <div className="space-y-4">
              <div className="rounded-lg border p-3">
                <h4 className="text-sm font-medium mb-2">{t('layerOrder')}</h4>
                <p className="text-xs text-muted-foreground">
                  {t('dragToReorder')}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                  <span>Vue publique</span>
                  <span className="text-xs text-muted-foreground">VIEW</span>
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                  <span>Plan de ville</span>
                  <span className="text-xs text-muted-foreground">MAP</span>
                </div>
                <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                  <span>Parcelles cadastrales</span>
                  <span className="text-xs text-muted-foreground">RAW</span>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="m-0 p-4">
            <div className="space-y-4">
              <div className="rounded-lg border p-3 space-y-2">
                <h4 className="text-sm font-medium">{t('basemap')}</h4>
                <select className="w-full rounded-md border bg-background px-3 py-2 text-sm">
                  <option>{tBasemap('openStreetMap')}</option>
                  <option>{tBasemap('satellite')}</option>
                  <option>{tBasemap('terrain')}</option>
                  <option>{tBasemap('dark')}</option>
                </select>
              </div>

              <div className="rounded-lg border p-3 space-y-2">
                <h4 className="text-sm font-medium">{t('projection')}</h4>
                <select className="w-full rounded-md border bg-background px-3 py-2 text-sm">
                  <option>{tCrs('webMercator')}</option>
                  <option>{tCrs('wgs84')}</option>
                  <option>{tCrs('lambert93')}</option>
                </select>
              </div>

              <div className="rounded-lg border p-3 space-y-2">
                <h4 className="text-sm font-medium">{t('units')}</h4>
                <select className="w-full rounded-md border bg-background px-3 py-2 text-sm">
                  <option>{t('meters')}</option>
                  <option>{t('kilometers')}</option>
                  <option>{t('feet')}</option>
                  <option>{t('miles')}</option>
                </select>
              </div>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
