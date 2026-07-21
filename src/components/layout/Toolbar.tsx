import React from 'react';
import { Search, Filter, RotateCcw, Plus, Minus, Maximize2, Lock, Unlock, Layers, AlertTriangle, X } from 'lucide-react';
import { Button } from '../common/Button';
import type { FilterState, HttpMethod, ApiController } from '../../types';
import './Toolbar.css';

export interface ToolbarProps {
  filterState: FilterState;
  controllers?: ApiController[];
  onFilterChange: (filters: Partial<FilterState>) => void;
  onResetFilters: () => void;
  isLocked?: boolean;
  onToggleLock?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onFitView?: () => void;
}

const HTTP_METHODS: Array<HttpMethod | 'ALL'> = ['ALL', 'GET', 'POST', 'PUT', 'DELETE', 'PATCH'];

export const Toolbar: React.FC<ToolbarProps> = ({
  filterState,
  controllers = [],
  onFilterChange,
  onResetFilters,
  isLocked = false,
  onToggleLock,
  onZoomIn,
  onZoomOut,
  onFitView,
}) => {
  const isFiltered =
    filterState.searchQuery.trim() !== '' ||
    filterState.selectedMethod !== 'ALL' ||
    filterState.selectedController !== 'ALL' ||
    filterState.showDeprecatedOnly;

  return (
    <div className="app-toolbar" aria-label="API Atlas toolbar">
      <div className="toolbar-left">
        {/* Search Input with Clear Action */}
        <div className="search-input-wrapper">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search routes, summaries, tags..."
            value={filterState.searchQuery}
            onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
            aria-label="Search endpoints"
          />
          {filterState.searchQuery ? (
            <button
              className="clear-search-btn"
              onClick={() => onFilterChange({ searchQuery: '' })}
              title="Clear search"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          ) : (
            <kbd className="shortcut-kbd">Ctrl K</kbd>
          )}
        </div>

        {/* HTTP Method Filter */}
        <div className="filter-group">
          <label className="filter-label" htmlFor="method-select">
            <Filter size={13} />
            <span>Method:</span>
          </label>
          <select
            id="method-select"
            className="filter-select"
            value={filterState.selectedMethod}
            onChange={(e) => onFilterChange({ selectedMethod: e.target.value as HttpMethod | 'ALL' })}
          >
            {HTTP_METHODS.map((m) => (
              <option key={m} value={m}>
                {m === 'ALL' ? 'All Methods' : m}
              </option>
            ))}
          </select>
        </div>

        {/* Controller Filter */}
        <div className="filter-group">
          <label className="filter-label" htmlFor="controller-select">
            <Layers size={13} />
            <span>Controller:</span>
          </label>
          <select
            id="controller-select"
            className="filter-select"
            value={filterState.selectedController}
            onChange={(e) => onFilterChange({ selectedController: e.target.value })}
          >
            <option value="ALL">All Controllers ({controllers.length})</option>
            {controllers.map((ctrl) => (
              <option key={ctrl.name} value={ctrl.name}>
                {ctrl.name} ({ctrl.endpointCount})
              </option>
            ))}
          </select>
        </div>

        {/* Show Deprecated Toggle */}
        <button
          className={`deprecated-toggle-btn ${filterState.showDeprecatedOnly ? 'toggle-active' : ''}`}
          onClick={() => onFilterChange({ showDeprecatedOnly: !filterState.showDeprecatedOnly })}
          title="Toggle deprecated endpoints filter"
        >
          <AlertTriangle size={13} />
          <span>Deprecated Only</span>
        </button>

        {/* Reset Filters */}
        <Button
          variant="ghost"
          size="sm"
          icon={<RotateCcw size={14} />}
          disabled={!isFiltered}
          onClick={onResetFilters}
          title="Reset all active filters"
        >
          Reset Filters
        </Button>
      </div>

      {/* Canvas Controls */}
      <div className="toolbar-right">
        <div className="graph-controls-group" role="group" aria-label="Graph Canvas Controls">
          <Button
            variant="ghost"
            size="sm"
            className="btn-icon-control"
            icon={<Plus size={15} />}
            onClick={onZoomIn}
            title="Zoom In"
          />
          <Button
            variant="ghost"
            size="sm"
            className="btn-icon-control"
            icon={<Minus size={15} />}
            onClick={onZoomOut}
            title="Zoom Out"
          />
          <Button
            variant="ghost"
            size="sm"
            className="btn-icon-control"
            icon={<Maximize2 size={15} />}
            onClick={onFitView}
            title="Fit View"
          />
          <div className="controls-divider" />
          <Button
            variant="ghost"
            size="sm"
            className={`btn-icon-control ${isLocked ? 'active-lock' : ''}`}
            icon={isLocked ? <Lock size={15} /> : <Unlock size={15} />}
            onClick={onToggleLock}
            title={isLocked ? 'Unlock canvas dragging' : 'Lock canvas layout'}
          />
        </div>
      </div>
    </div>
  );
};
