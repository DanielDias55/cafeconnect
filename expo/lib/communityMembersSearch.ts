import { useSyncExternalStore } from "react";

import { defaultMemberFilters, defaultMemberSort, type MemberFilters, type MemberSort } from "./communityMembers";

/** The Members page's search text, applied filters and order, shared by the page and its two pop-ups. Kept in memory only. */
interface MembersSearch {
  /** The community the choices belong to; opening another community's members starts afresh. */
  communityId: string;
  query: string;
  filters: MemberFilters;
  sort: MemberSort;
}

let state: MembersSearch = { communityId: "", query: "", filters: defaultMemberFilters, sort: defaultMemberSort };
const listeners = new Set<() => void>();

function set(next: MembersSearch) {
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

export const membersSearch = {
  get,
  open: (communityId: string) => {
    if (state.communityId !== communityId) set({ communityId, query: "", filters: defaultMemberFilters, sort: defaultMemberSort });
  },
  setQuery: (query: string) => set({ ...state, query }),
  setFilters: (filters: MemberFilters) => set({ ...state, filters }),
  setSort: (sort: MemberSort) => set({ ...state, sort }),
  // The order is a preference, not a filter: clearing keeps it.
  clear: () => set({ ...state, query: "", filters: defaultMemberFilters }),
};

export function useMembersSearch(): MembersSearch {
  return useSyncExternalStore(subscribe, get, get);
}
