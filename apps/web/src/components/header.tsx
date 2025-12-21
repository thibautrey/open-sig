'use client';

import {
  Book,
  Briefcase,
  ChevronDown,
  Database,
  Download,
  Eye,
  FileUp,
  FolderOpen,
  HelpCircle,
  Keyboard,
  Layers,
  LogIn,
  Map,
  Plus,
  Save,
  Settings,
  Share2,
  Upload,
  User,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { Button } from '@/components/ui/button';
import { ProjectsManagerModal } from '@/components/projects-manager-modal';
import { ProjectContext } from '@/components/project-context';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Link, usePathname } from '@/i18n/routing';
import { LanguageSwitcher } from '@/components/language-switcher';

export function Header() {
  const t = useTranslations('header');
  const tMenu = useTranslations('menu');
  const [projectsModalOpen, setProjectsModalOpen] = useState(false);
  const pathname = usePathname();
  const isMapView = pathname !== '/';

  return (
    <header className="flex h-12 shrink-0 items-center border-b bg-background">
      {/* Logo & Sidebar Trigger */}
      <div className="flex items-center gap-2 px-2">
        <Link href="/" className="flex items-center gap-2 px-2">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-primary">
            <Layers className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold">opensig</span>
        </Link>
      </div>

      {/* Project Context - Like VS Code */}
      <ProjectContext />

      {/* Menu Bar - ArcGIS Style */}
      <nav className="flex items-center gap-1 px-2">
        {/* File Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 px-3 text-sm">
              {t('file')}
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem>
              <Plus className="mr-2 h-4 w-4" />
              {t('newProject')}
              <DropdownMenuShortcut>⌘N</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setProjectsModalOpen(true)}>
              <FolderOpen className="mr-2 h-4 w-4" />
              {t('openProject')}
              <DropdownMenuShortcut>⌘O</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Save className="mr-2 h-4 w-4" />
              {t('save')}
              <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Download className="mr-2 h-4 w-4" />
              {t('export')}
              <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Share2 className="mr-2 h-4 w-4" />
              {t('share')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Data Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 px-3 text-sm">
              {t('data')}
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel className="flex items-center gap-2 text-blue-600">
              <Database className="h-4 w-4" />
              {tMenu('rawDatasets')}
            </DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href="/raw">
                <Upload className="mr-2 h-4 w-4" />
                {tMenu('importDataset')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>{tMenu('manageSources')}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center gap-2 text-green-600">
              <Map className="h-4 w-4" />
              {tMenu('layers')}
            </DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href="/map">
                <Plus className="mr-2 h-4 w-4" />
                {tMenu('createMap')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>{tMenu('queryEditor')}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center gap-2 text-purple-600">
              <Eye className="h-4 w-4" />
              {tMenu('viewVisualizations')}
            </DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href="/view">
                <Plus className="mr-2 h-4 w-4" />
                {tMenu('createView')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>{tMenu('styleEditor')}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Analysis Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 px-3 text-sm">
              {t('analysis')}
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem>{tMenu('spatialAnalysis')}</DropdownMenuItem>
            <DropdownMenuItem>{tMenu('geoprocessing')}</DropdownMenuItem>
            <DropdownMenuItem>{tMenu('statistics')}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>{tMenu('dataValidation')}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Help Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 px-3 text-sm">
              {t('help')}
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem>
              <Book className="mr-2 h-4 w-4" />
              {t('documentation')}
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Keyboard className="mr-2 h-4 w-4" />
              {t('shortcuts')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <HelpCircle className="mr-2 h-4 w-4" />{t('about')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>

      {/* Right side actions */}
      <div className="ml-auto flex items-center gap-2 px-4">
        {/* Quick nav tabs */}
        <div className="hidden md:flex items-center gap-1 rounded-lg border bg-muted/50 p-1">
          <Link
            href="/raw"
            className={cn(
              'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              pathname === '/raw'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Database className="h-3.5 w-3.5 text-blue-500" />
            RAW
          </Link>
          <Link
            href="/map"
            className={cn(
              'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              pathname === '/map'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Map className="h-3.5 w-3.5 text-green-500" />
            Layers
          </Link>
          <Link
            href="/view"
            className={cn(
              'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              pathname === '/view'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Eye className="h-3.5 w-3.5 text-purple-500" />
            VIEW
          </Link>
        </div>

        <LanguageSwitcher />
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Settings className="h-4 w-4" />
        </Button>
      </div>

      {/* Projects Manager Modal */}
      <ProjectsManagerModal open={projectsModalOpen} onOpenChange={setProjectsModalOpen} />
    </header>
  );
}
