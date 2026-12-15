/**
 * The rules of a community's Activity page: search, filters, order, and the split between pinned posts and the rest.
 * Pure, so they can be tested without React Native.
 */
import { fold } from "./communityMembers";

export interface ActivityItem {
  id: string;
  kind: "announcement" | "memberPost";
  text: string;
  tag?: string;
  pinned?: boolean;
  views: number;
  /** ISO date-time. */
  postedAt: string;
  /** The name of the person who shared it, for search. */
  author: string;
}

/** Who shared it: organisers share announcements, members share member posts. One choice at a time. */
export const authorChoices = [
  { value: "all", label: "All posts" },
  { value: "organisers", label: "Organisers only" },
  { value: "members", label: "Members" },
] as const;
export type AuthorFilter = (typeof authorChoices)[number]["value"];

/** When it was shared. One choice at a time. */
export const timeChoices = [
  { value: "any", label: "Any time" },
  { value: "week", label: "Past 7 days" },
  { value: "month", label: "This month" },
  { value: "older", label: "Older" },
] as const;
export type TimeFilter = (typeof timeChoices)[number]["value"];

export interface ActivityFilters { author: AuthorFilter; time: TimeFilter }
export const defaultActivityFilters: ActivityFilters = { author: "all", time: "any" };

export const countActivityFilters = (filters: ActivityFilters): number =>
  (filters.author === "all" ? 0 : 1) + (filters.time === "any" ? 0 : 1);

const DAY = 86_400_000;

/** "Past 7 days" counts back from now; "This month" is the calendar month of now; "Older" is everything before that month. */
export function inTimeframe(postedAt: string, time: TimeFilter, now: Date): boolean {
  if (time === "any") return true;
  const at = Date.parse(postedAt);
  if (time === "week") return now.getTime() - at <= 7 * DAY;
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  return time === "month" ? at >= monthStart : at < monthStart;
}

/** Search looks at the words, the label and who shared it; both filters must hold. */
export function matchesPost(post: ActivityItem, query: string, filters: ActivityFilters, now: Date): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const text = fold([post.text, post.tag ?? "", post.author].join(" "));
  if (!words.every((word) => text.includes(word))) return false;
  if (filters.author === "organisers" && post.kind !== "announcement") return false;
  if (filters.author === "members" && post.kind !== "memberPost") return false;
  return inTimeframe(post.postedAt, filters.time, now);
}

export const filterPosts = <P extends ActivityItem>(posts: readonly P[], query: string, filters: ActivityFilters, now: Date): P[] =>
  posts.filter((post) => matchesPost(post, query, filters, now));

/** The orders the posts can be put in. The first is the default. */
export const activitySorts = [
  { value: "newest", label: "Newest first", hint: "The latest posts at the top." },
  { value: "views", label: "Most viewed", hint: "The posts most people have seen." },
  { value: "oldest", label: "Oldest first", hint: "From the beginning, in the order things happened." },
] as const;
export type ActivitySort = (typeof activitySorts)[number]["value"];
export const defaultActivitySort: ActivitySort = "newest";
export const activitySortLabel = (sort: ActivitySort): string => activitySorts.find((choice) => choice.value === sort)?.label ?? activitySorts[0].label;

/** Puts posts in the chosen order without changing the list it was given; posts that tie keep the order they came in. */
export function sortPosts<P extends ActivityItem>(posts: readonly P[], sort: ActivitySort): P[] {
  const at = (post: P) => Date.parse(post.postedAt);
  if (sort === "views") return [...posts].sort((a, b) => b.views - a.views);
  if (sort === "oldest") return [...posts].sort((a, b) => at(a) - at(b));
  return [...posts].sort((a, b) => at(b) - at(a));
}

/** The page's two groups: what the organisers pinned, then everything else. Each keeps the order it was given. */
export function activitySections<P extends ActivityItem>(posts: readonly P[]): { pinned: P[]; rest: P[] } {
  return { pinned: posts.filter((post) => post.pinned), rest: posts.filter((post) => !post.pinned) };
}

/** The line under the page title: how many of the community's posts are public and how many are private (members only), and nothing else. */
export function activitySummary(publicCount: number, privateCount: number): string {
  const posts = (count: number, kind: string) => `${count} ${kind} ${count === 1 ? "post" : "posts"}`;
  return `${posts(publicCount, "public")} · ${posts(privateCount, "private")}`;
}

/** The heading over the list while a search or filter is active. */
export function postResultsTitle(count: number): string {
  if (count === 0) return "No posts found";
  return count === 1 ? "1 post found" : `${count} posts found`;
}

/** The confirm button of the filter panel, for the number of posts its draft would show. */
export function postResultsLabel(count: number): string {
  if (count === 0) return "No matching posts";
  return count === 1 ? "Show 1 post" : `Show ${count} posts`;
}
