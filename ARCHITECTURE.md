# Architecture du Gestionnaire de Projets

## Structure du système

```
┌─────────────────────────────────────────────────────────────┐
│                     UI COMPONENTS                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────┐      ┌──────────────────────────┐ │
│  │  Header.tsx          │      │  ProjectsManagerModal    │ │
│  │  - Menu Fichier      │◄────►│  - Formulaire créer      │ │
│  │  - "Mes projets"     │      │  - Liste des projets     │ │
│  │  - Lien vers Modal   │      │  - Actions CRUD          │ │
│  └──────────────────────┘      └──────────────────────────┘ │
│                                                              │
│  ┌──────────────────────┐                                   │
│  │  Page.tsx (/home)    │                                   │
│  │  - Badge projets     │                                   │
│  │  - Bouton accueil    │                                   │
│  └──────────────────────┘                                   │
└─────────────────────────────────────────────────────────────┘
                              ▲
                              │ useProjects()
                              │ useProjectActions()
                              │
┌─────────────────────────────────────────────────────────────┐
│                    HOOKS (use-database.tsx)                 │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  useInitializeDatabase()  ──► Synchronise IndexedDB + Store │
│  useProjects()           ──► Récupère tous les projets      │
│  useProject(id)          ──► Récupère un projet             │
│  useProjectActions()     ──► Create/Update/Delete          │
│                                                              │
│  Utilise Dexie Live Queries pour la synchronisation        │
└─────────────────────────────────────────────────────────────┘
                              ▲
                              │ Zustand Store
                              │ (state + setters)
                              │
┌─────────────────────────────────────────────────────────────┐
│                  STATE MANAGEMENT (store.ts)               │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  projects: Project[]                                        │
│  selectedProject: Project | null                            │
│  setProjects()                                              │
│  addProject()                                               │
│  updateProject()                                            │
│  removeProject()                                            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                              ▲
                              │ Dexie Services
                              │ (CRUD Operations)
                              │
┌─────────────────────────────────────────────────────────────┐
│              DATABASE LAYER (db.ts - Dexie)                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ OpenSigDatabase (Dexie)                             │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │ Tables:                                             │   │
│  │  • rawDatasets (RawDatasetRecord[])                 │   │
│  │  • mapDefinitions (MapDefinitionRecord[])          │   │
│  │  • viewDefinitions (ViewDefinitionRecord[])        │   │
│  │  • projects (ProjectRecord[])  ◄── NOUVEAU         │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  projectService.getAll()         ──► ProjectRecord[]       │
│  projectService.getById(id)      ──► ProjectRecord         │
│  projectService.create(data)     ──► ProjectRecord         │
│  projectService.update(id, data) ──► ProjectRecord         │
│  projectService.delete(id)       ──► boolean              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              BROWSER STORAGE (IndexedDB)                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Database: "opensig"                                        │
│  Version: 3                                                 │
│  Store: "projects"                                          │
│    - Index: id (primary key)                               │
│    - Index: name                                            │
│    - Index: createdAt                                       │
│                                                              │
│  {                                                           │
│    id: "uuid",                                             │
│    name: "string",                                         │
│    description: "string",                                  │
│    rawDatasetIds: ["uuid", ...],                          │
│    mapDefinitionIds: ["uuid", ...],                       │
│    viewDefinitionIds: ["uuid", ...],                      │
│    createdAt: "ISO8601",                                  │
│    updatedAt: "ISO8601"                                   │
│  }                                                           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Flux de données

### Création d'un projet

```
User remplit formulaire
        ↓
Click "Créer"
        ↓
ProjectsManagerModal.handleSubmit()
        ↓
useProjectActions().create()
        ↓
projectService.create()
        ↓
db.projects.add()
        ↓
IndexedDB
        ↓
Dexie Live Query détecte changement
        ↓
useLiveQuery() update hook
        ↓
Zustand store update
        ↓
Component re-render
        ↓
Utilisateur voit le nouveau projet
```

### Lecture des projets

```
Component utilise useProjects()
        ↓
Hook utilise useLiveQuery(db.projects.toArray())
        ↓
Zustand store.projects
        ↓
Liste affichée dans la modal
        ↓
Si changement dans IndexedDB
        ↓
Live Query notifie le hook
        ↓
Zustand update
        ↓
Component re-render automatique
```

## Fichiers modifiés et créés

### Modifiés

- `apps/web/src/lib/db.ts` - Ajout table projects + service
- `apps/web/src/lib/store.ts` - Ajout état projects + actions
- `apps/web/src/hooks/use-database.tsx` - Ajout hooks projects
- `apps/web/src/components/header.tsx` - Intégration modal au menu
- `apps/web/src/app/page.tsx` - Badge projects + bouton

### Créés

- `apps/web/src/components/projects-manager-modal.tsx` - Modal complète
- `apps/web/src/lib/seed-projects.ts` - Données de test
- `PROJECTS_MANAGER.md` - Documentation
- `ARCHITECTURE.md` - Ce fichier

## Points clés

✓ **Réactivité** - Dexie Live Queries + Zustand
✓ **Persistance** - IndexedDB (survit aux rafraîchissements)
✓ **Validation** - Les noms requis sont vérifiés
✓ **Gestion d'erreurs** - Messages clairs en cas de problème
✓ **Accessibilité** - Icônes + labels explicites
✓ **Responsive** - Modal s'adapte à tous les appareils
