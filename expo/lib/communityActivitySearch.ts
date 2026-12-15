import { useSyncExternalStore } from "react";

import { type ActivityFilters, type ActivitySort, defaultActivityFilters, defaultActivitySort } from "./communityActivity";

/** The Activity page's search text, applied filters and order, shared by the page and its two pop-ups. Kept in memory only. */
interface ActivitySearch {
  /** The community the choices belong to; opening another community's activity starts afresh. */
  communityId: string;
  query: string;
  filters: ActivityFilters;
  sort: ActivitySort;
}

let state: ActivitySearch = { communityId: "", query: "", filters: defaultActivityFilters, sort: defaultActivitySort };
const listeners = new Set<() => void>();

function set(next: ActivitySearch) {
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

export const activitySearch = {
  get,
  open: (communityId: string) => {
    if (state.communityId !== communityId) set({ communityId, query: "", filters: defaultActivityFilters, sort: defaultActivitySort });
  },
  setQuery: (query: string) => set({ ...state, query }),
  setFilters: (filters: ActivityFilters) => set({ ...state, filters }),
  setSort: (sort: ActivitySort) => set({ ...state, sort }),
  // The order is a preference, not a filter: clearing keeps it.
  clear: () => set({ ...state, query: "", filters: defaultActivityFilters }),
};

export function useActivitySearch(): ActivitySearch {
  return useSyncExternalStore(subscribe, get, get);
}
