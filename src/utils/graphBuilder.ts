import type { Node, Edge } from '@xyflow/react';
import type { ApiSpecification, ApiController, ApiEndpoint } from '../types';
import type { RootNodeData, ControllerNodeData, EndpointNodeData } from '../types/graph';

export interface ApiGraphBuildResult {
  nodes: Node[];
  edges: Edge[];
}

export const METHOD_COLORS: Record<string, string> = {
  GET: '#10b981',
  POST: '#3b82f6',
  PUT: '#f59e0b',
  DELETE: '#ef4444',
  PATCH: '#8b5cf6',
  OPTIONS: '#94a3b8',
  HEAD: '#94a3b8',
};

/**
 * Builds deterministic React Flow nodes and edges with a top-down structured layout.
 */
export function buildApiGraph(spec: ApiSpecification | null): ApiGraphBuildResult {
  if (!spec || spec.endpoints.length === 0) {
    return { nodes: [], edges: [] };
  }

  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const controllers = spec.controllers;
  const controllerCount = Math.max(1, controllers.length);

  const COLUMN_WIDTH = 320;
  const COLUMN_GAP = 60;
  const totalWidth = controllerCount * COLUMN_WIDTH + (controllerCount - 1) * COLUMN_GAP;
  const startX = 0;

  // 1. Root Node (Center Top)
  const rootX = startX + totalWidth / 2 - 130;
  const rootY = 40;

  const rootNodeId = 'node-root';
  nodes.push({
    id: rootNodeId,
    type: 'apiRoot',
    position: { x: rootX, y: rootY },
    data: {
      title: spec.title,
      version: spec.version,
      baseUrl: spec.baseUrl,
      totalEndpoints: spec.endpoints.length,
      specType: spec.specType,
    } as RootNodeData,
  });

  // 2. Controller Nodes & Endpoint Nodes Level
  controllers.forEach((ctrl: ApiController, colIndex: number) => {
    const colX = startX + colIndex * (COLUMN_WIDTH + COLUMN_GAP);
    const controllerY = 220;
    const controllerNodeId = `node-controller-${ctrl.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

    // Add Controller Node
    nodes.push({
      id: controllerNodeId,
      type: 'apiController',
      position: { x: colX, y: controllerY },
      data: {
        name: ctrl.name,
        description: ctrl.description,
        endpointCount: ctrl.endpointCount,
      } as ControllerNodeData,
    });

    // Root to Controller Edge
    edges.push({
      id: `edge-root-${controllerNodeId}`,
      source: rootNodeId,
      target: controllerNodeId,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#06b6d4', strokeWidth: 2, opacity: 0.6 },
    });

    // Add Endpoint Nodes under this Controller
    ctrl.endpoints.forEach((ep: ApiEndpoint, rowIndex: number) => {
      const endpointY = controllerY + 140 + rowIndex * 95;
      const endpointNodeId = `node-endpoint-${ep.id}`;

      nodes.push({
        id: endpointNodeId,
        type: 'apiEndpoint',
        position: { x: colX, y: endpointY },
        data: {
          id: ep.id,
          path: ep.path,
          method: ep.method,
          summary: ep.summary,
          controller: ep.controller,
          deprecated: ep.deprecated,
          securityCount: ep.security.length,
        } as EndpointNodeData,
      });

      // Controller to Endpoint Edge
      const edgeColor = METHOD_COLORS[ep.method] || '#94a3b8';
      edges.push({
        id: `edge-${controllerNodeId}-${endpointNodeId}`,
        source: controllerNodeId,
        target: endpointNodeId,
        type: 'smoothstep',
        animated: false,
        style: { stroke: edgeColor, strokeWidth: 1.5, opacity: 0.5 },
      });
    });
  });

  return { nodes, edges };
}
