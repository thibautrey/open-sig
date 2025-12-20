'use client';

import {
  ArrowRight,
  Book,
  Box,
  Eye,
  FolderClock,
  MousePointer2,
  PlusCircle,
  UploadCloud,
  Briefcase,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ProjectsManagerModal } from '@/components/projects-manager-modal';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { useDataStore } from '@/lib/store';
import { useMemo } from 'react';

type QuickAction = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

type LastItem = {
  type: 'VIEW' | 'MAP' | 'RAW';
  title: string;
  subtitle?: string;
  updatedAt: string;
  href: string;
};

const quickActions: QuickAction[] = [
  {
    title: 'Nouveau projet MAP',
    description: 'Créez une carte à partir de vos datasets RAW.',
    href: '/map',
    icon: PlusCircle,
  },
  {
    title: 'Importer des données RAW',
    description: 'Déposez ou ajoutez un fichier GeoJSON, Shapefile, WFS.',
    href: '/raw',
    icon: UploadCloud,
  },
  {
    title: 'Ouvrir le visualiseur VIEW',
    description: 'Consultez vos vues et styles existants.',
    href: '/view',
    icon: Eye,
  },
  {
    title: 'Documentation & aide',
    description: 'Guides rapides et raccourcis clavier.',
    href: '/docs',
    icon: Book,
  },
];

function QuickShortcut({ action }: { action: QuickAction }) {
  const Icon = action.icon;

  return (
    <Link
      href={action.href}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card/70 p-4 transition hover:-translate-y-0.5 hover:border-primary/70 hover:bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/60"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary/15">
          <Icon className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">{action.title}</p>
          <p className="text-xs text-muted-foreground">{action.description}</p>
        </div>
      </div>
      <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:text-primary" />
    </Link>
  );
}

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Date inconnue';

  const diff = Date.now() - date.getTime();
  const units = [
    { limit: 60, name: 'seconde', value: 1000 },
    { limit: 60, name: 'minute', value: 60 * 1000 },
    { limit: 24, name: 'heure', value: 60 * 60 * 1000 },
    { limit: 7, name: 'jour', value: 24 * 60 * 60 * 1000 },
    { limit: 4, name: 'semaine', value: 7 * 24 * 60 * 60 * 1000 },
    { limit: Infinity, name: 'mois', value: 30 * 24 * 60 * 60 * 1000 },
  ];

  for (const unit of units) {
    const value = Math.floor(diff / unit.value);
    if (value < unit.limit) {
      const plural = value > 1 ? 's' : '';
      return value === 0 ? "À l'instant" : `Il y a ${value} ${unit.name}${plural}`;
    }
  }

  return 'Il y a longtemps';
}

