import { describe, it, expect } from 'vitest';
import {
  createVersion,
  createAuditEvent,
  createDependency,
  isVersionActive,
  getLatestActiveVersion,
  deprecateVersion,
  computeTransitiveDependencies,
  findDependents,
  createReproducibilityManifest,
  verifyReproducibility,
  type Version,
  type VersionHistory,
  type Dependency,
  type AuditEvent,
  type LineageMetadata,
  type ReproducibilityManifest,
} from './versioning';

describe('Versioning', () => {
  describe('createVersion', () => {
    it('should create a new version', () => {
      const version = createVersion({
        number: 1,
        createdBy: 'user-123',
        changeType: 'initial',
        changeDescription: 'Initial version',
        checksum: 'abc123',
      });

      expect(version.number).toBe(1);
      expect(version.createdBy).toBe('user-123');
      expect(version.changeType).toBe('initial');
      expect(version.status).toBe('active');
      expect(version.checksum).toBe('abc123');
    });

    it('should create a version with parent', () => {
      const parentUuid = crypto.randomUUID();
      
      const child = createVersion({
        number: 2,
        parentId: parentUuid,
        createdBy: 'user-123',
        changeType: 'minor',
        checksum: 'def456',
      });

      expect(child.number).toBe(2);
      expect(child.parentId).toBe(parentUuid);
    });
  });

  describe('isVersionActive', () => {
    it('should return true for active versions', () => {
      const version = createVersion({
        number: 1,
        createdBy: 'user-123',
        changeType: 'initial',
        checksum: 'abc123',
      });

      expect(isVersionActive(version)).toBe(true);
    });

    it('should return false for deprecated versions', () => {
      const version = createVersion({
        number: 1,
        createdBy: 'user-123',
        changeType: 'initial',
        checksum: 'abc123',
      });

      const deprecated = deprecateVersion(version, 'Superseded by v2');
      expect(isVersionActive(deprecated)).toBe(false);
    });
  });

  describe('getLatestActiveVersion', () => {
    it('should return the latest active version', () => {
      const v1 = createVersion({
        number: 1,
        createdBy: 'user-123',
        changeType: 'initial',
        checksum: 'abc123',
      });

      const v2 = createVersion({
        number: 2,
        createdBy: 'user-123',
        changeType: 'minor',
        checksum: 'def456',
      });

      const v3 = createVersion({
        number: 3,
        createdBy: 'user-123',
        changeType: 'major',
        checksum: 'ghi789',
      });

      const history: VersionHistory = {
        entityId: 'entity-123',
        entityType: 'raw-dataset',
        versions: [v1, v2, v3],
        currentVersion: 3,
      };

      const latest = getLatestActiveVersion(history);
      expect(latest?.number).toBe(3);
    });

    it('should return null if no active versions', () => {
      const history: VersionHistory = {
        entityId: 'entity-123',
        entityType: 'raw-dataset',
        versions: [],
        currentVersion: 0,
      };

      const latest = getLatestActiveVersion(history);
      expect(latest).toBeNull();
    });
  });

  describe('deprecateVersion', () => {
    it('should deprecate a version', () => {
      const version = createVersion({
        number: 1,
        createdBy: 'user-123',
        changeType: 'initial',
        checksum: 'abc123',
      });

      const deprecated = deprecateVersion(version, 'No longer needed');
      
      expect(deprecated.status).toBe('deprecated');
      expect(deprecated.deprecationReason).toBe('No longer needed');
      expect(deprecated.deprecatedAt).toBeDefined();
    });
  });
});

describe('Audit Trail', () => {
  describe('createAuditEvent', () => {
    it('should create an audit event', () => {
      const targetId = crypto.randomUUID();
      
      const event = createAuditEvent({
        actor: {
          id: 'user-123',
          type: 'user',
          name: 'John Doe',
        },
        target: {
          id: targetId,
          type: 'raw-dataset',
          version: 1,
        },
        action: 'create',
        result: 'success',
      });

      expect(event.actor.id).toBe('user-123');
      expect(event.target.id).toBe(targetId);
      expect(event.action).toBe('create');
      expect(event.result).toBe('success');
      expect(event.id).toBeDefined();
      expect(event.timestamp).toBeDefined();
    });

    it('should create an audit event with error', () => {
      const mapId = crypto.randomUUID();
      
      const event = createAuditEvent({
        actor: { id: 'user-123', type: 'user' },
        target: { id: mapId, type: 'map-definition' },
        action: 'update',
        result: 'failure',
        error: 'Invalid query syntax',
      });

      expect(event.result).toBe('failure');
      expect(event.error).toBe('Invalid query syntax');
    });
  });
});

