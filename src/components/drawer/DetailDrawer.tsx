import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronRight,
  Sidebar,
  Layers,
  Code,
  ShieldCheck,
  FileJson,
  Info,
  AlertTriangle,
  Shield,
  CheckCircle2,
  Copy,
  Check,
  Tag,
} from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import type { SelectedEndpointState, ApiParameter } from '../../types';
import './DetailDrawer.css';

export interface DetailDrawerProps {
  selectedEndpointState?: SelectedEndpointState;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  selectedEndpointState,
  isOpen,
  onToggleOpen,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'params' | 'responses' | 'schemas'>('overview');
  const [copiedType, setCopiedType] = useState<'path' | 'full' | null>(null);

  const drawerRef = useRef<HTMLElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const endpoint = selectedEndpointState?.endpoint;

  // Store active element on open and manage focus / escape key listener
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;

      // Focus drawer when opened
      if (drawerRef.current) {
        drawerRef.current.focus();
      }

      // Prevent background scrolling on mobile
      if (window.innerWidth <= 768) {
        document.body.style.overflow = 'hidden';
      }

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onToggleOpen();
        }
      };

      window.addEventListener('keydown', handleKeyDown);

      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
        if (previousFocusRef.current) {
          previousFocusRef.current.focus();
        }
      };
    }
  }, [isOpen, onToggleOpen]);

  const handleCopy = (text: string, type: 'path' | 'full') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  if (!isOpen) {
    return (
      <button
        className="drawer-collapsed-trigger"
        onClick={onToggleOpen}
        title="Expand endpoint details drawer"
        aria-label="Expand endpoint details drawer"
      >
        <Sidebar size={16} />
        <span className="vertical-drawer-label">Endpoint Inspector</span>
      </button>
    );
  }

  // Group parameters by 'in' location (path, query, header, cookie)
  const paramGroups: Record<'path' | 'query' | 'header' | 'cookie', ApiParameter[]> = {
    path: [],
    query: [],
    header: [],
    cookie: [],
  };

  if (endpoint) {
    endpoint.parameters.forEach((p) => {
      if (paramGroups[p.in]) {
        paramGroups[p.in].push(p);
      } else {
        paramGroups.query.push(p);
      }
    });
  }

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <div className="drawer-backdrop" onClick={onToggleOpen} role="presentation" />

      <aside
        ref={drawerRef}
        tabIndex={-1}
        className="detail-drawer drawer-open"
        role="dialog"
        aria-modal="true"
        aria-label="Endpoint details inspector"
      >
        <div className="drawer-content">
          {/* Drawer Header */}
          <div className="drawer-header">
            <div className="drawer-header-title">
              <Sidebar size={16} className="drawer-header-icon" />
              <span>Endpoint Inspector</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={<ChevronRight size={16} />}
              onClick={onToggleOpen}
              title="Close drawer (Esc)"
              aria-label="Close drawer"
            />
          </div>

          {/* Navigation Tabs */}
          <div className="drawer-tabs">
            <button
              className={`drawer-tab ${activeTab === 'overview' ? 'tab-active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <Info size={13} />
              <span>Overview</span>
            </button>
            <button
              className={`drawer-tab ${activeTab === 'params' ? 'tab-active' : ''}`}
              onClick={() => setActiveTab('params')}
            >
              <Layers size={13} />
              <span>Params ({endpoint?.parameters.length ?? 0})</span>
            </button>
            <button
              className={`drawer-tab ${activeTab === 'responses' ? 'tab-active' : ''}`}
              onClick={() => setActiveTab('responses')}
            >
              <ShieldCheck size={13} />
              <span>Response</span>
            </button>
            <button
              className={`drawer-tab ${activeTab === 'schemas' ? 'tab-active' : ''}`}
              onClick={() => setActiveTab('schemas')}
            >
              <FileJson size={13} />
              <span>Body</span>
            </button>
          </div>

          {/* Drawer Content Body */}
          <div className="drawer-body">
            {!endpoint ? (
              <div className="drawer-empty-state">
                <div className="drawer-empty-icon-box">
                  <Code size={24} />
                </div>
                <h3>No Endpoint Selected</h3>
                <p>
                  Click on any API endpoint node in the visual graph to inspect route parameters, headers, request body schemas, and response status codes.
                </p>
              </div>
            ) : (
              <div className="drawer-endpoint-details">
                {/* Method Badge & Path */}
                <div className="endpoint-detail-head">
                  <Badge method={endpoint.method} size="md">
                    {endpoint.method}
                  </Badge>
                  <code className="endpoint-detail-path">{endpoint.path}</code>
                </div>

                <h3 className="endpoint-detail-summary">{endpoint.summary}</h3>

                {/* Quick Copy Actions */}
                <div className="drawer-copy-actions">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={copiedType === 'path' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                    onClick={() => handleCopy(endpoint.path, 'path')}
                  >
                    {copiedType === 'path' ? 'Copied Path!' : 'Copy Path'}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    icon={copiedType === 'full' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                    onClick={() => handleCopy(`${endpoint.method} ${endpoint.path}`, 'full')}
                  >
                    {copiedType === 'full' ? 'Copied Full!' : 'Copy Method + Path'}
                  </Button>
                </div>

                {endpoint.deprecated && (
                  <div className="deprecated-banner" role="alert">
                    <AlertTriangle size={14} />
                    <span>This operation is deprecated.</span>
                  </div>
                )}

                {/* Tab 1: Overview */}
                {activeTab === 'overview' && (
                  <div className="detail-tab-section">
                    <div className="detail-field">
                      <span className="detail-label">Controller / Tag:</span>
                      <span className="detail-val-badge">
                        <Tag size={11} style={{ marginRight: 4 }} />
                        {endpoint.controller}
                      </span>
                    </div>

                    {endpoint.operationId && (
                      <div className="detail-field">
                        <span className="detail-label">Operation ID:</span>
                        <code className="detail-code">{endpoint.operationId}</code>
                      </div>
                    )}

                    {endpoint.description && (
                      <div className="detail-field-vertical">
                        <span className="detail-label">Description:</span>
                        <p className="detail-desc">{endpoint.description}</p>
                      </div>
                    )}

                    {endpoint.security.length > 0 && (
                      <div className="detail-field-vertical">
                        <span className="detail-label">Security Requirements:</span>
                        <div className="security-badges-list">
                          {endpoint.security.map((sec, i) => (
                            <span key={i} className="security-pill">
                              <Shield size={12} />
                              <span>{sec.name}</span>
                              {sec.scopes.length > 0 && <span>({sec.scopes.join(', ')})</span>}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 2: Grouped Parameters */}
                {activeTab === 'params' && (
                  <div className="detail-tab-section">
                    {endpoint.parameters.length === 0 ? (
                      <p className="empty-tab-hint">No parameters required for this operation.</p>
                    ) : (
                      <div className="grouped-params-container">
                        {(['path', 'query', 'header', 'cookie'] as const).map((groupKey) => {
                          const groupParams = paramGroups[groupKey];
                          if (groupParams.length === 0) return null;

                          return (
                            <div key={groupKey} className="param-group-section">
                              <h4 className="param-group-title">
                                {groupKey.toUpperCase()} PARAMETERS ({groupParams.length})
                              </h4>
                              <div className="params-list">
                                {groupParams.map((param, idx) => (
                                  <div key={idx} className="param-item-card">
                                    <div className="param-item-head">
                                      <span className="param-name">{param.name}</span>
                                      {param.required ? (
                                        <span className="param-required">required</span>
                                      ) : (
                                        <span className="param-optional">optional</span>
                                      )}
                                    </div>
                                    <span className="param-type">
                                      Type: <code>{param.schemaType || 'string'}</code>
                                    </span>
                                    {param.description && <p className="param-desc">{param.description}</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 3: Responses */}
                {activeTab === 'responses' && (
                  <div className="detail-tab-section">
                    {endpoint.responses.length === 0 ? (
                      <p className="empty-tab-hint">No response status codes documented.</p>
                    ) : (
                      <div className="responses-list">
                        {endpoint.responses.map((resp, idx) => (
                          <div key={idx} className="response-item-card">
                            <div className="response-head">
                              <span className={`status-code status-${resp.statusCode.charAt(0)}`}>
                                {resp.statusCode}
                              </span>
                              <span className="response-desc">{resp.description}</span>
                            </div>
                            {resp.contentTypes && resp.contentTypes.length > 0 && (
                              <div className="content-types-row">
                                {resp.contentTypes.map((ct) => (
                                  <span key={ct} className="ct-badge">{ct}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 4: Request Body / Schema */}
                {activeTab === 'schemas' && (
                  <div className="detail-tab-section">
                    {!endpoint.requestBody ? (
                      <p className="empty-tab-hint">No request body required for this operation.</p>
                    ) : (
                      <div className="request-body-card">
                        <div className="rb-head">
                          <span className="rb-title">Request Body</span>
                          {endpoint.requestBody.required ? (
                            <span className="param-required">required</span>
                          ) : (
                            <span className="param-optional">optional</span>
                          )}
                        </div>
                        {endpoint.requestBody.description && (
                          <p className="rb-desc">{endpoint.requestBody.description}</p>
                        )}
                        <div className="content-types-row">
                          <span className="ct-label">Supported Content Types:</span>
                          {endpoint.requestBody.contentTypes.map((ct) => (
                            <span key={ct} className="ct-badge">{ct}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          <div className="drawer-footer">
            <CheckCircle2 size={13} className="footer-check-icon" />
            <span className="drawer-footer-text">
              {endpoint ? `Inspecting ${endpoint.id}` : 'API Atlas Inspector'}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
