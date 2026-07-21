export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS' | 'HEAD';

export interface ApiParameter {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  required: boolean;
  description?: string;
  schemaType?: string;
  example?: unknown;
}

export interface ApiRequestBody {
  required: boolean;
  description?: string;
  contentTypes: string[];
  schemaType?: string;
}

export interface ApiResponse {
  statusCode: string;
  description: string;
  contentTypes?: string[];
  schemaType?: string;
}

export interface SecurityRequirement {
  name: string;
  scopes: string[];
}

export interface ApiEndpoint {
  id: string;
  path: string;
  method: HttpMethod;
  summary: string;
  description?: string;
  controller: string;
  tags: string[];
  operationId?: string;
  deprecated: boolean;
  parameters: ApiParameter[];
  requestBody?: ApiRequestBody;
  responses: ApiResponse[];
  security: SecurityRequirement[];
}

export interface ApiController {
  name: string;
  description?: string;
  endpoints: ApiEndpoint[];
  endpointCount: number;
}

export interface ApiSpecStats {
  totalEndpoints: number;
  controllersCount: number;
  getCount: number;
  postCount: number;
  otherCount: number;
  deprecatedCount: number;
  isFiltered?: boolean;
  unfilteredTotal?: number;
}

export interface ServerInfo {
  url: string;
  description?: string;
}

export interface ApiSpecification {
  title: string;
  version: string;
  description?: string;
  specType: 'openapi3' | 'swagger2';
  baseUrl: string;
  servers: ServerInfo[];
  controllers: ApiController[];
  endpoints: ApiEndpoint[];
  stats: ApiSpecStats;
  rawJson: string;
}

export interface ParseResult {
  success: boolean;
  spec?: ApiSpecification;
  error?: string;
  warnings?: string[];
}

export interface FilterState {
  searchQuery: string;
  selectedMethod: HttpMethod | 'ALL';
  selectedController: string | 'ALL';
  showDeprecatedOnly: boolean;
}

export interface SelectedEndpointState {
  endpoint: ApiEndpoint | null;
  isOpen: boolean;
}
