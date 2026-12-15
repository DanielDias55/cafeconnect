import { communities, type Community, currentMemberId, friendIds, type Member, members, type Plan, plans } from "@/data/demo";

import type { PlanContext } from "./planFilters";

/** Looks things up in the demo content for the Plans pages; the rules themselves stay in the pure modules. */
export const person = (id: string): Member | undefined => members.find((m) => m.id === id);
export const communityOf = (plan: Plan): Community | undefined => (plan.communityId ? communities.find((c) => c.id === plan.communityId) : undefined);
export const planById = (id: string | undefined): Plan | undefined => plans.find((p) => p.id === id);

const people = Object.fromEntries(members.map((m) => [m.id, m.name]));
const communityNames = Object.fromEntries(communities.map((c) => [c.id, c.name]));

export function planContext(now: Date = new Date()): PlanContext {
  return { now, friendIds, myInterests: person(currentMemberId)?.interests ?? [], people, communities: communityNames };
}
