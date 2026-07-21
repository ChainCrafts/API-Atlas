import type { HttpMethod } from './index';

export interface RootNodeData {
  title: string;
  version: string;
  baseUrl: string;
  totalEndpoints: number;
  specType: 'openapi3' | 'swagger2';
}

export interface ControllerNodeData {
  name: string;
  description?: string;
  endpointCount: number;
}

export interface EndpointNodeData {
  id: string;
  path: string;
  method: HttpMethod;
  summary: string;
  controller: string;
  deprecated: boolean;
  securityCount: number;
  isSelected?: boolean;
}

export type CustomNodeData = RootNodeData | ControllerNodeData | EndpointNodeData;
