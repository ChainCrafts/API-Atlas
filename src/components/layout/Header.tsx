import React from 'react';
import { Compass, Sparkles, UploadCloud, FileText, HelpCircle, Layers, Trash2 } from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import type { ApiSpecification } from '../../types';
import './Header.css';

export interface HeaderProps {
  spec: ApiSpecification | null;
  onLoadDemo: () => void;
  onUploadJson: () => void;
  onPasteJson: () => void;
  onClearSpec: () => void;
  onOpenAboutModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  spec,
  onLoadDemo,
  onUploadJson,
  onPasteJson,
  onClearSpec,
  onOpenAboutModal,
}) => {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-logo-container">
          <Compass className="brand-icon" size={22} />
          <Layers className="brand-icon-overlay" size={14} />
        </div>
        <div className="brand-text">
          <span className="brand-title">API Atlas</span>
          {spec ? (
            <div className="header-active-spec-info">
              <span className="active-spec-title">{spec.title}</span>
              <Badge variant="accent" size="sm">
                v{spec.version}
              </Badge>
            </div>
          ) : (
            <Badge variant="accent" size="sm" className="brand-version">
              v0.1.0 Preview
            </Badge>
          )}
        </div>
      </div>

      <div className="header-actions">
        <Button
          variant="primary"
          size="sm"
          icon={<Sparkles size={15} />}
          onClick={onLoadDemo}
          title="Load E-commerce Demo Spec (12+ endpoints)"
        >
          Load Demo
        </Button>

        <Button
          variant="secondary"
          size="sm"
          icon={<UploadCloud size={15} />}
          onClick={onUploadJson}
          title="Upload OpenAPI/Swagger JSON file"
        >
          Upload JSON
        </Button>

        <Button
          variant="outline"
          size="sm"
          icon={<FileText size={15} />}
          onClick={onPasteJson}
          title="Paste raw JSON string"
        >
          Paste JSON
        </Button>

        {spec && (
          <Button
            variant="ghost"
            size="sm"
            icon={<Trash2 size={14} />}
            onClick={onClearSpec}
            title="Clear active specification"
          >
            Clear
          </Button>
        )}

        <div className="header-divider" />

        <button
          className="about-btn-trigger"
          onClick={onOpenAboutModal}
          title="About API Atlas & How It Works"
          aria-label="About API Atlas"
        >
          <HelpCircle size={18} />
        </button>
      </div>
    </header>
  );
};
