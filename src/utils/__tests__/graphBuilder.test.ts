import { describe, it, expect } from 'vitest';
import { buildApiGraph, METHOD_COLORS } from '../graphBuilder';
import { parseOpenApiSpec } from '../openApiParser';
import { DEMO_ECOMMERCE_SPEC } from '../../data/demoSpec';

describe('graphBuilder', () => {
  it('should return empty nodes and edges when spec is null or has no endpoints', () => {
    const result = buildApiGraph(null);
    expect(result.nodes).toEqual([]);
    expect(result.edges).toEqual([]);
  });

  it('should create a valid graph with root, controller, and endpoint nodes for demo spec', () => {
    const parseResult = parseOpenApiSpec(DEMO_ECOMMERCE_SPEC);
    expect(parseResult.success).toBe(true);
    const spec = parseResult.spec!;

    const { nodes, edges } = buildApiGraph(spec);

    const rootNode = nodes.find((n) => n.type === 'apiRoot');
    expect(rootNode).toBeDefined();
    expect(rootNode?.id).toBe('node-root');
    expect(rootNode?.data).toMatchObject({
      title: 'Nova Commerce API',
      version: '2.4.0',
      totalEndpoints: spec.endpoints.length,
    });

    const controllerNodes = nodes.filter((n) => n.type === 'apiController');
    expect(controllerNodes.length).toBe(spec.controllers.length);

    const endpointNodes = nodes.filter((n) => n.type === 'apiEndpoint');
    expect(endpointNodes.length).toBe(spec.endpoints.length);

    expect(nodes.length).toBe(1 + controllerNodes.length + endpointNodes.length);
    expect(edges.length).toBe(controllerNodes.length + endpointNodes.length);
  });

  it('should group untagged endpoints under an "Other" controller node', () => {
    const untaggedDoc = {
      openapi: '3.0.0',
      info: { title: 'Untagged Graph Test', version: '1.0' },
      paths: {
        '/ping': {
          get: { summary: 'Ping endpoint', responses: { '200': { description: 'OK' } } },
        },
      },
    };

    const parseResult = parseOpenApiSpec(untaggedDoc);
    const { nodes, edges } = buildApiGraph(parseResult.spec!);

    const controllerNode = nodes.find((n) => n.type === 'apiController');
    expect(controllerNode).toBeDefined();
    if (controllerNode) {
      expect((controllerNode.data as { name: string }).name).toBe('Other');
    }

    const endpointNode = nodes.find((n) => n.type === 'apiEndpoint');
    expect(endpointNode).toBeDefined();
    expect(endpointNode?.id).toBe('node-endpoint-get-ping');

    const edge = edges.find((e) => e.target === endpointNode?.id);
    expect(edge).toBeDefined();
    expect(edge?.source).toBe(controllerNode?.id);
  });

  it('should generate stable deterministic IDs for nodes and edges', () => {
    const parseResult = parseOpenApiSpec(DEMO_ECOMMERCE_SPEC);
    const spec = parseResult.spec!;

    const result1 = buildApiGraph(spec);
    const result2 = buildApiGraph(spec);

    expect(result1.nodes.map((n) => n.id)).toEqual(result2.nodes.map((n) => n.id));
    expect(result1.edges.map((e) => e.id)).toEqual(result2.edges.map((e) => e.id));
  });

  it('should define distinct conventional HTTP method colors in METHOD_COLORS', () => {
    expect(METHOD_COLORS.GET).toBe('#10b981');
    expect(METHOD_COLORS.POST).toBe('#3b82f6');
    expect(METHOD_COLORS.PUT).toBe('#f59e0b');
    expect(METHOD_COLORS.DELETE).toBe('#ef4444');
    expect(METHOD_COLORS.PATCH).toBe('#8b5cf6');
  });
});
