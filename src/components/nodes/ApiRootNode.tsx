import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { RootNodeData } from '../../types/graph';
import { Compass, Layers, Globe } from 'lucide-react';
import { Badge } from '../common/Badge';
import './ApiRootNode.css';

export interface ApiRootNodeProps {
  data: RootNodeData;
}

export const ApiRootNode = memo(({ data }: ApiRootNodeProps) => {
  return (
    <div className="api-root-node animate-pulse-glow" role="region" aria-label={`API Root Node: ${data.title}`}>
      <div className="root-node-header">
        <div className="root-icon-wrapper">
          <Compass size={20} />
        </div>
        <div className="root-title-group">
          <h2 className="root-node-title">{data.title}</h2>
          <Badge variant="accent" size="sm">
            v{data.version}
          </Badge>
        </div>
      </div>

      <div className="root-node-body">
        <div className="root-meta-item">
          <Globe size={13} className="root-meta-icon" />
          <code className="root-base-url">{data.baseUrl}</code>
        </div>
        <div className="root-meta-item">
          <Layers size={13} className="root-meta-icon" />
          <span className="root-meta-text">{data.totalEndpoints} Total Routes</span>
        </div>
      </div>

      {/* Output Handle for Controllers */}
      <Handle type="source" position={Position.Bottom} className="custom-handle handle-source" />
    </div>
  );
});

ApiRootNode.displayName = 'ApiRootNode';
