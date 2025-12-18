/**
 * Dependency Graph & Validation Rules
 * 
 * Enforces the RAW → MAP → VIEW dependency hierarchy.
 */

import { RawDataset } from './raw';
import { MapDefinition } from './map';
import { ViewDefinition } from './view';

export interface DependencyNode {
  id: string;
  type: 'raw' | 'map' | 'view';
  dependsOn: string[];
}

/**
 * Build a dependency graph from definitions
 */
export function buildDependencyGraph(
  raws: RawDataset[],
  maps: MapDefinition[],
  views: ViewDefinition[]
): DependencyNode[] {
  const nodes: DependencyNode[] = [];
  
  // RAW nodes have no dependencies
  for (const raw of raws) {
    nodes.push({
      id: raw.id,
      type: 'raw',
      dependsOn: [],
    });
  }
  
  // MAP nodes depend on RAW datasets
  for (const map of maps) {
    nodes.push({
      id: map.id,
      type: 'map',
      dependsOn: map.inputs.map(input => input.datasetId),
    });
  }
  
  // VIEW nodes depend on MAP definitions
  for (const view of views) {
    nodes.push({
      id: view.id,
      type: 'view',
      dependsOn: view.sources.map(source => source.mapId),
    });
  }
  
  return nodes;
}

/**
 * Validate that the dependency graph is acyclic and follows RAW → MAP → VIEW
 */
export function validateDependencyGraph(nodes: DependencyNode[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  
  // Check for cycles using DFS
  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  
  function hasCycle(nodeId: string): boolean {
    if (recursionStack.has(nodeId)) {
      errors.push(`Circular dependency detected involving ${nodeId}`);
      return true;
    }
    
    if (visited.has(nodeId)) {
      return false;
    }
    
    visited.add(nodeId);
    recursionStack.add(nodeId);
    
    const node = nodeMap.get(nodeId);
    if (node) {
      for (const depId of node.dependsOn) {
        if (hasCycle(depId)) {
          return true;
        }
      }
    }
    
    recursionStack.delete(nodeId);
    return false;
  }
  
  for (const node of nodes) {
    if (hasCycle(node.id)) {
      break; // Stop on first cycle
    }
  }
  
  // Check hierarchy: MAP can only depend on RAW, VIEW can only depend on MAP
  for (const node of nodes) {
    if (node.type === 'raw' && node.dependsOn.length > 0) {
      errors.push(`RAW dataset ${node.id} cannot have dependencies`);
    }
    
    if (node.type === 'map') {
      for (const depId of node.dependsOn) {
        const dep = nodeMap.get(depId);
        if (dep && dep.type !== 'raw') {
          errors.push(`MAP ${node.id} can only depend on RAW datasets, found ${dep.type}`);
        }
      }
    }
    
    if (node.type === 'view') {
      for (const depId of node.dependsOn) {
        const dep = nodeMap.get(depId);
        if (dep && dep.type !== 'map') {
          errors.push(`VIEW ${node.id} can only depend on MAP definitions, found ${dep.type}`);
        }
      }
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Get all dependents of a node (what depends on this?)
 */
export function getDependents(nodeId: string, nodes: DependencyNode[]): DependencyNode[] {
  return nodes.filter(node => node.dependsOn.includes(nodeId));
}

/**
 * Get all dependencies of a node recursively
 */
export function getAllDependencies(nodeId: string, nodes: DependencyNode[]): string[] {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const dependencies = new Set<string>();
  
  function traverse(id: string) {
    const node = nodeMap.get(id);
    if (!node) return;
    
    for (const depId of node.dependsOn) {
      if (!dependencies.has(depId)) {
        dependencies.add(depId);
        traverse(depId);
      }
    }
  }
  
  traverse(nodeId);
  return Array.from(dependencies);
}

/**
 * Check if deleting a node would break dependencies
 */
export function canDelete(nodeId: string, nodes: DependencyNode[]): { can: boolean; blockers: string[] } {
  const dependents = getDependents(nodeId, nodes);
  
  return {
    can: dependents.length === 0,
    blockers: dependents.map(d => d.id),
  };
}
