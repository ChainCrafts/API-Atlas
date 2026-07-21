import React, { useState } from 'react';
import type { ApiSpecification, ApiEndpoint, FilterState } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Layers, Globe, Tag, Sparkles, Trash2, ArrowUpRight, Shield, AlertTriangle, SearchX } from 'lucide-react';
import './ParsedSpecSummary.css';

export interface ParsedSpecSummaryProps {
  spec: ApiSpecification;
  filterState: FilterState;
  onSelectEndpoint: (endpoint: ApiEndpoint) => void;
  onClearSpec: () => void;
  onReplaceSpec: () => void;
  selectedEndpointId?: string;
}

export const ParsedSpecSummary: React.FC<ParsedSpecSummaryProps> = ({
  spec,
  filterState,
  onSelectEndpoint,
  onClearSpec,
  onReplaceSpec,
  selectedEndpointId,
}) => {
  const [selectedTag, setSelectedTag] = useState<string>('ALL');

  const filteredEndpoints = spec.endpoints.filter((ep) => {
    if (filterState.searchQuery.trim()) {
      const q = filterState.searchQuery.toLowerCase();
      const matchPath = ep.path.toLowerCase().includes(q);
      const matchSummary = ep.summary.toLowerCase().includes(q);
      const matchTag = ep.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchPath && !matchSummary && !matchTag) return false;
    }

    if (filterState.selectedMethod !== 'ALL' && ep.method !== filterState.selectedMethod) {
      return false;
    }

    const activeControllerFilter = filterState.selectedController !== 'ALL' ? filterState.selectedController : selectedTag;
    if (activeControllerFilter !== 'ALL' && ep.controller !== activeControllerFilter) {
      return false;
    }

    return true;
  });

  return (
    <div className="spec-summary-container">
      {/* Spec Overview Card */}
      <div className="spec-overview-card">
        <div className="spec-overview-header">
          <div className="spec-title-group">
            <h2 className="spec-title">{spec.title}</h2>
            <div className="spec-badges">
              <Badge variant="accent" size="md">
                v{spec.version}
              </Badge>
              <Badge variant="neutral" size="md">
                {spec.specType === 'openapi3' ? 'OpenAPI 3.x' : 'Swagger 2.0'}
              </Badge>
            </div>
          </div>

          <div className="spec-overview-actions">
            <Button
              variant="outline"
              size="sm"
              icon={<Sparkles size={14} />}
              onClick={onReplaceSpec}
              title="Replace current specification with another file"
            >
              Replace Spec
            </Button>
            <Button
              variant="ghost"
              size="sm"
              icon={<Trash2 size={14} />}
              onClick={onClearSpec}
              title="Clear specification and return to empty state"
            >
              Clear
            </Button>
          </div>
        </div>

        {spec.description && <p className="spec-description">{spec.description}</p>}

        <div className="spec-meta-row">
          <div className="spec-meta-item">
            <Globe size={14} className="meta-icon" />
            <span className="meta-label">Base Server:</span>
            <code className="meta-code">{spec.baseUrl}</code>
          </div>
          <div className="spec-meta-item">
            <Layers size={14} className="meta-icon" />
            <span className="meta-label">Controllers:</span>
            <span className="meta-val">{spec.controllers.length}</span>
          </div>
          <div className="spec-meta-item">
            <Tag size={14} className="meta-icon" />
            <span className="meta-label">Total Routes:</span>
            <span className="meta-val">{spec.endpoints.length}</span>
          </div>
        </div>

        {/* Controller Tag Chips */}
        <div className="controller-chips-row">
          <button
            className={`controller-chip ${selectedTag === 'ALL' ? 'chip-active' : ''}`}
            onClick={() => setSelectedTag('ALL')}
          >
            All ({spec.endpoints.length})
          </button>
          {spec.controllers.map((ctrl) => (
            <button
              key={ctrl.name}
              className={`controller-chip ${selectedTag === ctrl.name ? 'chip-active' : ''}`}
              onClick={() => setSelectedTag(selectedTag === ctrl.name ? 'ALL' : ctrl.name)}
            >
              {ctrl.name} ({ctrl.endpointCount})
            </button>
          ))}
        </div>
      </div>

      {/* Endpoint Explorer List */}
      <div className="endpoint-explorer-section">
        <div className="explorer-header">
          <h3>
            Parsed Endpoints ({filteredEndpoints.length} of {spec.endpoints.length})
          </h3>
          <span className="explorer-hint">Click an endpoint to open full details in the inspector drawer</span>
        </div>

        {filteredEndpoints.length === 0 ? (
          <div className="no-endpoints-found">
            <SearchX size={32} className="no-endpoints-icon" />
            <h4>No matching endpoints found</h4>
            <p>Try adjusting your search query or HTTP method filters.</p>
          </div>
        ) : (
          <div className="endpoints-list">
            {filteredEndpoints.map((ep) => {
              const isSelected = selectedEndpointId === ep.id;
              return (
                <div
                  key={ep.id}
                  className={`endpoint-card ${isSelected ? 'endpoint-selected' : ''}`}
                  onClick={() => onSelectEndpoint(ep)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onSelectEndpoint(ep)}
                >
                  <div className="endpoint-card-left">
                    <Badge method={ep.method} size="md">
                      {ep.method}
                    </Badge>
                    <code className="endpoint-path">{ep.path}</code>
                  </div>

                  <div className="endpoint-card-center">
                    <span className="endpoint-summary">{ep.summary}</span>
                  </div>

                  <div className="endpoint-card-right">
                    <span className="endpoint-tag-pill">{ep.controller}</span>
                    {ep.deprecated && (
                      <Badge variant="deprecated" size="sm">
                        <AlertTriangle size={11} style={{ marginRight: 3 }} />
                        Deprecated
                      </Badge>
                    )}
                    {ep.security.length > 0 && (
                      <span className="endpoint-security-icon" title="Requires Authentication">
                        <Shield size={13} />
                      </span>
                    )}
                    <ArrowUpRight size={14} className="endpoint-arrow" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
