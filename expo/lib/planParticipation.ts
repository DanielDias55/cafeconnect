import { useSyncExternalStore } from "react";

import {
  confirmJoin, type JoinablePlan, leavePlan, noPlanParticipation, type PlanParticipation, savePlan, toggleInterested, unsavePlan, withdrawPlanRequest,
} from "./planDetail";

/** Joined, requested, interested and saved plans, shared by the Plans list, the plan page and its pop-ups. Kept in memory only. */
let state: PlanParticipation = noPlanParticipation;
const listeners = new Set<() => void>();

function set(next: PlanParticipation) {
  if (next === state) return;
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

export const planParticipation = {
  get,
  /** Joins an open plan, or records a request for a host-approved one. */
  confirmJoin: (plan: JoinablePlan, memberId: string) => set(confirmJoin(plan, memberId, state, Date.now())),
  leave: (plan: JoinablePlan, memberId: string) => set(leavePlan(plan, memberId, state)),
  withdraw: (planId: string) => set(withdrawPlanRequest(planId, state)),
  toggleInterested: (planId: string) => set(toggleInterested(planId, state)),
  save: (planId: string) => set(savePlan(planId, state)),
  unsave: (planId: string) => set(unsavePlan(planId, state)),
};

export function usePlanParticipation(): PlanParticipation {
  return useSyncExternalStore(subscribe, get, get);
}
