# Gestionnaire de Projets - Modal Réutilisable

## Description

Le composant `ProjectsManagerModal` est une modal réutilisable qui permet de gérer les projets géospatiales directement depuis la base de données IndexedDB.

## Caractéristiques

✅ **Réutilisable** - Utilisable n'importe où dans le projet avec le props `trigger`
✅ **Données réelles** - Connectée à la base de données IndexedDB via Dexie
✅ **Opérations CRUD** - Créer, lire, mettre à jour et supprimer des projets
✅ **Synchronisation en direct** - Mise à jour automatique avec les hooks Dexie Live Queries
✅ **Gestion d'erreurs** - Messages d'erreur et de succès clairs
✅ **Responsive** - Fonctionne sur tous les appareils

## Installation du système

### 1. Base de données (db.ts)

- ✅ Table `projects` ajoutée à Dexie
- ✅ Service `projectService` avec opérations CRUD
- ✅ Version de la base de données mise à jour (v3)

### 2. État global (store.ts - Zustand)

- ✅ État `projects` ajouté
- ✅ Sélection `selectedProject` ajoutée
- ✅ Actions optimistes pour la mise à jour locale

### 3. Hooks (use-database.tsx)

- ✅ `useProjects()` - Récupère tous les projets
- ✅ `useProject(id)` - Récupère un projet spécifique
- ✅ `useProjectActions()` - Create, update, delete avec gestion d'erreurs
- ✅ `useInitializeDatabase()` - Synchronisation avec la base

### 4. Composants d'interface

- ✅ `ProjectsManagerModal` - Modal complète pour gérer les projets
- ✅ Intégration dans le menu Fichier du header
- ✅ Bouton dans la page d'accueil

## Utilisation

### Intégration simple

```tsx
import { ProjectsManagerModal } from "@/components/projects-manager-modal"

// Avec un trigger personnalisé
<ProjectsManagerModal
  trigger={<Button>Gérer mes projets</Button>}
/>

// Ou contrôler l'état manuellement
const [isOpen, setIsOpen] = useState(false)
<ProjectsManagerModal
  open={isOpen}
  onOpenChange={setIsOpen}
  onProjectSelect={(project) => console.log(project)}
/>
```

### Intégration dans le menu fichiers

Le composant est intégré dans le menu "Fichier" du header :

- Menu Fichier → "Mes projets" → Ouvre la modal

### Structure des données

```typescript
interface ProjectRecord {
  id: string; // UUID unique
  name: string; // Nom du projet (requis)
  description?: string; // Description optionnelle
  rawDatasetIds: string[]; // IDs des datasets RAW
  mapDefinitionIds: string[]; // IDs des cartes
  viewDefinitionIds: string[]; // IDs des vues
  metadata?: Record<string, unknown>;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}
```

## Flux d'utilisation

1. **Créer un projet**
   - Remplir le nom (requis)
   - Remplir la description (optionnel)
   - Cliquer "Créer"
   - Le projet est sauvegardé dans IndexedDB

2. **Modifier un projet**
   - Cliquer sur le projet dans la liste
   - Les champs se remplissent automatiquement
   - Modifier les valeurs
   - Cliquer "Mettre à jour"

3. **Supprimer un projet**
   - Cliquer l'icône trash à droite du projet
   - Confirmer la suppression

4. **Voir les statistiques**
   - Chaque projet affiche :
     - Nombre de datasets RAW
     - Nombre de cartes
     - Nombre de vues

## Intégrations existantes

### Page d'accueil (/)

- Badge "PROJET · N" affichant le nombre de projets
- Bouton "Gérer les projets" dans l'en-tête

### Menu Fichier (header)

- "Mes projets" ouvre la modal
- Icône Briefcase pour une identification visuelle

## Technologies utilisées

- **Zustand** - Gestion d'état global
- **Dexie.js** - IndexedDB avec React hooks
- **Shadcn/UI** - Composants UI
- **Lucide Icons** - Icônes

## Prochaines étapes possibles

- [ ] Lier les datasets/cartes/vues aux projets
- [ ] Export/import de projets
- [ ] Partage de projets (contrôle d'accès)
- [ ] Historique des modifications
- [ ] Collaboration temps réel
- [ ] Tags/catégories pour les projets
