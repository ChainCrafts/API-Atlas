import type {
  ApiSpecification,
  ApiController,
  ApiEndpoint,
  ApiParameter,
  ApiRequestBody,
  ApiResponse,
  SecurityRequirement,
  ParseResult,
  HttpMethod,
  ApiSpecStats,
  ServerInfo,
} from '../types';

const VALID_HTTP_METHODS = new Set<string>(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD']);

/**
 * Main parser utility to parse, validate, and normalize OpenAPI 3.x and Swagger 2.0 JSON documents.
 */
export function parseOpenApiSpec(jsonInput: string | object): ParseResult {
  let doc: Record<string, unknown>;

  // Step 1: Parse JSON if input is string
  if (typeof jsonInput === 'string') {
    const trimmed = jsonInput.trim();
    if (!trimmed) {
      return {
        success: false,
        error: 'Empty input provided. Please upload or paste a valid JSON OpenAPI/Swagger document.',
      };
    }

    try {
      doc = JSON.parse(trimmed);
    } catch (e: unknown) {
      const err = e as Error;
      return {
        success: false,
        error: `Invalid JSON syntax: ${err.message}. Please check for syntax errors or missing brackets.`,
      };
    }
  } else if (typeof jsonInput === 'object' && jsonInput !== null) {
    doc = jsonInput as Record<string, unknown>;
  } else {
    return {
      success: false,
      error: 'Invalid input format. Expected a JSON string or object.',
    };
  }

  // Step 2: Determine specification type and version
  const openapiVer = typeof doc.openapi === 'string' ? doc.openapi : null;
  const swaggerVer = typeof doc.swagger === 'string' ? doc.swagger : null;

  let specType: 'openapi3' | 'swagger2';

  if (openapiVer && openapiVer.startsWith('3.')) {
    specType = 'openapi3';
  } else if (swaggerVer && swaggerVer.startsWith('2.')) {
    specType = 'swagger2';
  } else {
    return {
      success: false,
      error:
        'Unsupported document format. Document must specify "openapi": "3.x.x" or "swagger": "2.0".',
    };
  }

  // Step 3: Validate Info title & Paths object
  const info = (doc.info as Record<string, unknown>) ?? {};
  const title = typeof info.title === 'string' && info.title.trim() ? info.title.trim() : 'Untitled API';
  const version = typeof info.version === 'string' && info.version.trim() ? info.version.trim() : '1.0.0';
  const description = typeof info.description === 'string' ? info.description.trim() : undefined;

  const pathsObj = doc.paths as Record<string, Record<string, unknown>> | undefined;
  if (!pathsObj || typeof pathsObj !== 'object' || Object.keys(pathsObj).length === 0) {
    return {
      success: false,
      error: 'Invalid specification: The "paths" property is missing or contains no route definitions.',
    };
  }

  // Step 4: Extract Server / Base URL
  const servers: ServerInfo[] = [];
  let baseUrl = '/';

  if (specType === 'openapi3') {
    const rawServers = Array.isArray(doc.servers) ? doc.servers : [];
    rawServers.forEach((srv: Record<string, unknown>) => {
      if (typeof srv?.url === 'string') {
        servers.push({
          url: srv.url,
          description: typeof srv.description === 'string' ? srv.description : undefined,
        });
      }
    });
    if (servers.length > 0) {
      baseUrl = servers[0].url;
    }
  } else {
    // Swagger 2.0
    const host = typeof doc.host === 'string' ? doc.host : '';
    const basePath = typeof doc.basePath === 'string' ? doc.basePath : '';
    const schemes = Array.isArray(doc.schemes) ? doc.schemes : ['http'];
    const scheme = schemes[0] || 'http';
    baseUrl = host ? `${scheme}://${host}${basePath}` : basePath || '/';
    servers.push({ url: baseUrl, description: 'Swagger 2.0 Host' });
  }

  // Step 5: Extract Global Controller Tags definitions
  const controllerMap = new Map<string, { name: string; description?: string; endpoints: ApiEndpoint[] }>();

  const rawTags = Array.isArray(doc.tags) ? doc.tags : [];
  rawTags.forEach((t: Record<string, unknown>) => {
    if (typeof t?.name === 'string' && t.name.trim()) {
      const tagName = t.name.trim();
      controllerMap.set(tagName, {
        name: tagName,
        description: typeof t.description === 'string' ? t.description : undefined,
        endpoints: [],
      });
    }
  });

  const endpoints: ApiEndpoint[] = [];
  const warnings: string[] = [];

  // Step 6: Iterate Paths and Operations
  for (const [pathKey, pathItem] of Object.entries(pathsObj)) {
    if (!pathItem || typeof pathItem !== 'object') continue;

    const pathLevelParams = Array.isArray(pathItem.parameters) ? pathItem.parameters : [];

    for (const [methodKey, operationObj] of Object.entries(pathItem)) {
      const upperMethod = methodKey.toUpperCase();
      if (!VALID_HTTP_METHODS.has(upperMethod)) continue;

      const method = upperMethod as HttpMethod;
      const op = (operationObj as Record<string, unknown>) ?? {};

      const opTags = Array.isArray(op.tags)
        ? op.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        : [];

      const primaryTag = opTags.length > 0 ? opTags[0] : 'Other';

      if (!controllerMap.has(primaryTag)) {
        controllerMap.set(primaryTag, {
          name: primaryTag,
          description: primaryTag === 'Other' ? 'Endpoints without explicit controller tags' : undefined,
          endpoints: [],
        });
      }

      const sanitizedPath = pathKey.replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
      const endpointId = `${method.toLowerCase()}-${sanitizedPath || 'root'}`;

      const opParams = Array.isArray(op.parameters) ? op.parameters : [];
      const allRawParams = [...pathLevelParams, ...opParams];
      const parameters: ApiParameter[] = [];

      allRawParams.forEach((paramObj: Record<string, unknown>) => {
        if (!paramObj || typeof paramObj !== 'object') return;
        const name = typeof paramObj.name === 'string' ? paramObj.name : 'unnamed';
        const paramIn = (['path', 'query', 'header', 'cookie'].includes(paramObj.in as string)
          ? paramObj.in
          : 'query') as ApiParameter['in'];

        let schemaType = 'string';
        if (paramObj.schema && typeof paramObj.schema === 'object') {
          const s = paramObj.schema as Record<string, unknown>;
          schemaType = typeof s.type === 'string' ? s.type : 'object';
        } else if (typeof paramObj.type === 'string') {
          schemaType = paramObj.type;
        }

        parameters.push({
          name,
          in: paramIn,
          required: Boolean(paramObj.required),
          description: typeof paramObj.description === 'string' ? paramObj.description : undefined,
          schemaType,
          example: paramObj.example,
        });
      });

      let requestBody: ApiRequestBody | undefined = undefined;

      if (specType === 'openapi3' && op.requestBody && typeof op.requestBody === 'object') {
        const rb = op.requestBody as Record<string, unknown>;
        const content = (rb.content as Record<string, unknown>) ?? {};
        const contentTypes = Object.keys(content);

        let bodySchemaType = 'object';
        if (contentTypes.length > 0) {
          const firstContent = content[contentTypes[0]] as Record<string, unknown>;
          if (firstContent?.schema && typeof firstContent.schema === 'object') {
            const s = firstContent.schema as Record<string, unknown>;
            bodySchemaType = typeof s.type === 'string' ? s.type : 'object';
          }
        }

        requestBody = {
          required: Boolean(rb.required),
          description: typeof rb.description === 'string' ? rb.description : undefined,
          contentTypes: contentTypes.length > 0 ? contentTypes : ['application/json'],
          schemaType: bodySchemaType,
        };
      } else if (specType === 'swagger2') {
        const bodyParam = allRawParams.find((p: Record<string, unknown>) => p?.in === 'body');
        if (bodyParam) {
          requestBody = {
            required: Boolean(bodyParam.required),
            description: typeof bodyParam.description === 'string' ? bodyParam.description : undefined,
            contentTypes: Array.isArray(op.consumes) ? (op.consumes as string[]) : ['application/json'],
            schemaType: 'object',
          };
        }
      }

      const responses: ApiResponse[] = [];
      const responsesObj = (op.responses as Record<string, Record<string, unknown>>) ?? {};

      for (const [code, respObj] of Object.entries(responsesObj)) {
        if (!respObj || typeof respObj !== 'object') continue;
        const respDesc = typeof respObj.description === 'string' ? respObj.description : 'No description provided';
        let respContentTypes: string[] = [];
        let respSchemaType = 'object';

        if (specType === 'openapi3' && respObj.content && typeof respObj.content === 'object') {
          respContentTypes = Object.keys(respObj.content);
          if (respContentTypes.length > 0) {
            const firstContent = respObj.content[respContentTypes[0]] as Record<string, unknown>;
            if (firstContent?.schema && typeof firstContent.schema === 'object') {
              const s = firstContent.schema as Record<string, unknown>;
              respSchemaType = typeof s.type === 'string' ? s.type : 'object';
            }
          }
        } else if (specType === 'swagger2') {
          respContentTypes = Array.isArray(op.produces) ? (op.produces as string[]) : ['application/json'];
        }

        responses.push({
          statusCode: code,
          description: respDesc,
          contentTypes: respContentTypes.length > 0 ? respContentTypes : undefined,
          schemaType: respSchemaType,
        });
      }

      const security: SecurityRequirement[] = [];
      const rawSecurity = Array.isArray(op.security) ? op.security : Array.isArray(doc.security) ? doc.security : [];

      rawSecurity.forEach((secItem: Record<string, unknown>) => {
        if (!secItem || typeof secItem !== 'object') return;
        for (const [secName, scopes] of Object.entries(secItem)) {
          security.push({
            name: secName,
            scopes: Array.isArray(scopes) ? (scopes as string[]) : [],
          });
        }
      });

      const endpoint: ApiEndpoint = {
        id: endpointId,
        path: pathKey,
        method,
        summary:
          typeof op.summary === 'string' && op.summary.trim()
            ? op.summary.trim()
            : `${method} ${pathKey}`,
        description: typeof op.description === 'string' ? op.description.trim() : undefined,
        controller: primaryTag,
        tags: opTags.length > 0 ? opTags : ['Other'],
        operationId: typeof op.operationId === 'string' ? op.operationId : undefined,
        deprecated: Boolean(op.deprecated),
        parameters,
        requestBody,
        responses,
        security,
      };

      endpoints.push(endpoint);
      controllerMap.get(primaryTag)!.endpoints.push(endpoint);
    }
  }

  if (endpoints.length === 0) {
    return {
      success: false,
      error: 'Invalid specification: No valid HTTP methods found under paths.',
    };
  }

  const controllers: ApiController[] = [];
  let getCount = 0;
  let postCount = 0;
  let otherCount = 0;
  let deprecatedCount = 0;

  endpoints.forEach((ep) => {
    if (ep.method === 'GET') getCount++;
    else if (ep.method === 'POST') postCount++;
    else otherCount++;

    if (ep.deprecated) deprecatedCount++;
  });

  const sortedTagEntries = Array.from(controllerMap.values()).filter((c) => c.endpoints.length > 0);
  sortedTagEntries.sort((a, b) => {
    if (a.name === 'Other') return 1;
    if (b.name === 'Other') return -1;
    return a.name.localeCompare(b.name);
  });

  sortedTagEntries.forEach((c) => {
    controllers.push({
      name: c.name,
      description: c.description,
      endpoints: c.endpoints,
      endpointCount: c.endpoints.length,
    });
  });

  const stats: ApiSpecStats = {
    totalEndpoints: endpoints.length,
    controllersCount: controllers.length,
    getCount,
    postCount,
    otherCount,
    deprecatedCount,
  };

  const rawJsonString = typeof jsonInput === 'string' ? jsonInput : JSON.stringify(jsonInput, null, 2);

  const spec: ApiSpecification = {
    title,
    version,
    description,
    specType,
    baseUrl,
    servers,
    controllers,
    endpoints,
    stats,
    rawJson: rawJsonString,
  };

  return {
    success: true,
    spec,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}
