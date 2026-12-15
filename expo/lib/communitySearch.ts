import { useSyncExternalStore } from "react";

import { type CommunityFilters, defaultFilters } from "./communityFilters";
import { type CommunitySort, defaultSort } from "./communitySort";

/** The Communities page's search text, applied filters and list order, shared by the page and its filter sheet. Kept in memory only. */
interface CommunitySearch {
  query: string;
  filters: CommunityFilters;
  sort: CommunitySort;
}

let state: CommunitySearch = { query: "", filters: defaultFilters, sort: defaultSort };
const listeners = new Set<() => void>();

function set(next: CommunitySearch) {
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

export const communitySearch = {
  get,
  setQuery: (query: string) => set({ ...state, query }),
  setFilters: (filters: CommunityFilters) => set({ ...state, filters }),
  setSort: (sort: CommunitySort) => set({ ...state, sort }),
  // The list order is a preference, not a filter: clearing the search keeps it.
  clear: () => set({ ...state, query: "", filters: defaultFilters }),
};

export function useCommunitySearch(): CommunitySearch {
  return useSyncExternalStore(subscribe, get, get);
}
