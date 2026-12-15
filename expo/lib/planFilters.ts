/**
 * Search and filter rules for the Plans page. Pure, so they can be tested without React Native.
 * Inside one section any chosen option is enough; every section with a choice must hold; the search text and the
 * quick filters work together with the panel.
 */
import { isUpcoming, soonestFirst } from "./communityCards";

export type JoinMode = "open" | "approval";
export type PlanSetting = "indoor" | "outdoor";
export type DateChoice = "today" | "tomorrow" | "thisWeek" | "weekend" | "nextWeek";
export type SizeChoice = "small" | "medium" | "large";
export type OrganiserChoice = "community" | "individual";
export type CostChoice = "free" | "paid";
export type NearKm = 2 | 5 | 10;

/** What search and filters read from a plan. */
export interface FilterablePlan {
  id: string;
  title: string;
  about: string;
  place: string;
  neighbourhood: string;
  /** ISO date-time. */
  startsAt: string;
  interests: readonly string[];
  hostId: string;
  communityId?: string;
  /** How many people the plan has room for. */
  spots: number;
  attendeeIds: readonly string[];
  /** Price per person in kroner; a plan without one is free. */
  price?: number;
  joinMode: JoinMode;
  setting: PlanSetting;
  distanceKm: number;
}

export interface PlanFilters {
  activities: string[];
  dates: DateChoice[];
  /** "Near me": only plans within `nearKm`. The distance is kept while it is off. */
  near: boolean;
  nearKm: NearKm;
  neighbourhoods: string[];
  joining: JoinMode[];
  organiser: OrganiserChoice[];
  sizes: SizeChoice[];
  friendsGoing: boolean;
  cost: CostChoice[];
  settings: PlanSetting[];
  /** Only plans that share a topic with the reader's interests; set from the quick row only. */
  recommended: boolean;
}

export const defaultPlanFilters: PlanFilters = {
  activities: [],
  dates: [],
  near: false,
  nearKm: 2,
  neighbourhoods: [],
  joining: [],
  organiser: [],
  sizes: [],
  friendsGoing: false,
  cost: [],
  settings: [],
  recommended: false,
};

export const nearOptions: readonly NearKm[] = [2, 5, 10];
export const dateOptions: readonly { value: DateChoice; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "thisWeek", label: "This week" },
  { value: "weekend", label: "This weekend" },
  { value: "nextWeek", label: "Next week" },
];
export const joiningChoices: readonly { value: JoinMode; label: string }[] = [
  { value: "open", label: "Open to join" },
  { value: "approval", label: "Host approves" },
];
export const organiserChoices: readonly { value: OrganiserChoice; label: string }[] = [
  { value: "community", label: "Community plans" },
  { value: "individual", label: "Individual plans" },
];
/** The user's sizes. A plan for exactly 10 counts as medium; large starts above that. */
export const sizeChoices: readonly { value: SizeChoice; label: string }[] = [
  { value: "small", label: "Small (1–4)" },
  { value: "medium", label: "Medium (5–10)" },
  { value: "large", label: "Large (10+)" },
];
export const costChoices: readonly { value: CostChoice; label: string }[] = [
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
];
export const settingChoices: readonly { value: PlanSetting; label: string }[] = [
  { value: "indoor", label: "Indoor" },
  { value: "outdoor", label: "Outdoor" },
];

/** The shortcuts under the search box. Each switches one filter on and off. */
export type QuickFilter = "today" | "thisWeek" | "free" | "recommended" | "near";
export const quickFilters: readonly QuickFilter[] = ["today", "thisWeek", "free", "recommended", "near"];
export function quickLabel(quick: QuickFilter, filters: PlanFilters): string {
  if (quick === "today") return "Today";
  if (quick === "thisWeek") return "This week";
  if (quick === "free") return "Free to join";
  if (quick === "recommended") return "Recommended";
  return filters.near ? `Near me · ${filters.nearKm} km` : "Near me";
}
export function quickActive(quick: QuickFilter, filters: PlanFilters): boolean {
  if (quick === "today") return filters.dates.includes("today");
  if (quick === "thisWeek") return filters.dates.includes("thisWeek");
  if (quick === "free") return filters.cost.includes("free");
  if (quick === "recommended") return filters.recommended;
  return filters.near;
}
const flip = <T,>(list: readonly T[], value: T): T[] => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
export function toggleQuick(filters: PlanFilters, quick: QuickFilter): PlanFilters {
  if (quick === "today") return { ...filters, dates: flip(filters.dates, "today") };
  if (quick === "thisWeek") return { ...filters, dates: flip(filters.dates, "thisWeek") };
  if (quick === "free") return { ...filters, cost: flip(filters.cost, "free") };
  if (quick === "recommended") return { ...filters, recommended: !filters.recommended };
  return { ...filters, near: !filters.near };
}

type ListKey = "activities" | "dates" | "neighbourhoods" | "joining" | "organiser" | "sizes" | "cost" | "settings";
/** Switches one option of a several-choice section on or off. */
export function togglePlanChoice<K extends ListKey>(filters: PlanFilters, key: K, value: PlanFilters[K][number]): PlanFilters {
  return { ...filters, [key]: flip(filters[key] as readonly PlanFilters[K][number][], value) };
}
/** Choosing a distance also switches "Near me" on. */
export const setNearKm = (filters: PlanFilters, km: NearKm): PlanFilters => ({ ...filters, near: true, nearKm: km });

