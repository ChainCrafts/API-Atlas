import React from 'react';
import { UploadCloud, Sparkles, FileText, Network, Layers, ShieldCheck, ArrowRight, Info } from 'lucide-react';
import { Button } from '../common/Button';
import './EmptyState.css';

export interface EmptyStateProps {
  onLoadDemo?: () => void;
  onUploadJson?: () => void;
  onPasteJson?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  onLoadDemo,
  onUploadJson,
  onPasteJson,
}) => {
  return (
    <div className="empty-state-wrapper">
      <div className="empty-state-card">
        {/* Step Flow Graphic */}
        <div className="flow-steps-container">
          <div className="flow-step">
            <div className="step-icon-box cyan-box">
              <UploadCloud size={20} />
            </div>
            <div className="step-info">
              <span className="step-num">Step 1</span>
              <span className="step-title">Load Specification</span>
            </div>
          </div>

          <ArrowRight size={16} className="flow-arrow" />

          <div className="flow-step">
            <div className="step-icon-box indigo-box">
              <Network size={20} />
            </div>
            <div className="step-info">
              <span className="step-num">Step 2</span>
              <span className="step-title">Interactive Map</span>
            </div>
          </div>

          <ArrowRight size={16} className="flow-arrow" />

          <div className="flow-step">
            <div className="step-icon-box emerald-box">
              <ShieldCheck size={20} />
            </div>
            <div className="step-info">
              <span className="step-num">Step 3</span>
              <span className="step-title">Inspect Schemas</span>
            </div>
          </div>
        </div>

        {/* Hero Content */}
        <div className="empty-hero-content">
          <div className="empty-hero-badge">
            <Layers size={14} />
            <span>API Atlas Foundation</span>
          </div>

          <h1 className="empty-title">Visual API Dependency Explorer</h1>
          <p className="empty-subtitle">
            Transform complex OpenAPI / Swagger 3.0 specifications into clean, interactive visual node graphs. Filter by controller, inspect request payloads, and map architecture at a glance.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="empty-actions">
          <Button
            variant="primary"
            size="lg"
            icon={<Sparkles size={16} />}
            onClick={onLoadDemo}
          >
            Load Petstore Spec Demo
          </Button>

          <Button
            variant="secondary"
            size="lg"
            icon={<UploadCloud size={16} />}
            onClick={onUploadJson}
          >
            Upload OpenAPI JSON
          </Button>

          <Button
            variant="outline"
            size="lg"
            icon={<FileText size={16} />}
            onClick={onPasteJson}
          >
            Paste Raw Spec
          </Button>
        </div>

        {/* Iteration 1 Notice Footer */}
        <div className="iteration-notice-banner">
          <Info size={16} className="notice-banner-icon" />
          <div className="notice-banner-text">
            <strong>Iteration 1 Foundation Active:</strong> Layout, developer theme, toolbar controls, statistics bar, and detail drawer region are fully initialized. OpenAPI parsing & graph visualization are scheduled for <strong>Iteration 2</strong>.
          </div>
        </div>
      </div>
    </div>
  );
};
