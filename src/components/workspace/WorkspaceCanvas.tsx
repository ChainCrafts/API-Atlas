import React, { useState, useRef, useMemo, useEffect, useImperativeHandle, forwardRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import type { Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { EmptyState } from './EmptyState';
import { ApiRootNode } from '../nodes/ApiRootNode';
import { ApiControllerNode } from '../nodes/ApiControllerNode';
import { ApiEndpointNode } from '../nodes/ApiEndpointNode';
import { MethodLegend } from '../nodes/MethodLegend';

import type { ApiSpecification, ApiEndpoint, FilterState } from '../../types';
import { buildApiGraph } from '../../utils/graphBuilder';
import { getFilteredSpecification } from '../../utils/filterUtils';
import { UploadCloud, AlertCircle, SearchX, RotateCcw } from 'lucide-react';
import { Button } from '../common/Button';
import './WorkspaceCanvas.css';

const nodeTypes = {
  apiRoot: ApiRootNode,
  apiController: ApiControllerNode,
  apiEndpoint: ApiEndpointNode,
};

export interface CanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  fitView: () => void;
}

export interface WorkspaceCanvasProps {
  spec: ApiSpecification | null;
  filterState: FilterState;
  onLoadDemo?: () => void;
  onUploadJsonFile?: (file: File) => void;
  onOpenPasteModal?: () => void;
  onSelectEndpoint: (endpoint: ApiEndpoint) => void;
  onClearSpec: () => void;
  onReplaceSpec: () => void;
  onResetFilters?: () => void;
  selectedEndpointId?: string;
  isLocked?: boolean;
  parseError?: string | null;
}

const WorkspaceCanvasInner = forwardRef<CanvasHandle, WorkspaceCanvasProps>(({
  spec,
  filterState,
  onLoadDemo,
  onUploadJsonFile,
  onOpenPasteModal,
  onSelectEndpoint,
  onResetFilters,
  selectedEndpointId,
  isLocked = false,
  parseError,
}, ref) => {
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { fitView, zoomIn, zoomOut } = useReactFlow();

  useImperativeHandle(ref, () => ({
    zoomIn: () => zoomIn(),
    zoomOut: () => zoomOut(),
    fitView: () => fitView({ padding: 0.25, duration: 400 }),
  }));

  // Derive filtered spec dynamically from filterState
  const filteredSpec = useMemo(() => {
    return getFilteredSpecification(spec, filterState);
  }, [spec, filterState]);

  // Compute graph nodes & edges from filtered spec
  const { nodes: rawNodes, edges: graphEdges } = useMemo(() => {
    return buildApiGraph(filteredSpec);
  }, [filteredSpec]);

  // Highlight selected endpoint node
  const graphNodes = useMemo(() => {
    if (!selectedEndpointId) return rawNodes;
    return rawNodes.map((n) => {
      if (n.type === 'apiEndpoint') {
        return {
          ...n,
          data: {
            ...n.data,
            isSelected: (n.data as { id: string }).id === selectedEndpointId,
          },
        };
      }
      return n;
    });
  }, [rawNodes, selectedEndpointId]);

  // Fit View when new specification or filter subset loads
  useEffect(() => {
    if (spec && graphNodes.length > 0) {
      const timer = setTimeout(() => {
        fitView({ padding: 0.25, duration: 400 });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [spec, graphNodes.length, fitView]);

  // Node Click handler
  const handleNodeClick = (_: React.MouseEvent, node: Node) => {
    if (node.type === 'apiEndpoint' && spec) {
      const epId = (node.data as { id: string }).id;
      const targetEp = spec.endpoints.find((e) => e.id === epId);
      if (targetEp) {
        onSelectEndpoint(targetEp);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (onUploadJsonFile) {
        onUploadJsonFile(file);
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (onUploadJsonFile) {
        onUploadJsonFile(file);
      }
      e.target.value = '';
    }
  };

  const handleTriggerFilePicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const isNoResults = Boolean(spec && filteredSpec && filteredSpec.endpoints.length === 0);

  return (
    <div
      className={`workspace-container canvas-grid-bg ${isDraggingOver ? 'dragging-active' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept=".json,application/json"
        style={{ display: 'none' }}
      />

      {isDraggingOver && (
        <div className="drag-drop-overlay">
          <div className="drag-drop-content">
            <UploadCloud size={48} className="drag-icon" />
            <h2>Drop OpenAPI / Swagger JSON File Here</h2>
            <p>Release file to parse and visualize API specification</p>
          </div>
        </div>
      )}

      {parseError && (
        <div className="workspace-error-banner" role="alert">
          <AlertCircle size={18} className="banner-error-icon" />
          <span>{parseError}</span>
        </div>
      )}

      {/* React Flow Canvas */}
      <div className="reactflow-shell">
        <ReactFlow
          nodes={graphNodes}
          edges={graphEdges}
          nodeTypes={nodeTypes}
          onNodeClick={handleNodeClick}
          panOnDrag={!isLocked}
          zoomOnScroll={!isLocked}
          nodesDraggable={!isLocked}
          minZoom={0.15}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={24}
            size={1.5}
            color="rgba(255, 255, 255, 0.12)"
          />
          <Controls className="custom-rf-controls" />
          {spec && (
            <MiniMap
              className="custom-rf-minimap"
              nodeColor={(n) => {
                if (n.type === 'apiRoot') return '#06b6d4';
                if (n.type === 'apiController') return '#6366f1';
                return '#3b82f6';
              }}
              maskColor="rgba(9, 13, 22, 0.75)"
            />
          )}
        </ReactFlow>

        {spec && <MethodLegend />}
      </div>

      {/* No Filter Results Overlay */}
      {isNoResults && (
        <div className="no-filter-results-overlay">
          <div className="no-filter-results-card">
            <SearchX size={36} className="no-results-icon" />
            <h3>No Matching Endpoints Found</h3>
            <p>
              No API routes match your active search term or HTTP method/controller filters.
            </p>
            {onResetFilters && (
              <Button
                variant="primary"
                size="sm"
                icon={<RotateCcw size={14} />}
                onClick={onResetFilters}
              >
                Reset Active Filters
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Centered Empty State when no spec is loaded */}
      {!spec && (
        <EmptyState
          onLoadDemo={onLoadDemo}
          onUploadJson={handleTriggerFilePicker}
          onPasteJson={onOpenPasteModal}
        />
      )}
    </div>
  );
});

WorkspaceCanvasInner.displayName = 'WorkspaceCanvasInner';

export const WorkspaceCanvas = forwardRef<CanvasHandle, WorkspaceCanvasProps>((props, ref) => {
  return (
    <ReactFlowProvider>
      <WorkspaceCanvasInner {...props} ref={ref} />
    </ReactFlowProvider>
  );
});

WorkspaceCanvas.displayName = 'WorkspaceCanvas';