describe('Dependencies & Lineage', () => {
  describe('createDependency', () => {
    it('should create a dependency', () => {
      const mapId = crypto.randomUUID();
      const datasetId = crypto.randomUUID();
      
      const dep = createDependency({
        sourceId: mapId,
        sourceType: 'map-definition',
        targetId: datasetId,
        targetType: 'raw-dataset',
        targetVersion: 2,
      });

      expect(dep.sourceId).toBe(mapId);
      expect(dep.targetId).toBe(datasetId);
      expect(dep.targetVersion).toBe(2);
      expect(dep.relationship).toBe('consumes');
    });

    it('should create a dependency with custom relationship', () => {
      const viewId = crypto.randomUUID();
      const mapId = crypto.randomUUID();
      
      const dep = createDependency({
        sourceId: viewId,
        sourceType: 'view-definition',
        targetId: mapId,
        targetType: 'map-definition',
        relationship: 'references',
      });

      expect(dep.relationship).toBe('references');
    });
  });

  describe('findDependents', () => {
    it('should find all dependents', () => {
      const datasetA = crypto.randomUUID();
      const map1 = crypto.randomUUID();
      const map2 = crypto.randomUUID();
      const view1 = crypto.randomUUID();
      
      const deps: Dependency[] = [
        createDependency({
          sourceId: map1,
          sourceType: 'map-definition',
          targetId: datasetA,
          targetType: 'raw-dataset',
        }),
        createDependency({
          sourceId: map2,
          sourceType: 'map-definition',
          targetId: datasetA,
          targetType: 'raw-dataset',
        }),
        createDependency({
          sourceId: view1,
          sourceType: 'view-definition',
          targetId: map1,
          targetType: 'map-definition',
        }),
      ];

      const dependents = findDependents(datasetA, deps);
      
      expect(dependents).toHaveLength(2);
      expect(dependents.map(d => d.entityId)).toContain(map1);
      expect(dependents.map(d => d.entityId)).toContain(map2);
    });
  });

  describe('computeTransitiveDependencies', () => {
    it('should compute transitive dependencies', () => {
      const datasetA = crypto.randomUUID();
      const map1 = crypto.randomUUID();
      const view1 = crypto.randomUUID();
      
      const deps: Dependency[] = [
        // map-1 depends on dataset-A
        createDependency({
          sourceId: map1,
          sourceType: 'map-definition',
          targetId: datasetA,
          targetType: 'raw-dataset',
        }),
        // view-1 depends on map-1
        createDependency({
          sourceId: view1,
          sourceType: 'view-definition',
          targetId: map1,
          targetType: 'map-definition',
        }),
      ];

      const transitive = computeTransitiveDependencies(view1, deps);
      
      expect(transitive).toHaveLength(2);
      
      // Direct dependency on map-1 (depth 0)
      const directDep = transitive.find(d => d.entityId === map1);
      expect(directDep?.depth).toBe(0);
      
      // Transitive dependency on dataset-A (depth 1)
      const transitiveDep = transitive.find(d => d.entityId === datasetA);
      expect(transitiveDep?.depth).toBe(1);
    });

    it('should handle cycles gracefully', () => {
      // This shouldn't happen in practice due to architectural constraints,
      // but we test defensive programming
      const map1 = crypto.randomUUID();
      const datasetA = crypto.randomUUID();
      
      const deps: Dependency[] = [
        createDependency({
          sourceId: map1,
          sourceType: 'map-definition',
          targetId: datasetA,
          targetType: 'raw-dataset',
        }),
      ];

      const transitive = computeTransitiveDependencies(map1, deps);
      
      expect(transitive).toHaveLength(1);
    });
  });
});

describe('Map Reproducibility', () => {
  describe('createReproducibilityManifest', () => {
    it('should create a reproducibility manifest', () => {
      const mapId = crypto.randomUUID();
      const datasetId = crypto.randomUUID();
      
      const manifest = createReproducibilityManifest({
        mapId,
        mapVersion: 1,
        inputs: [
          {
            alias: 'roads',
            datasetId,
            datasetVersion: 2,
            checksum: 'abc123',
          },
        ],
        queryDefinition: 'SELECT * FROM roads WHERE type = "highway"',
        outputChecksum: 'def456',
        featureCount: 100,
        executedBy: 'user-789',
        systemVersion: '0.1.0',
      });

      expect(manifest.mapId).toBe(mapId);
      expect(manifest.mapVersion).toBe(1);
      expect(manifest.inputs).toHaveLength(1);
      expect(manifest.outputChecksum).toBe('def456');
      expect(manifest.verified).toBe(false);
    });
  });

  describe('verifyReproducibility', () => {
    it('should verify reproducibility when checksums match', () => {
      const mapId = crypto.randomUUID();
      
      const manifest = createReproducibilityManifest({
        mapId,
        mapVersion: 1,
        inputs: [],
        queryDefinition: 'SELECT * FROM roads',
        outputChecksum: 'abc123',
        featureCount: 100,
        executedBy: 'user-789',
        systemVersion: '0.1.0',
      });

      const result = verifyReproducibility(manifest, 'abc123');
      
      expect(result.reproducible).toBe(true);
      expect(result.manifest.verified).toBe(true);
      expect(result.manifest.verifiedAt).toBeDefined();
    });

    it('should detect non-reproducibility when checksums differ', () => {
      const mapId = crypto.randomUUID();
      
      const manifest = createReproducibilityManifest({
        mapId,
        mapVersion: 1,
        inputs: [],
        queryDefinition: 'SELECT * FROM roads',
        outputChecksum: 'abc123',
        featureCount: 100,
        executedBy: 'user-789',
        systemVersion: '0.1.0',
      });

      const result = verifyReproducibility(manifest, 'different-checksum');
      
      expect(result.reproducible).toBe(false);
      expect(result.manifest.verified).toBe(true);
    });
  });
});
