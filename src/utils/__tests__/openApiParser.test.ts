import { describe, it, expect } from 'vitest';
import { parseOpenApiSpec } from '../openApiParser';
import { DEMO_ECOMMERCE_SPEC } from '../../data/demoSpec';

describe('openApiParser', () => {
  it('should parse a valid OpenAPI 3.0 specification successfully', () => {
    const result = parseOpenApiSpec(DEMO_ECOMMERCE_SPEC);

    expect(result.success).toBe(true);
    expect(result.spec).toBeDefined();
    if (!result.spec) return;

    expect(result.spec.title).toBe('Nova Commerce API');
    expect(result.spec.version).toBe('2.4.0');
    expect(result.spec.specType).toBe('openapi3');
    expect(result.spec.baseUrl).toBe('https://api.novacommerce.io/v2');
    expect(result.spec.endpoints.length).toBeGreaterThanOrEqual(12);

    // Verify statistics
    expect(result.spec.stats.totalEndpoints).toBe(result.spec.endpoints.length);
    expect(result.spec.stats.getCount).toBeGreaterThan(0);
    expect(result.spec.stats.postCount).toBeGreaterThan(0);
    expect(result.spec.stats.deprecatedCount).toBe(1); // /products/{productId} DELETE
  });

  it('should parse a valid Swagger 2.0 specification successfully', () => {
    const swaggerDoc = {
      swagger: '2.0',
      info: { title: 'Legacy Petstore', version: '1.0.0' },
      host: 'petstore.swagger.io',
      basePath: '/v2',
      schemes: ['https'],
      paths: {
        '/pets': {
          get: {
            summary: 'List pets',
            produces: ['application/json'],
            responses: {
              '200': { description: 'Success' },
            },
          },
          post: {
            summary: 'Add pet',
            consumes: ['application/json'],
            parameters: [
              { name: 'body', in: 'body', required: true, description: 'Pet object' },
            ],
            responses: {
              '201': { description: 'Created' },
            },
          },
        },
      },
    };

    const result = parseOpenApiSpec(swaggerDoc);

    expect(result.success).toBe(true);
    expect(result.spec).toBeDefined();
    if (!result.spec) return;

    expect(result.spec.specType).toBe('swagger2');
    expect(result.spec.baseUrl).toBe('https://petstore.swagger.io/v2');
    expect(result.spec.endpoints.length).toBe(2);

    // Verify Swagger 2 body parameter converted to requestBody
    const postEp = result.spec.endpoints.find((e) => e.method === 'POST');
    expect(postEp?.requestBody).toBeDefined();
    expect(postEp?.requestBody?.required).toBe(true);
  });

  it('should return helpful error for invalid JSON string', () => {
    const invalidJson = '{ openapi: "3.0.0", invalid json content without quotes ';
    const result = parseOpenApiSpec(invalidJson);

    expect(result.success).toBe(false);
    expect(result.error).toContain('Invalid JSON syntax');
  });

  it('should return error for empty input', () => {
    const result = parseOpenApiSpec('  ');
    expect(result.success).toBe(false);
    expect(result.error).toContain('Empty input provided');
  });

  it('should return error for missing openapi/swagger version key', () => {
    const invalidDoc = {
      info: { title: 'No Version API', version: '1.0' },
      paths: { '/test': { get: { summary: 'test' } } },
    };
    const result = parseOpenApiSpec(invalidDoc);

    expect(result.success).toBe(false);
    expect(result.error).toContain('Unsupported document format');
  });

  it('should return error for missing or empty paths object', () => {
    const docNoPaths = {
      openapi: '3.0.0',
      info: { title: 'No Paths API', version: '1.0.0' },
      paths: {},
    };
    const result = parseOpenApiSpec(docNoPaths);

    expect(result.success).toBe(false);
    expect(result.error).toContain('paths');
  });

  it('should normalize untagged endpoints into "Other" controller tag', () => {
    const untaggedDoc = {
      openapi: '3.0.0',
      info: { title: 'Untagged API', version: '1.0' },
      paths: {
        '/status': {
          get: {
            summary: 'Get health status',
            responses: { '200': { description: 'OK' } },
          },
        },
      },
    };

    const result = parseOpenApiSpec(untaggedDoc);

    expect(result.success).toBe(true);
    expect(result.spec?.controllers.length).toBe(1);
    expect(result.spec?.controllers[0].name).toBe('Other');
    expect(result.spec?.endpoints[0].controller).toBe('Other');
  });

  it('should handle missing optional fields defensively without crashing', () => {
    const minimalDoc = {
      openapi: '3.0.1',
      info: {},
      paths: {
        '/minimal': {
          get: {},
        },
      },
    };

    const result = parseOpenApiSpec(minimalDoc);

    expect(result.success).toBe(true);
    expect(result.spec?.title).toBe('Untitled API');
    expect(result.spec?.version).toBe('1.0.0');
    expect(result.spec?.endpoints[0].summary).toBe('GET /minimal');
    expect(result.spec?.endpoints[0].parameters).toEqual([]);
    expect(result.spec?.endpoints[0].responses).toEqual([]);
  });
});
