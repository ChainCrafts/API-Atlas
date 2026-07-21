import { describe, it, expect } from 'vitest';
import { filterEndpoints, computeStats, getFilteredSpecification } from '../filterUtils';
import { parseOpenApiSpec } from '../openApiParser';
import { DEMO_ECOMMERCE_SPEC } from '../../data/demoSpec';
import type { FilterState } from '../../types';

describe('filterUtils', () => {
  const parseResult = parseOpenApiSpec(DEMO_ECOMMERCE_SPEC);
  const spec = parseResult.spec!;

  const initialFilters: FilterState = {
    searchQuery: '',
    selectedMethod: 'ALL',
    selectedController: 'ALL',
    showDeprecatedOnly: false,
  };

  it('should return all endpoints when no filters are applied', () => {
    const filtered = filterEndpoints(spec.endpoints, initialFilters);
    expect(filtered.length).toBe(spec.endpoints.length);
  });

  it('should filter by case-insensitive search query across paths and summaries', () => {
    const filters: FilterState = {
      ...initialFilters,
      searchQuery: 'products',
    };

    const filtered = filterEndpoints(spec.endpoints, filters);
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((ep) => ep.path.includes('products') || ep.summary.toLowerCase().includes('product'))).toBe(true);
  });

  it('should filter by specific HTTP method', () => {
    const filters: FilterState = {
      ...initialFilters,
      selectedMethod: 'POST',
    };

    const filtered = filterEndpoints(spec.endpoints, filters);
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((ep) => ep.method === 'POST')).toBe(true);
  });

  it('should filter deprecated endpoints when showDeprecatedOnly is true', () => {
    const filters: FilterState = {
      ...initialFilters,
      showDeprecatedOnly: true,
    };

    const filtered = filterEndpoints(spec.endpoints, filters);
    expect(filtered.length).toBe(1);
    expect(filtered[0].deprecated).toBe(true);
  });

  it('should combine search, method, and controller filters correctly', () => {
    const filters: FilterState = {
      searchQuery: 'cart',
      selectedMethod: 'POST',
      selectedController: 'Orders',
      showDeprecatedOnly: false,
    };

    const filtered = filterEndpoints(spec.endpoints, filters);
    expect(filtered.length).toBe(1);
    expect(filtered[0].path).toBe('/orders');
    expect(filtered[0].method).toBe('POST');
  });

  it('should handle empty search results without throwing errors', () => {
    const filters: FilterState = {
      ...initialFilters,
      searchQuery: 'non-existent-route-xyz-999',
    };

    const filtered = filterEndpoints(spec.endpoints, filters);
    expect(filtered).toEqual([]);

    const stats = computeStats(filtered, spec.endpoints.length);
    expect(stats.totalEndpoints).toBe(0);
    expect(stats.controllersCount).toBe(0);
    expect(stats.isFiltered).toBe(true);
    expect(stats.unfilteredTotal).toBe(spec.endpoints.length);
  });

  it('should derive a filtered ApiSpecification object with updated controllers and stats', () => {
    const filters: FilterState = {
      ...initialFilters,
      selectedMethod: 'GET',
    };

    const filteredSpec = getFilteredSpecification(spec, filters);
    expect(filteredSpec).toBeDefined();
    if (!filteredSpec) return;

    expect(filteredSpec.endpoints.length).toBe(spec.stats.getCount);
    expect(filteredSpec.stats.isFiltered).toBe(true);
    expect(filteredSpec.controllers.length).toBeLessThanOrEqual(spec.controllers.length);
  });
});
