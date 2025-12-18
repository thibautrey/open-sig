import { z } from 'zod';

/**
 * VERSIONING & PROVENANCE
 * 
 * This module defines comprehensive versioning and provenance tracking
 * for RAW datasets, MAP definitions, and VIEW definitions.
 * 
 * Key Principles:
 * - RAW datasets are immutable—new versions are created rather than modified
 * - MAP definitions track input versions for reproducibility
 * - All changes are audited with full provenance tracking
 */

// ============================================================================
// VERSION METADATA
// ============================================================================

/**
 * Version represents a specific point in an entity's lifecycle
 */
export const versionSchema = z.object({
  number: z.number().int().positive(), // Sequential version number (1, 2, 3...)
  createdAt: z.coerce.date(),
  createdBy: z.string(), // User ID or system agent
  
  // Link to parent version (if this is a revision)
  parentId: z.string().uuid().optional(),
  
  // Semantic versioning tags (optional)
  tags: z.array(z.string()).default([]),
  
  // Change description
  changeDescription: z.string().optional(),
  changeType: z.enum([
    'initial',     // First version
    'minor',       // Small changes, backward compatible
    'major',       // Breaking changes
    'patch',       // Bug fixes
    'rollback',    // Revert to previous version
  ]),
  
  // Checksum for integrity verification
  checksum: z.string(), // SHA256 of content
  
  // Version status
  status: z.enum(['draft', 'active', 'deprecated', 'archived']).default('active'),
  deprecatedAt: z.coerce.date().optional(),
  deprecationReason: z.string().optional(),
});

export type Version = z.infer<typeof versionSchema>;

/**
 * Version history for an entity
 */
export const versionHistorySchema = z.object({
  entityId: z.string().uuid(),
  entityType: z.enum(['raw-dataset', 'map-definition', 'view-definition']),
  versions: z.array(versionSchema),
  
  // Current/active version
  currentVersion: z.number().int().positive(),
});

export type VersionHistory = z.infer<typeof versionHistorySchema>;

// ============================================================================
// LINEAGE & DEPENDENCY TRACKING
// ============================================================================

/**
 * Dependency represents a relationship between entities
 * e.g., a MAP depends on RAW datasets, a VIEW depends on a MAP
 */
export const dependencySchema = z.object({
  // Source entity (the one that depends)
  sourceId: z.string().uuid(),
  sourceType: z.enum(['map-definition', 'view-definition']),
  
  // Target entity (the one being depended upon)
  targetId: z.string().uuid(),
  targetType: z.enum(['raw-dataset', 'map-definition']),
  
  // Version pinning
  targetVersion: z.number().int().positive().optional(), // If pinned to specific version
  
  // Dependency metadata
  createdAt: z.coerce.date(),
  
  // Relationship type
  relationship: z.enum([
    'consumes',    // General consumption (MAP consumes RAW, VIEW consumes MAP)
    'derives',     // Derived from (implicit transformation)
    'references',  // References but doesn't transform
  ]).default('consumes'),
});

export type Dependency = z.infer<typeof dependencySchema>;

/**
 * Lineage metadata: complete provenance chain
 */
export const lineageMetadataSchema = z.object({
  entityId: z.string().uuid(),
  entityType: z.enum(['raw-dataset', 'map-definition', 'view-definition']),
  
  // Direct dependencies
  dependencies: z.array(dependencySchema),
  
  // Transitive dependencies (entire chain)
  transitiveDependencies: z.array(z.object({
    entityId: z.string().uuid(),
    entityType: z.enum(['raw-dataset', 'map-definition', 'view-definition']),
    depth: z.number().int().nonnegative(), // 0 = direct, 1 = one level removed, etc.
  })),
  
  // Dependents (who depends on this entity)
  dependents: z.array(z.object({
    entityId: z.string().uuid(),
    entityType: z.enum(['map-definition', 'view-definition']),
  })),
  
  // Last computed
  computedAt: z.coerce.date(),
});

export type LineageMetadata = z.infer<typeof lineageMetadataSchema>;

// ============================================================================
// AUDIT TRAIL
// ============================================================================

