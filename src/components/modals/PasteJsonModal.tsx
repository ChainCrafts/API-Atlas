import React, { useState, useEffect } from 'react';
import { X, FileCode, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Button';
import { parseOpenApiSpec } from '../../utils/openApiParser';
import './PasteJsonModal.css';

export interface PasteJsonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (rawJson: string) => void;
}

export const PasteJsonModal: React.FC<PasteJsonModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [textInput, setTextInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Close on Escape key press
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

  const handleParse = () => {
    setErrorMsg(null);
    const result = parseOpenApiSpec(textInput);

    if (!result.success) {
      setErrorMsg(result.error || 'Failed to parse specification.');
      return;
    }

    onSuccess(textInput);
    setTextInput('');
    onClose();
  };

  const handleLoadSampleInModal = () => {
    const sample = JSON.stringify(
      {
        openapi: '3.0.0',
        info: { title: 'Sample Quick Spec', version: '1.0.0' },
        paths: {
          '/health': {
            get: {
              tags: ['Health'],
              summary: 'Check API status',
              responses: { '200': { description: 'OK' } },
            },
          },
        },
      },
      null,
      2
    );
    setTextInput(sample);
    setErrorMsg(null);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="paste-modal-title"
      >
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-header-title" id="paste-modal-title">
            <FileCode className="modal-icon" size={18} />
            <span>Paste OpenAPI / Swagger JSON</span>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          <p className="modal-instruction">
            Paste your raw OpenAPI 3.x or Swagger 2.0 JSON specification string below.
          </p>

          <textarea
            className="paste-textarea"
            placeholder={`{\n  "openapi": "3.0.0",\n  "info": {\n    "title": "My API",\n    "version": "1.0.0"\n  },\n  "paths": { ... }\n}`}
            value={textInput}
            onChange={(e) => {
              setTextInput(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            rows={12}
            autoFocus
          />

          {errorMsg && (
            <div className="modal-error-box" role="alert">
              <AlertCircle size={16} className="error-box-icon" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <Button variant="ghost" size="sm" onClick={handleLoadSampleInModal}>
            Load Sample Snippet
          </Button>

          <div className="modal-footer-actions">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<CheckCircle2 size={15} />}
              disabled={!textInput.trim()}
              onClick={handleParse}
            >
              Parse Specification
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
