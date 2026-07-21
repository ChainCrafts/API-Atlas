import React, { memo } from 'react';
import { Badge } from '../common/Badge';
import './MethodLegend.css';

export const MethodLegend = memo(() => {
  return (
    <div className="method-legend-panel" role="region" aria-label="HTTP Method Legend">
      <span className="legend-title">Method Legend</span>
      <div className="legend-items">
        <div className="legend-item">
          <Badge method="GET" size="sm">GET</Badge>
        </div>
        <div className="legend-item">
          <Badge method="POST" size="sm">POST</Badge>
        </div>
        <div className="legend-item">
          <Badge method="PUT" size="sm">PUT</Badge>
        </div>
        <div className="legend-item">
          <Badge method="PATCH" size="sm">PATCH</Badge>
        </div>
        <div className="legend-item">
          <Badge method="DELETE" size="sm">DELETE</Badge>
        </div>
        <div className="legend-item">
          <Badge method="OPTIONS" size="sm">OTHER</Badge>
        </div>
      </div>
    </div>
  );
});

MethodLegend.displayName = 'MethodLegend';