/**
 * Audit event: records every action performed on entities
 */
export const auditEventSchema = z.object({
  id: z.string().uuid(),
  timestamp: z.coerce.date(),
  
  // Who performed the action
  actor: z.object({
    id: z.string(),
    type: z.enum(['user', 'system', 'api', 'agent']),
    name: z.string().optional(),
  }),
  
  // What was acted upon
  target: z.object({
    id: z.string().uuid(),
    type: z.enum(['raw-dataset', 'map-definition', 'view-definition']),
    version: z.number().int().positive().optional(),
  }),
  
  // What action was performed
  action: z.enum([
    // CRUD operations
    'create',
    'read',
    'update',
    'delete',
    
    // Version operations
    'version-created',
    'version-deprecated',
    'version-archived',
    'version-rollback',
    
    // Map operations
    'map-refreshed',
    'map-materialized',
    
    // Permission operations
    'permission-granted',
    'permission-revoked',
    
    // Sharing operations
    'share-created',
    'share-revoked',
  ]),
  
  // Action details
  details: z.record(z.unknown()).optional(),
  
  // Action result
  result: z.enum(['success', 'failure', 'partial']),
  error: z.string().optional(),
  
  // Context
  context: z.object({
    ipAddress: z.string().optional(),
    userAgent: z.string().optional(),
    sessionId: z.string().optional(),
  }).optional(),
});

export type AuditEvent = z.infer<typeof auditEventSchema>;

/**
 * Audit trail: collection of events for an entity
 */
export const auditTrailSchema = z.object({
  entityId: z.string().uuid(),
  entityType: z.enum(['raw-dataset', 'map-definition', 'view-definition']),
  events: z.array(auditEventSchema),
  
  // Summary statistics
  totalEvents: z.number().int().nonnegative(),
  firstEvent: z.coerce.date(),
  lastEvent: z.coerce.date(),
});

export type AuditTrail = z.infer<typeof auditTrailSchema>;

// ============================================================================
// MAP REPRODUCIBILITY
// ============================================================================

/**
 * Reproducibility manifest: ensures a MAP can be exactly recreated
 */
export const reproducibilityManifestSchema = z.object({
  mapId: z.string().uuid(),
  mapVersion: z.number().int().positive(),
  
  // Snapshot of all inputs at time of creation/refresh
  inputs: z.array(z.object({
    alias: z.string(),
    datasetId: z.string().uuid(),
    datasetVersion: z.number().int().positive(),
    checksum: z.string(), // SHA256 of dataset at this version
  })),
  
  // Query definition at time of execution
  queryDefinition: z.string(),
  queryParameters: z.record(z.union([z.string(), z.number(), z.boolean()])).optional(),
  
  // Output specification
  outputChecksum: z.string(), // SHA256 of output data
  featureCount: z.number().int().nonnegative(),
  
  // Environment
  executedAt: z.coerce.date(),
  executedBy: z.string(),
  systemVersion: z.string(), // opensig version
  
  // Verification
  verified: z.boolean().default(false),
  verifiedAt: z.coerce.date().optional(),
});

export type ReproducibilityManifest = z.infer<typeof reproducibilityManifestSchema>;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Create a new version
 */
export function createVersion(params: {
  parentId?: string;
  createdBy: string;
  changeType: Version['changeType'];
  changeDescription?: string;
  checksum: string;
  number: number;
}): Version {
  return versionSchema.parse({
    number: params.number,
    createdAt: new Date(),
    createdBy: params.createdBy,
    parentId: params.parentId,
    tags: [],
    changeDescription: params.changeDescription,
    changeType: params.changeType,
    checksum: params.checksum,
    status: 'active',
  });
}

/**
 * Create an audit event
 */
export function createAuditEvent(params: {
  actor: AuditEvent['actor'];
  target: AuditEvent['target'];
  action: AuditEvent['action'];
  result: AuditEvent['result'];
  details?: Record<string, unknown>;
  error?: string;
  context?: AuditEvent['context'];
}): AuditEvent {
  return auditEventSchema.parse({
    id: crypto.randomUUID(),
    timestamp: new Date(),
    actor: params.actor,
    target: params.target,
    action: params.action,
    result: params.result,
    details: params.details,
    error: params.error,
    context: params.context,
  });
}

