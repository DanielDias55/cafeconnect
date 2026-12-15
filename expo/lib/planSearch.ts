import { useSyncExternalStore } from "react";

import { defaultPlanFilters, type PlanFilters } from "./planFilters";

/** The Plans page's search text and applied filters, shared by the page and its filter panel. Kept in memory only. */
interface PlanSearch {
  query: string;
  filters: PlanFilters;
}

let state: PlanSearch = { query: "", filters: defaultPlanFilters };
const listeners = new Set<() => void>();

function set(next: PlanSearch) {
  state = next;
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
const get = () => state;

export const planSearch = {
  get,
  setQuery: (query: string) => set({ ...state, query }),
  setFilters: (filters: PlanFilters) => set({ ...state, filters }),
  clear: () => set({ query: "", filters: { ...defaultPlanFilters, nearKm: state.filters.nearKm } }),
};

export function usePlanSearch(): PlanSearch {
  return useSyncExternalStore(subscribe, get, get);
}
