import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { ControllerNodeData } from '../../types/graph';
import { Folders } from 'lucide-react';
import './ApiControllerNode.css';

export interface ApiControllerNodeProps {
  data: ControllerNodeData;
}

export const ApiControllerNode = memo(({ data }: ApiControllerNodeProps) => {
  return (
    <div className="api-controller-node" role="region" aria-label={`Controller Node: ${data.name}`}>
      {/* Input Handle from Root */}
      <Handle type="target" position={Position.Top} className="custom-handle handle-target" />

      <div className="controller-node-header">
        <div className="controller-icon-wrapper">
          <Folders size={16} />
        </div>
        <div className="controller-title-group">
          <h3 className="controller-node-title">{data.name}</h3>
          {data.description && <p className="controller-node-desc">{data.description}</p>}
        </div>
        <span className="controller-count-badge">{data.endpointCount}</span>
      </div>

      {/* Output Handle to Endpoints */}
      <Handle type="source" position={Position.Bottom} className="custom-handle handle-source" />
    </div>
  );
});

ApiControllerNode.displayName = 'ApiControllerNode';
