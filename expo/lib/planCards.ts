/** Pure rules for what a plan card and the Plans list show: day grouping, room left, cost and friends. */
import { daysAway } from "./planFilters";

const DATE = "en-GB";

/** "Today", "Tomorrow" or the day itself ("Sat 19 Dec"), by calendar day. */
export function dayLabel(iso: string, now: Date): string {
  const away = daysAway(iso, now);
  if (away === 0) return "Today";
  if (away === 1) return "Tomorrow";
  return shortDate(iso);
}
/** "Sat 19 Dec". */
export const shortDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(DATE, { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
export const timeOfDay = (iso: string): string => new Date(iso).toLocaleTimeString(DATE, { hour: "2-digit", minute: "2-digit" });
/**
 * The line beside a card's calendar icon. A card with a picture already carries the day on it, so the line gives the
 * weekday and time; a card without one gives the whole date.
 */
export function cardWhen(iso: string, hasPicture: boolean): string {
  const date = new Date(iso);
  const weekday = date.toLocaleDateString(DATE, { weekday: "long" });
  if (hasPicture) return `${weekday} · ${timeOfDay(iso)}`;
  return `${weekday} ${date.toLocaleDateString(DATE, { day: "numeric" })} ${date.toLocaleDateString(DATE, { month: "short" })} · ${timeOfDay(iso)}`;
}
/** The day and month shown on a card's picture. */
export function dateParts(iso: string): { weekday: string; day: string; month: string } {
  const date = new Date(iso);
  return {
    weekday: date.toLocaleDateString(DATE, { weekday: "short" }),
    day: date.toLocaleDateString(DATE, { day: "numeric" }),
    month: date.toLocaleDateString(DATE, { month: "short" }),
  };
}

export type FeedRow<T> = { kind: "day"; key: string; label: string; date?: string } | { kind: "plan"; key: string; plan: T };
/** The list as rows: a day heading, then that day's plans. `plans` must already be in time order. */
export function groupByDay<T extends { id: string; startsAt: string }>(plans: readonly T[], now: Date): FeedRow<T>[] {
  const rows: FeedRow<T>[] = [];
  let last: number | undefined;
  for (const plan of plans) {
    const away = daysAway(plan.startsAt, now);
    if (away !== last) {
      last = away;
      // Today and Tomorrow also say which day that is; a dated heading needs nothing more.
      rows.push({ kind: "day", key: `day-${away}`, label: dayLabel(plan.startsAt, now), date: away <= 1 ? shortDate(plan.startsAt) : undefined });
    }
    rows.push({ kind: "plan", key: plan.id, plan });
  }
  return rows;
}

export const spotsLeft = (spots: number, going: number): number => Math.max(0, spots - going);
export function spotsLabel(spots: number, going: number): string {
  const left = spotsLeft(spots, going);
  if (left === 0) return "Full";
  return left === 1 ? "1 spot left" : `${left} spots left`;
}
/** Plans may cost money, shown only as information: nothing is paid in the app. */
export const costLabel = (price: number | undefined): string => (price === undefined || price === 0 ? "Free" : `${price} kr`);
export function friendsLabel(count: number): string | undefined {
  if (count <= 0) return undefined;
  return count === 1 ? "1 friend going" : `${count} friends going`;
}
export function goingLabel(count: number): string {
  if (count === 0) return "Be the first to join";
  return count === 1 ? "1 person going" : `${count} people going`;
}

/**
 * The reader's own relation to a plan, shown as one badge in the card's top corner and never among the topic labels.
 * Going outranks a request, which outranks Interested; nothing is shown otherwise.
 */
export interface OwnStatus { label: "Going" | "Requested" | "Interested"; icon: "check" | "clock" | "star"; strong: boolean }
export function ownStatus(status: string, interested: boolean): OwnStatus | undefined {
  if (status === "going") return { label: "Going", icon: "check", strong: true };
  if (status === "requested") return { label: "Requested", icon: "clock", strong: false };
  return interested ? { label: "Interested", icon: "star", strong: false } : undefined;
}
