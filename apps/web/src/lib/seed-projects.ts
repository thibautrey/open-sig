/**
 * Fichier de données de test pour le gestionnaire de projets
 * À ajouter dans les outils de développement (DevTools) du navigateur
 */

import { projectService } from '@/lib/db';

export async function seedProjects() {
  const projects = [
    {
      name: 'Analyse Urbaine 2024',
      description: 'Étude complète du développement urbain dans la région parisienne',
      rawDatasetIds: [],
      mapDefinitionIds: [],
      viewDefinitionIds: [],
    },
    {
      name: 'Réseau Transport',
      description: 'Cartographie des réseaux routiers et ferroviaires',
      rawDatasetIds: [],
      mapDefinitionIds: [],
      viewDefinitionIds: [],
    },
    {
      name: 'Zones Protégées',
      description: 'Inventaire des espaces naturels et zones de conservation',
      rawDatasetIds: [],
      mapDefinitionIds: [],
      viewDefinitionIds: [],
    },
    {
      name: 'Données Cadastrales',
      description: 'Gestion des parcelles et propriétés foncières',
      rawDatasetIds: [],
      mapDefinitionIds: [],
      viewDefinitionIds: [],
    },
  ];

  try {
    for (const project of projects) {
      await projectService.create(project);
      console.log(`✓ Créé: ${project.name}`);
    }
    console.log('✓ Données de test ajoutées avec succès!');
  } catch (error) {
    console.error("Erreur lors de l'ajout des données:", error);
  }
}

/**
 * Usage dans la console du navigateur:
 *
 * // Importer et exécuter
 * import { seedProjects } from '@/lib/seed-projects'
 * seedProjects()
 */
