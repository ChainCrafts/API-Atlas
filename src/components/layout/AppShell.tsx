import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Header } from './Header';
import { StatsBar } from './StatsBar';
import { Toolbar } from './Toolbar';
import { WorkspaceCanvas } from '../workspace/WorkspaceCanvas';
import type { CanvasHandle } from '../workspace/WorkspaceCanvas';
import { DetailDrawer } from '../drawer/DetailDrawer';
import { PasteJsonModal } from '../modals/PasteJsonModal';
import { AboutModal } from '../modals/AboutModal';
import type { FilterState, SelectedEndpointState, ApiSpecification, ApiEndpoint } from '../../types';
import { parseOpenApiSpec } from '../../utils/openApiParser';
import { getFilteredSpecification } from '../../utils/filterUtils';
import { DEMO_ECOMMERCE_SPEC } from '../../data/demoSpec';
import './AppShell.css';

const STORAGE_KEY = 'api_atlas_raw_spec';

export const AppShell: React.FC = () => {
  const [spec, setSpec] = useState<ApiSpecification | null>(null);
  const [filterState, setFilterState] = useState<FilterState>({
    searchQuery: '',
    selectedMethod: 'ALL',
    selectedController: 'ALL',
    showDeprecatedOnly: false,
  });

  const [isGraphLocked, setIsGraphLocked] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [selectedEndpointState, setSelectedEndpointState] = useState<SelectedEndpointState>({
    endpoint: null,
    isOpen: false,
  });

  const [isPasteModalOpen, setIsPasteModalOpen] = useState<boolean>(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState<boolean>(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const canvasRef = useRef<CanvasHandle>(null);

  const filteredSpec = useMemo(() => {
    return getFilteredSpecification(spec, filterState);
  }, [spec, filterState]);

  useEffect(() => {
    try {
      const storedRaw = localStorage.getItem(STORAGE_KEY);
      if (storedRaw) {
        const result = parseOpenApiSpec(storedRaw);
        if (result.success && result.spec) {
          setSpec(result.spec);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const handleLoadNewSpec = (rawJson: string | object) => {
    setParseError(null);
    const result = parseOpenApiSpec(rawJson);

    if (result.success && result.spec) {
      setSpec(result.spec);
      try {
        localStorage.setItem(STORAGE_KEY, result.spec.rawJson);
      } catch (err) {
        console.warn('Failed to save spec to localStorage:', err);
      }
    } else {
      const msg = result.error || 'Failed to parse specification.';
      setParseError(msg);
      setTimeout(() => setParseError(null), 6000);
    }
  };

  const handleLoadDemo = () => {
    handleLoadNewSpec(DEMO_ECOMMERCE_SPEC);
  };

  const handleUploadJsonFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      setParseError('Invalid file type. Please upload a .json OpenAPI or Swagger specification file.');
      setTimeout(() => setParseError(null), 6000);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === 'string') {
        handleLoadNewSpec(content);
      }
    };
    reader.onerror = () => {
      setParseError('Failed to read the selected file.');
      setTimeout(() => setParseError(null), 5000);
    };
    reader.readAsText(file);
  };

  const handleClearSpec = () => {
    setSpec(null);
    setSelectedEndpointState({ endpoint: null, isOpen: false });
    setIsDrawerOpen(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSelectEndpoint = (endpoint: ApiEndpoint) => {
    setSelectedEndpointState({ endpoint, isOpen: true });
    setIsDrawerOpen(true);
  };

  const handleFilterChange = (updates: Partial<FilterState>) => {
    setFilterState((prev) => ({ ...prev, ...updates }));
  };

  const handleResetFilters = () => {
    setFilterState({
      searchQuery: '',
      selectedMethod: 'ALL',
      selectedController: 'ALL',
      showDeprecatedOnly: false,
    });
  };

  const handleToggleLock = () => {
    setIsGraphLocked((prev) => !prev);
  };

  const handleToggleDrawer = () => {
    setIsDrawerOpen((prev) => !prev);
  };

  return (
    <div className="app-shell">
      <Header
        spec={spec}
        onLoadDemo={handleLoadDemo}
        onUploadJson={() => {
          const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
          if (fileInput) fileInput.click();
        }}
        onPasteJson={() => setIsPasteModalOpen(true)}
        onClearSpec={handleClearSpec}
        onOpenAboutModal={() => setIsAboutModalOpen(true)}
      />

      <StatsBar stats={filteredSpec?.stats ?? spec?.stats} />

      <Toolbar
        filterState={filterState}
        controllers={spec?.controllers}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
        isLocked={isGraphLocked}
        onToggleLock={handleToggleLock}
        onZoomIn={() => canvasRef.current?.zoomIn()}
        onZoomOut={() => canvasRef.current?.zoomOut()}
        onFitView={() => canvasRef.current?.fitView()}
      />

      <main className="app-main-workspace">
        <WorkspaceCanvas
          ref={canvasRef}
          spec={spec}
          filterState={filterState}
          onLoadDemo={handleLoadDemo}
          onUploadJsonFile={handleUploadJsonFile}
          onOpenPasteModal={() => setIsPasteModalOpen(true)}
          onSelectEndpoint={handleSelectEndpoint}
          onClearSpec={handleClearSpec}
          onReplaceSpec={() => {
            const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
            if (fileInput) fileInput.click();
          }}
          onResetFilters={handleResetFilters}
          selectedEndpointId={selectedEndpointState.endpoint?.id}
          isLocked={isGraphLocked}
          parseError={parseError}
        />

        <DetailDrawer
          isOpen={isDrawerOpen}
          onToggleOpen={handleToggleDrawer}
          selectedEndpointState={selectedEndpointState}
        />
      </main>

      <PasteJsonModal
        isOpen={isPasteModalOpen}
        onClose={() => setIsPasteModalOpen(false)}
        onSuccess={(rawJson) => handleLoadNewSpec(rawJson)}
      />

      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />
    </div>
  );
};
