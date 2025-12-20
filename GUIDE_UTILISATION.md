// GUIDE D'UTILISATION - Gestionnaire de Projets

/\*\*

- ============================================================
- 1.  UTILISATION SIMPLE (Déjà intégrée dans l'app)
- ============================================================
  \*/

// Dans n'importe quel composant
import { ProjectsManagerModal } from '@/components/projects-manager-modal'

export function MonComposant() {
return (
<ProjectsManagerModal
trigger={<button>Gérer les projets</button>}
/>
)
}

/\*\*

- ============================================================
- 2.  CONTRÔLE D'ÉTAT (Pour une intégration avancée)
- ============================================================
  \*/

import { useState } from 'react'

export function MonComposantAvecEtat() {
const [isOpen, setIsOpen] = useState(false)

const handleProjectSelect = (project) => {
console.log('Projet sélectionné:', project)
// Faire quelque chose avec le projet
}

return (
<ProjectsManagerModal
      open={isOpen}
      onOpenChange={setIsOpen}
      onProjectSelect={handleProjectSelect}
    />
)
}

/\*\*

- ============================================================
- 3.  ACCÈS AUX DONNÉES (Avec les hooks)
- ============================================================
  \*/

import { useProjects, useProjectActions } from '@/hooks/use-database'

export function ListeDesProjectsPersonnalisee() {
const { data: projects, isLoading } = useProjects()
const { create, update, remove } = useProjectActions()

if (isLoading) return <div>Chargement...</div>

return (
<div>
{projects?.map((project) => (
<div key={project.id}>
<h3>{project.name}</h3>
<p>{project.description}</p>
<button onClick={() => update(project.id, { name: 'Nouveau nom' })}>
Renommer
</button>
<button onClick={() => remove(project.id)}>Supprimer</button>
</div>
))}
</div>
)
}

/\*\*

- ============================================================
- 4.  CRÉER UN PROJET DIRECTEMENT
- ============================================================
  \*/

import { useProjectActions } from '@/hooks/use-database'

export function FormulaireCreationProjet() {
const { create } = useProjectActions()
const [name, setName] = useState('')
const [description, setDescription] = useState('')

const handleSubmit = async (e) => {
e.preventDefault()
try {
const project = await create({
name,
description,
rawDatasetIds: [],
mapDefinitionIds: [],
viewDefinitionIds: [],
})
console.log('Projet créé:', project)
setName('')
setDescription('')
} catch (error) {
console.error('Erreur:', error)
}
}

return (
<form onSubmit={handleSubmit}>
<input
value={name}
onChange={(e) => setName(e.target.value)}
placeholder="Nom du projet"
required
/>
<input
value={description}
onChange={(e) => setDescription(e.target.value)}
placeholder="Description"
/>
<button type="submit">Créer</button>
</form>
)
}

/\*\*

- ============================================================
- 5.  AJOUTER DES RESOURCES À UN PROJET
- ============================================================
  \*/

import { useProject, useProjectActions } from '@/hooks/use-database'

export function AjouterResourcesAuProjet(projectId: string) {
const { data: project } = useProject(projectId)
const { update } = useProjectActions()

const handleAddDataset = async (datasetId: string) => {
if (!project) return
await update(projectId, {
rawDatasetIds: [...(project.rawDatasetIds || []), datasetId],
})
}

const handleAddMap = async (mapId: string) => {
if (!project) return
await update(projectId, {
mapDefinitionIds: [...(project.mapDefinitionIds || []), mapId],
})
}

return (
<div>
<h2>{project?.name}</h2>
<button onClick={() => handleAddDataset('dataset-123')}> + Ajouter Dataset
</button>
<button onClick={() => handleAddMap('map-456')}>+ Ajouter Carte</button>
</div>
)
}

/\*\*

- ============================================================
- 6.  STRUCTURE DES DONNÉES
- ============================================================
  \*/

interface ProjectRecord {
id: string // UUID généré automatiquement
name: string // Nom requis
description?: string // Description optionnelle
rawDatasetIds: string[] // Références aux datasets
mapDefinitionIds: string[] // Références aux cartes
viewDefinitionIds: string[] // Références aux vues
metadata?: Record<string, unknown> // Données personnalisées
createdAt: string // ISO 8601 timestamp
updatedAt: string // ISO 8601 timestamp
}

/\*\*

- ============================================================
- 7.  EXEMPLE COMPLET - INTÉGRATION DANS UNE PAGE
- ============================================================
  \*/

import React from 'react'
import { ProjectsManagerModal } from '@/components/projects-manager-modal'
import { useProjects } from '@/hooks/use-database'

export default function PageProjects() {
const { data: projects, isLoading } = useProjects()

return (
<div className="p-6 space-y-6">
<header>
<h1 className="text-3xl font-bold">Mes projets</h1>
<p className="text-gray-600">Gérez vos projets géospatiales</p>
</header>

      <ProjectsManagerModal
        trigger={
          <button className="px-4 py-2 bg-blue-600 text-white rounded">
            Ouvrir le gestionnaire
          </button>
        }
      />

      <section>
        <h2 className="text-xl font-semibold mb-4">Résumé</h2>
        {isLoading ? (
          <p>Chargement...</p>
        ) : (
          <p>Vous avez {projects?.length || 0} projet(s)</p>
        )}
      </section>
    </div>

)
}

/\*\*

- ============================================================
- 8.  INTÉGRATION EXISTANTE DANS L'APP
- ============================================================
  \*/

// ✓ Header.tsx - Menu Fichier → "Mes projets"
// Localisation: /Users/thibaut/gitRepo/opensig/apps/web/src/components/header.tsx
// Ligne: 70-76 (DropdownMenuItem "Mes projets")

// ✓ Page.tsx (accueil) - Badge et bouton
// Localisation: /Users/thibaut/gitRepo/opensig/apps/web/src/app/page.tsx
// Badge: Affiche le nombre de projets
// Bouton: "Gérer les projets"

/\*\*

- ============================================================
- POINTS CLÉS À RETENIR
- ============================================================
  \*/

/\*

1. Le composant est RÉUTILISABLE
   - Peut être utilisé partout avec le prop 'trigger'
   - Ou contrôlé avec 'open' et 'onOpenChange'

2. Les données sont RÉELLES
   - Connectées à IndexedDB via Dexie
   - Persistent entre les sessions navigateur

3. Synchronisation AUTOMATIQUE
   - Dexie Live Queries
   - Zustand state management
   - Re-render automatique

4. SÉCURITÉ
   - Validation des noms (requis)
   - Confirmation de suppression
   - Gestion d'erreurs robuste

5. UX
   - Messages de succès/erreur
   - Loading states
   - Responsive design
   - Icônes explicites
     \*/
