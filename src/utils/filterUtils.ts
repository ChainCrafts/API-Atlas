import type { ApiSpecification, ApiEndpoint, FilterState, ApiSpecStats, ApiController } from '../types';

/**
 * Filter endpoints based on searchQuery, selectedMethod, selectedController, and showDeprecatedOnly flag.
 */
export function filterEndpoints(endpoints: ApiEndpoint[], filters: FilterState): ApiEndpoint[] {
  const query = filters.searchQuery.trim().toLowerCase();

  return endpoints.filter((ep) => {
    if (filters.showDeprecatedOnly && !ep.deprecated) {
      return false;
    }

    if (filters.selectedMethod !== 'ALL' && ep.method !== filters.selectedMethod) {
      return false;
    }

    if (filters.selectedController !== 'ALL') {
      const isMatchingController =
        ep.controller.toLowerCase() === filters.selectedController.toLowerCase() ||
        ep.tags.some((t) => t.toLowerCase() === filters.selectedController.toLowerCase());

      if (!isMatchingController) return false;
    }

    if (query) {
      const matchPath = ep.path.toLowerCase().includes(query);
      const matchSummary = ep.summary.toLowerCase().includes(query);
      const matchDesc = ep.description ? ep.description.toLowerCase().includes(query) : false;
      const matchOpId = ep.operationId ? ep.operationId.toLowerCase().includes(query) : false;
      const matchTags = ep.tags.some((t) => t.toLowerCase().includes(query));

      if (!matchPath && !matchSummary && !matchDesc && !matchOpId && !matchTags) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Compute statistics for a given list of endpoints.
 */
export function computeStats(
  filteredEndpoints: ApiEndpoint[],
  unfilteredEndpointsCount: number
): ApiSpecStats {
  let getCount = 0;
  let postCount = 0;
  let otherCount = 0;
  let deprecatedCount = 0;

  const activeControllers = new Set<string>();

  filteredEndpoints.forEach((ep) => {
    if (ep.method === 'GET') getCount++;
    else if (ep.method === 'POST') postCount++;
    else otherCount++;

    if (ep.deprecated) deprecatedCount++;
    activeControllers.add(ep.controller);
  });

  const isFiltered = filteredEndpoints.length < unfilteredEndpointsCount;

  return {
    totalEndpoints: filteredEndpoints.length,
    controllersCount: activeControllers.size,
    getCount,
    postCount,
    otherCount,
    deprecatedCount,
    isFiltered,
    unfilteredTotal: unfilteredEndpointsCount,
  };
}

/**
 * Derives a filtered ApiSpecification object with updated controllers & endpoints.
 */
export function getFilteredSpecification(
  spec: ApiSpecification | null,
  filters: FilterState
): ApiSpecification | null {
  if (!spec) return null;

  const filtered = filterEndpoints(spec.endpoints, filters);

  const controllerMap = new Map<string, ApiController>();

  filtered.forEach((ep) => {
    if (!controllerMap.has(ep.controller)) {
      controllerMap.set(ep.controller, {
        name: ep.controller,
        endpoints: [],
        endpointCount: 0,
      });
    }
    const ctrl = controllerMap.get(ep.controller)!;
    ctrl.endpoints.push(ep);
    ctrl.endpointCount++;
  });

  const controllers = Array.from(controllerMap.values());
  const stats = computeStats(filtered, spec.endpoints.length);

  return {
    ...spec,
    controllers,
    endpoints: filtered,
    stats,
  };
}
