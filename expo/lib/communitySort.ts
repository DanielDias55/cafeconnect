import { isUpcoming, picksFirst } from "./communityCards";

/** The orders the Communities list can be put in. The first is the default. */
export const communitySorts = [
  { value: "picks", label: "Best match", hint: "Communities that match your interests and preferences." },
  { value: "nearest", label: "Closest to you", hint: "Communities nearest to your location." },
  { value: "nextPlan", label: "Meeting soonest", hint: "Communities with the nearest upcoming activity." },
  { value: "members", label: "Most members", hint: "Communities with the largest memberships." },
] as const;

export type CommunitySort = (typeof communitySorts)[number]["value"];
export const defaultSort: CommunitySort = "picks";

export const isCommunitySort = (value: unknown): value is CommunitySort => communitySorts.some((sort) => sort.value === value);
export const sortLabel = (sort: CommunitySort): string => communitySorts.find((choice) => choice.value === sort)?.label ?? communitySorts[0].label;

interface Sortable {
  id: string;
  distanceKm: number;
  memberCount: number;
}

export interface SortContext {
  /** The member's picks, in the order they lead the list. */
  pickIds: readonly string[];
  plans: readonly { communityId?: string; startsAt: string }[];
  now: number;
}

/**
 * Puts communities in the chosen order without changing the list it was given. Communities that tie keep the
 * order they came in, and under "Meeting soonest" a community with nothing coming up goes last.
 */
export function sortCommunities<T extends Sortable>(list: readonly T[], sort: CommunitySort, context: SortContext): T[] {
  if (sort === "picks") return picksFirst(list, context.pickIds);
  if (sort === "nearest") return [...list].sort((a, b) => a.distanceKm - b.distanceKm);
  if (sort === "members") return [...list].sort((a, b) => b.memberCount - a.memberCount);
  const next = (id: string): number =>
    Math.min(
      Infinity,
      ...context.plans.filter((plan) => plan.communityId === id && isUpcoming(plan, context.now)).map((plan) => Date.parse(plan.startsAt)),
    );
  const soonest = new Map(list.map((community) => [community.id, next(community.id)]));
  return [...list].sort((a, b) => {
    const x = soonest.get(a.id) ?? Infinity;
    const y = soonest.get(b.id) ?? Infinity;
    return x === y ? 0 : x - y;
  });
}
