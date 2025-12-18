import {
  buildDependencyGraph,
  createMapDefinition,
  createRawDataset,
  createViewDefinition,
  validateDependencyGraph,
} from '../src/index';
import { describe, expect, it } from 'vitest';

describe('opensig core types', () => {
  describe('RawDataset', () => {
    it('creates a valid raw dataset', () => {
      const dataset = createRawDataset({
        metadata: {
          name: 'Test Roads',
          description: 'Sample road network',
          tags: ['transportation'],
        },
        provenance: {
          createdBy: 'user-123',
          createdAt: new Date(),
          source: 'test-upload',
          importMethod: 'upload',
        },
        geometryType: 'LineString',
        crs: { type: 'EPSG', code: 4326 },
        fields: [
          { name: 'road_name', type: 'string', nullable: false, unique: false },
          { name: 'speed_limit', type: 'number', nullable: true, unique: false },
        ],
        storageRef: {
          table: 'roads_v1',
          schema: 'raw',
        },
        featureCount: 1000,
      });

      expect(dataset.id).toBeDefined();
      expect(dataset.version).toBe(1);
      expect(dataset.status).toBe('active');
    });
  });

  describe('MapDefinition', () => {
    it('creates a valid map definition', () => {
      const datasetId = crypto.randomUUID();

      const map = createMapDefinition({
        metadata: {
          name: 'Highway Map',
          description: 'Filters major highways',
        },
        inputs: [
          {
            alias: 'roads',
            datasetId,
          },
        ],
        query: {
          sql: 'SELECT * FROM roads WHERE speed_limit >= 80',
        },
        output: {
          geometryType: 'LineString',
          fields: [
            { name: 'road_name', type: 'string' },
            { name: 'speed_limit', type: 'number' },
          ],
        },
        materialization: {
          enabled: true,
          refreshPolicy: 'manual',
        },
        createdBy: 'user-123',
      });

      expect(map.id).toBeDefined();
      expect(map.status).toBe('draft');
      expect(map.inputs).toHaveLength(1);
    });

    it('rejects maps with style keywords', () => {
      const datasetId = crypto.randomUUID();

      expect(() => {
        createMapDefinition({
          metadata: { name: 'Invalid Map' },
          inputs: [{ alias: 'roads', datasetId }],
          query: {
            sql: 'SELECT *, color FROM roads', // FORBIDDEN
          },
          output: {
            geometryType: 'LineString',
            fields: [],
          },
          materialization: {
            enabled: true,
            refreshPolicy: 'manual',
          },
          createdBy: 'user-123',
        });
      }).toThrow(/forbidden UI keyword/i);
    });
  });

  describe('ViewDefinition', () => {
    it('creates a valid view definition', () => {
      const mapId = crypto.randomUUID();

      const view = createViewDefinition({
        metadata: {
          name: 'Highway Visualization',
        },
        sources: [
          {
            alias: 'highways',
            mapId,
            type: 'vector',
          },
        ],
        layers: [
          {
            id: 'highway-lines',
            sourceAlias: 'highways',
            type: 'line',
            paint: {
              'line-color': '#FF0000',
              'line-width': 3,
            },
          },
        ],
        createdBy: 'user-123',
      });

      expect(view.id).toBeDefined();
      expect(view.status).toBe('draft');
      expect(view.layers).toHaveLength(1);
    });

    it('rejects views with invalid source references', () => {
      const mapId = crypto.randomUUID();

      expect(() => {
        createViewDefinition({
          metadata: { name: 'Invalid View' },
          sources: [{ alias: 'highways', mapId, type: 'vector' }],
          layers: [
            {
              id: 'layer-1',
              sourceAlias: 'wrong-alias', // INVALID
              type: 'line',
            },
          ],
          createdBy: 'user-123',
        });
      }).toThrow(/unknown source/i);
    });
  });

  describe('Dependency Graph', () => {
    it('builds a valid dependency graph', () => {
      const raw = createRawDataset({
        metadata: { name: 'Raw Data' },
        provenance: {
          createdBy: 'user-123',
          createdAt: new Date(),
          source: 'test',
          importMethod: 'manual',
        },
        geometryType: 'Point',
        crs: { type: 'EPSG', code: 4326 },
        fields: [],
        storageRef: { table: 'test', schema: 'raw' },
        featureCount: 0,
      });

      const map = createMapDefinition({
        metadata: { name: 'Test Map' },
        inputs: [{ alias: 'data', datasetId: raw.id }],
        query: { sql: 'SELECT * FROM data' },
        output: { geometryType: 'Point', fields: [] },
        materialization: { enabled: true, refreshPolicy: 'manual' },
        createdBy: 'user-123',
      });

      const view = createViewDefinition({
        metadata: { name: 'Test View' },
        sources: [{ alias: 'map', mapId: map.id, type: 'vector' }],
        layers: [
          { id: 'points', sourceAlias: 'map', type: 'circle' },
        ],
        createdBy: 'user-123',
      });

      const graph = buildDependencyGraph([raw], [map], [view]);
      const validation = validateDependencyGraph(graph);

      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
      expect(graph).toHaveLength(3);
    });

    it('detects invalid cross-layer dependencies', () => {
      // This test would require manually crafting invalid dependencies
      // since our type system prevents it at compile time
      const nodes = [
        { id: 'raw-1', type: 'raw' as const, dependsOn: [] },
        { id: 'view-1', type: 'view' as const, dependsOn: ['raw-1'] }, // INVALID: VIEW cannot depend on RAW
      ];

      const validation = validateDependencyGraph(nodes);
      expect(validation.valid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });
  });
});
