import { useSyncExternalStore } from "react";

import { noParticipation, type Participation, removeSaved, toggleId, toggleRequest, withdrawRequest } from "./communityDetail";
import type { Joinable } from "./communityCards";

/** Join requests, saved communities and new-plan notices, shared by the cards and the detail page. Kept in memory only. */
let state: Participation = noParticipation;
const listeners = new Set<() => void>();

function set(next: Participation) {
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

export const communityMembership = {
  get,
  toggleRequest: (community: Joinable & { id: string }, memberId: string) => set(toggleRequest(community, memberId, state)),
  toggleSaved: (id: string) => set({ ...state, saved: toggleId(state.saved, id) }),
  /** Takes a sent request back; does nothing when none was sent. */
  withdraw: (community: Joinable & { id: string }, memberId: string) => set(withdrawRequest(community, memberId, state)),
  /** Removes a save, and the notices that came with it for someone who is not a member. */
  unsave: (id: string, member: boolean) => set(removeSaved(id, state, member)),
  /** Switches new-plan notices on; does nothing when they already are. */
  notify: (id: string) => set(state.notified.includes(id) ? state : { ...state, notified: [...state.notified, id] }),
  toggleNotified: (id: string) => set({ ...state, notified: toggleId(state.notified, id) }),
};

export function useCommunityMembership(): Participation {
  return useSyncExternalStore(subscribe, get, get);
}
