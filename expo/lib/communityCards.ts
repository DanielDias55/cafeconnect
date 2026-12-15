/** Pure card rules: meaningful organiser attributes and the earliest future activity only. */
export interface CardPlan { communityId?: string; startsAt: string }
/** A plan is upcoming until its start time has passed; one rule for the cards, the community page and the Plans page. */
export const isUpcoming = (plan: { startsAt: string }, now: number): boolean => Date.parse(plan.startsAt) > now;
/** Soonest first, without changing the list it was given. */
export const soonestFirst = <T extends { startsAt: string }>(plans: readonly T[]): T[] =>
  [...plans].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
export function upcomingPlan<T extends CardPlan>(plans: readonly T[], communityId: string, now: number): T | undefined {
  return soonestFirst(plans.filter((plan) => plan.communityId === communityId && isUpcoming(plan, now)))[0];
}
export function cardBadges(badges: readonly string[], atmosphere: readonly string[], member: boolean): string[] {
  const status = member ? ["Member", ...badges.filter((badge) => badge !== "Open to join" && badge !== "Member")] : [...badges];
  if (atmosphere.includes("First-timer friendly")) return [status[0] ?? "First-timer friendly", "First-timer friendly"].filter((v, i, a) => a.indexOf(v) === i);
  return status.slice(0, 2);
}
/** Membership decides where a community is listed: Discover holds only communities the member can still join. */
export interface Joinable { memberIds?: readonly string[] }
export const isMember = (community: Joinable, memberId: string): boolean => community.memberIds?.includes(memberId) ?? false;
export function splitByMembership<T extends Joinable>(list: readonly T[], memberId: string): { joined: T[]; discover: T[] } {
  return { joined: list.filter((c) => isMember(c, memberId)), discover: list.filter((c) => !isMember(c, memberId)) };
}
/** A community's location is shown only to its members. */
export const HIDDEN_LOCATION = "Hidden until accepted";
export const locationLabel = (neighbourhood: string, member: boolean): string => (member ? neighbourhood : HIDDEN_LOCATION);

/** The whole list with the picked communities first, in pick order; the rest keep their order and nothing is dropped or repeated. */
export function picksFirst<T extends { id: string }>(all: readonly T[], pickIds: readonly string[]): T[] {
  const picked = [...new Set(pickIds)].flatMap((id) => all.find((item) => item.id === id) ?? []);
  return [...picked, ...all.filter((item) => !picked.includes(item))];
}
