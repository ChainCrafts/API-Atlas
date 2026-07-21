import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { EndpointNodeData } from '../../types/graph';
import { Badge } from '../common/Badge';
import { AlertTriangle, Shield } from 'lucide-react';
import './ApiEndpointNode.css';

export interface ApiEndpointNodeProps {
  data: EndpointNodeData;
}

export const ApiEndpointNode = memo(({ data }: ApiEndpointNodeProps) => {
  return (
    <div
      className={`api-endpoint-node ${data.isSelected ? 'endpoint-node-selected' : ''}`}
      role="region"
      aria-label={`Endpoint Node: ${data.method} ${data.path}`}
    >
      {/* Input Handle from Controller */}
      <Handle type="target" position={Position.Top} className="custom-handle handle-target" />

      <div className="endpoint-node-head">
        <Badge method={data.method} size="sm">
          {data.method}
        </Badge>
        <code className="endpoint-node-path" title={data.path}>
          {data.path}
        </code>
      </div>

      <div className="endpoint-node-body">
        <p className="endpoint-node-summary" title={data.summary}>
          {data.summary}
        </p>

        <div className="endpoint-node-badges">
          {data.deprecated && (
            <Badge variant="deprecated" size="sm">
              <AlertTriangle size={10} style={{ marginRight: 2 }} />
              Deprecated
            </Badge>
          )}
          {data.securityCount > 0 && (
            <span className="node-security-icon" title="Requires Authentication">
              <Shield size={12} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
});

ApiEndpointNode.displayName = 'ApiEndpointNode';