export default function Home() {
  const { rawDatasets, mapDefinitions, viewDefinitions, projects } = useDataStore();

  const counts = useMemo(
    () => ({
      raw: rawDatasets.length,
      map: mapDefinitions.length,
      view: viewDefinitions.length,
      project: projects.length,
    }),
    [rawDatasets.length, mapDefinitions.length, viewDefinitions.length, projects.length]
  );

  const lastItem = useMemo<LastItem | null>(() => {
    const mapLookup = new Map(mapDefinitions.map((m) => [m.id, m]));
    const rawLookup = new Map(rawDatasets.map((r) => [r.id, r]));
    const candidates: LastItem[] = [];

    viewDefinitions.forEach((view) => {
      const mapName = mapLookup.get(view.mapId)?.name;
      candidates.push({
        type: 'VIEW',
        title: view.name,
        subtitle: mapName ? `Basée sur ${mapName}` : undefined,
        updatedAt: view.updatedAt ?? view.createdAt,
        href: '/view',
      });
    });

    mapDefinitions.forEach((map) => {
      const sources = map.inputs
        .map((id) => rawLookup.get(id)?.name ?? null)
        .filter(Boolean) as string[];

      const sourceLabel =
        sources.length === 0
          ? 'Aucune source RAW liée'
          : sources.length <= 2
            ? `Sources: ${sources.join(', ')}`
            : `Sources: ${sources.slice(0, 2).join(', ')} +${sources.length - 2}`;

      candidates.push({
        type: 'MAP',
        title: map.name,
        subtitle: sourceLabel,
        updatedAt: map.updatedAt ?? map.createdAt,
        href: '/map',
      });
    });

    rawDatasets.forEach((raw) => {
      const featureLabel =
        raw.featureCount > 0
          ? `${raw.featureCount} entité${raw.featureCount > 1 ? 's' : ''}`
          : raw.geometryType;

      candidates.push({
        type: 'RAW',
        title: raw.name,
        subtitle: featureLabel,
        updatedAt: raw.updatedAt ?? raw.createdAt,
        href: '/raw',
      });
    });

    if (candidates.length === 0) return null;

    return candidates.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )[0];
  }, [mapDefinitions, rawDatasets, viewDefinitions]);

  return (
    <div className="relative flex h-full w-full overflow-auto bg-gradient-to-br from-muted/40 via-background to-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.08),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(16,185,129,0.07),transparent_30%)]" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-14">
        <header className="space-y-2">
          <h1 className="text-4xl font-semibold text-foreground sm:text-5xl">OpenSIG</h1>

          <div className="flex flex-wrap gap-2 pt-2 text-xs text-muted-foreground">
            <span className="rounded-full border border-border/70 bg-card/70 px-3 py-1">
              RAW · {counts.raw}
            </span>
            <span className="rounded-full border border-border/70 bg-card/70 px-3 py-1">
              MAP · {counts.map}
            </span>
            <span className="rounded-full border border-border/70 bg-card/70 px-3 py-1">
              VIEW · {counts.view}
            </span>
            <span className="rounded-full border border-border/70 bg-card/70 px-3 py-1">
              PROJET · {counts.project}
            </span>
          </div>

          <div className="pt-4">
            <ProjectsManagerModal
              trigger={
                <Button variant="outline" size="sm" className="gap-2">
                  <Briefcase className="h-4 w-4" />
                  Gérer les projets
                </Button>
              }
            />
          </div>
        </header>

        <div className="rounded-[28px] border border-border/70 bg-background/90 p-6 shadow-[0_30px_70px_-50px_rgba(15,23,42,0.45)] backdrop-blur-sm">
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-muted-foreground">
                <MousePointer2 className="h-4 w-4 text-primary" />
                Démarrages rapides
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {quickActions.map((action) => (
                  <QuickShortcut key={action.title} action={action} />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-border/70 bg-card/80 p-5 shadow-inner">
                {lastItem ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-muted-foreground">
                        <FolderClock className="h-4 w-4 text-primary" />
                        {lastItem.type === 'RAW'
                          ? 'Dernier dataset RAW'
                          : lastItem.type === 'MAP'
                            ? 'Dernière définition MAP'
                            : 'Dernière vue VIEW'}
                      </div>
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary">
                        {formatRelativeTime(lastItem.updatedAt)}
                      </span>
                    </div>
                    <div className="mt-3 space-y-2">
                      <p className="text-xl font-semibold text-foreground">{lastItem.title}</p>
                      {lastItem.subtitle && (
                        <p className="text-sm text-muted-foreground">{lastItem.subtitle}</p>
                      )}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <Button asChild size="lg" className="px-5">
                        <Link href={lastItem.href}>
                          {lastItem.type === 'RAW'
                            ? 'Ouvrir RAW'
                            : lastItem.type === 'MAP'
                              ? 'Ouvrir MAP'
                              : 'Ouvrir VIEW'}
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="lg" className="px-5">
                        <Link
                          href={
                            lastItem.type === 'RAW'
                              ? '/raw'
                              : lastItem.type === 'MAP'
                                ? '/map'
                                : '/view'
                          }
                        >
                          Parcourir les{' '}
                          {lastItem.type === 'RAW'
                            ? 'datasets'
                            : lastItem.type === 'MAP'
                              ? 'cartes'
                              : 'vues'}
                        </Link>
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-muted-foreground">
                      <FolderClock className="h-4 w-4 text-primary" />
                      Aucun élément récent
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Importez un dataset RAW ou créez une MAP pour voir apparaître vos derniers
                      travaux ici.
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button asChild size="lg" className="px-5">
                        <Link href="/raw">Importer des données</Link>
                      </Button>
                      <Button asChild variant="outline" size="lg" className="px-5">
                        <Link href="/map">Créer une carte</Link>
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 rounded-2xl border border-dashed border-border/70 bg-card/60 p-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2 font-medium text-foreground">
                  <Box className="h-4 w-4 text-primary" />
                  Glisser-déposer un fichier pour l&apos;importer
                </div>
                <p>
                  Formats pris en charge : GeoJSON, Shapefile, WFS. Les données restent immuables
                  dans RAW.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
