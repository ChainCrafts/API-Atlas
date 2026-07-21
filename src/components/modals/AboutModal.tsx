import React, { useEffect } from 'react';
import { X, Compass, ShieldCheck, Zap, Layers, FileCode } from 'lucide-react';
import { Button } from '../common/Button';
import './AboutModal.css';

export interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="about-modal-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
      >
        {/* Modal Header */}
        <div className="about-modal-header">
          <div className="about-brand" id="about-modal-title">
            <Compass size={22} className="about-icon" />
            <span className="about-title">About API Atlas</span>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="about-modal-body">
          <div className="about-hero-badge">
            <span>v0.1.0 Portfolio Release</span>
          </div>

          <p className="about-intro">
            <strong>API Atlas</strong> is an interactive client-side visualizer for OpenAPI 3.x and Swagger 2.0 specifications. It parses API documents in real time and renders structured dependency maps connecting controllers, endpoints, schemas, and parameters.
          </p>

          <div className="about-features-grid">
            <div className="feature-card">
              <ShieldCheck size={20} className="feature-icon cyan" />
              <h4>100% Client-Side & Private</h4>
              <p>Your API specifications are parsed entirely in your browser. No spec data or API keys are ever sent to an external server.</p>
            </div>

            <div className="feature-card">
              <Zap size={20} className="feature-icon indigo" />
              <h4>Interactive React Flow Graph</h4>
              <p>Pan, zoom, drag nodes, filter by HTTP method or tag, and view auto-layout tree maps of complex API architectures.</p>
            </div>

            <div className="feature-card">
              <FileCode size={20} className="feature-icon emerald" />
              <h4>OpenAPI 3.x & Swagger 2.0</h4>
              <p>Defensively parses raw JSON strings or files with automatic fallback for missing optional fields and untagged routes.</p>
            </div>

            <div className="feature-card">
              <Layers size={20} className="feature-icon amber" />
              <h4>Detailed Endpoint Inspector</h4>
              <p>Click any endpoint node to inspect grouped parameters (path, query, header, cookie), request bodies, response status codes, and security requirements.</p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="about-modal-footer">
          <span className="about-tech-stack">Built with React, TypeScript, Vite & React Flow</span>
          <Button variant="primary" size="sm" onClick={onClose}>
            Got it
          </Button>
        </div>
      </div>
    </div>
  );
};