/**
 * Create a dependency relationship
 */
export function createDependency(params: {
  sourceId: string;
  sourceType: Dependency['sourceType'];
  targetId: string;
  targetType: Dependency['targetType'];
  targetVersion?: number;
  relationship?: Dependency['relationship'];
}): Dependency {
  return dependencySchema.parse({
    sourceId: params.sourceId,
    sourceType: params.sourceType,
    targetId: params.targetId,
    targetType: params.targetType,
    targetVersion: params.targetVersion,
    createdAt: new Date(),
    relationship: params.relationship || 'consumes',
  });
}

/**
 * Check if a version is active
 */
export function isVersionActive(version: Version): boolean {
  return version.status === 'active';
}

/**
 * Get the latest active version from history
 */
export function getLatestActiveVersion(history: VersionHistory): Version | null {
  const activeVersions = history.versions.filter(isVersionActive);
  if (activeVersions.length === 0) return null;
  
  return activeVersions.reduce((latest, current) => 
    current.number > latest.number ? current : latest
  );
}

/**
 * Deprecate a version
 */
export function deprecateVersion(version: Version, reason: string): Version {
  return versionSchema.parse({
    ...version,
    status: 'deprecated',
    deprecatedAt: new Date(),
    deprecationReason: reason,
  });
}

/**
 * Compute transitive dependencies (recursive)
 */
export function computeTransitiveDependencies(
  entityId: string,
  allDependencies: Dependency[],
  depth: number = 0,
  visited: Set<string> = new Set()
): LineageMetadata['transitiveDependencies'] {
  if (visited.has(entityId)) {
    return []; // Avoid cycles
  }
  
  visited.add(entityId);
  
  const directDeps = allDependencies.filter(d => d.sourceId === entityId);
  const transitive: LineageMetadata['transitiveDependencies'] = [];
  
  for (const dep of directDeps) {
    transitive.push({
      entityId: dep.targetId,
      entityType: dep.targetType,
      depth,
    });
    
    // Recursively get dependencies of dependencies
    const nested = computeTransitiveDependencies(
      dep.targetId,
      allDependencies,
      depth + 1,
      visited
    );
    transitive.push(...nested);
  }
  
  return transitive;
}

/**
 * Find all entities that depend on a given entity
 */
export function findDependents(
  entityId: string,
  allDependencies: Dependency[]
): LineageMetadata['dependents'] {
  return allDependencies
    .filter(d => d.targetId === entityId)
    .map(d => ({
      entityId: d.sourceId,
      entityType: d.sourceType,
    }));
}

/**
 * Create a reproducibility manifest for a MAP execution
 */
export function createReproducibilityManifest(params: {
  mapId: string;
  mapVersion: number;
  inputs: ReproducibilityManifest['inputs'];
  queryDefinition: string;
  queryParameters?: Record<string, string | number | boolean>;
  outputChecksum: string;
  featureCount: number;
  executedBy: string;
  systemVersion: string;
}): ReproducibilityManifest {
  return reproducibilityManifestSchema.parse({
    mapId: params.mapId,
    mapVersion: params.mapVersion,
    inputs: params.inputs,
    queryDefinition: params.queryDefinition,
    queryParameters: params.queryParameters,
    outputChecksum: params.outputChecksum,
    featureCount: params.featureCount,
    executedAt: new Date(),
    executedBy: params.executedBy,
    systemVersion: params.systemVersion,
    verified: false,
  });
}

/**
 * Verify a MAP is reproducible by comparing checksums
 */
export function verifyReproducibility(
  manifest: ReproducibilityManifest,
  actualOutputChecksum: string
): { reproducible: boolean; manifest: ReproducibilityManifest } {
  const reproducible = manifest.outputChecksum === actualOutputChecksum;
  
  return {
    reproducible,
    manifest: reproducibilityManifestSchema.parse({
      ...manifest,
      verified: true,
      verifiedAt: new Date(),
    }),
  };
}