/** Empties everything the panel holds; "Recommended" belongs to the quick row and the chosen distance is remembered. */
export const clearPlanPanel = (filters: PlanFilters): PlanFilters => ({ ...defaultPlanFilters, recommended: filters.recommended, nearKm: filters.nearKm });

/** How many choices are active in the panel, for the number on the filter button. */
export function countPlanFilters(filters: PlanFilters): number {
  return filters.activities.length + filters.dates.length + filters.neighbourhoods.length + filters.joining.length
    + filters.organiser.length + filters.sizes.length + filters.cost.length + filters.settings.length
    + (filters.near ? 1 : 0) + (filters.friendsGoing ? 1 : 0);
}
/** Whether anything narrows the list: search text, the panel or the quick row. */
export const isSearching = (query: string, filters: PlanFilters): boolean =>
  query.trim() !== "" || countPlanFilters(filters) > 0 || filters.recommended;

const startOfDay = (date: Date): number => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const DAY = 86_400_000;
/** Whole calendar days from `now` to the plan's day: 0 today, 1 tomorrow. */
export const daysAway = (iso: string, now: Date): number => Math.round((startOfDay(new Date(iso)) - startOfDay(now)) / DAY);

/** Weeks run Monday to Sunday. "This week" is today up to Sunday; the weekend is this week's Saturday and Sunday. */
export function matchesDate(iso: string, choice: DateChoice, now: Date): boolean {
  const away = daysAway(iso, now);
  if (away < 0) return false;
  // Monday 0 … Sunday 6.
  const weekday = (now.getDay() + 6) % 7;
  const toSunday = 6 - weekday;
  if (choice === "today") return away === 0;
  if (choice === "tomorrow") return away === 1;
  if (choice === "thisWeek") return away <= toSunday;
  if (choice === "weekend") return away <= toSunday && away >= Math.max(0, toSunday - 1);
  return away > toSunday && away <= toSunday + 7;
}

export function planSize(spots: number): SizeChoice {
  if (spots <= 4) return "small";
  return spots <= 10 ? "medium" : "large";
}
export const friendsGoingCount = (attendeeIds: readonly string[], friendIds: readonly string[]): number =>
  attendeeIds.filter((id) => friendIds.includes(id)).length;
/** A plan is recommended when it shares a topic with the reader's interests. */
export const isRecommended = (interests: readonly string[], mine: readonly string[]): boolean => interests.some((i) => mine.includes(i));

/** What the rules need to know besides the plan itself. */
export interface PlanContext {
  now: Date;
  friendIds: readonly string[];
  myInterests: readonly string[];
  /** Names by id, for the search box: people (hosts and attendees) and communities. */
  people: Readonly<Record<string, string>>;
  communities: Readonly<Record<string, string>>;
}

const fold = (text: string): string => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Every word typed must appear in the plan's title, place, neighbourhood, topics, community, host or a friend who is going. */
export function matchesPlanQuery(plan: FilterablePlan, query: string, ctx: PlanContext): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const friends = plan.attendeeIds.filter((id) => ctx.friendIds.includes(id)).map((id) => ctx.people[id] ?? "");
  const text = fold([
    plan.title, plan.place, plan.neighbourhood, ...plan.interests,
    plan.communityId ? ctx.communities[plan.communityId] ?? "" : "", ctx.people[plan.hostId] ?? "", ...friends,
  ].join(" "));
  return words.every((word) => text.includes(word));
}

const anyOf = <T,>(chosen: readonly T[], test: (value: T) => boolean): boolean => chosen.length === 0 || chosen.some(test);

export function matchesPlan(plan: FilterablePlan, query: string, filters: PlanFilters, ctx: PlanContext): boolean {
  if (!matchesPlanQuery(plan, query, ctx)) return false;
  if (!anyOf(filters.activities, (a) => plan.interests.includes(a))) return false;
  if (!anyOf(filters.dates, (d) => matchesDate(plan.startsAt, d, ctx.now))) return false;
  // Location is one section: near enough, or in one of the chosen neighbourhoods.
  if (filters.near || filters.neighbourhoods.length > 0) {
    const near = filters.near && plan.distanceKm <= filters.nearKm;
    if (!near && !filters.neighbourhoods.includes(plan.neighbourhood)) return false;
  }
  if (!anyOf(filters.joining, (j) => plan.joinMode === j)) return false;
  if (!anyOf(filters.organiser, (o) => (o === "community") === (plan.communityId !== undefined))) return false;
  if (!anyOf(filters.sizes, (s) => planSize(plan.spots) === s)) return false;
  if (filters.friendsGoing && friendsGoingCount(plan.attendeeIds, ctx.friendIds) === 0) return false;
  if (!anyOf(filters.cost, (c) => (c === "free") === (plan.price === undefined || plan.price === 0))) return false;
  if (!anyOf(filters.settings, (s) => plan.setting === s)) return false;
  if (filters.recommended && !isRecommended(plan.interests, ctx.myInterests)) return false;
  return true;
}

/** Upcoming plans that match, soonest first. */
export function filterPlans<T extends FilterablePlan>(plans: readonly T[], query: string, filters: PlanFilters, ctx: PlanContext): T[] {
  return soonestFirst(plans.filter((plan) => isUpcoming(plan, ctx.now.getTime()) && matchesPlan(plan, query, filters, ctx)));
}

/** The label of the panel's confirm button for the number of plans its draft would show. */
export function planResultsLabel(count: number): string {
  if (count === 0) return "No matching plans";
  return count === 1 ? "Show 1 plan" : `Show ${count} plans`;
}
