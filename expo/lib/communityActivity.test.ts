import { expect, test } from "bun:test";
import {
  activitySections, activitySummary, countActivityFilters, defaultActivityFilters, defaultActivitySort, filterPosts, inTimeframe,
  postResultsLabel, postResultsTitle, sortPosts,
} from "./communityActivity";

const now = new Date(2026, 11, 12, 12);
const on = (month: number, day: number) => new Date(2026, month - 1, day, 10).toISOString();
const posts = [
  { id: "walk", kind: "announcement" as const, text: "City walk for new exchange students", tag: "#citywalk", views: 96, postedAt: on(12, 11), author: "Mads Kjær" },
  { id: "rules", kind: "announcement" as const, text: "How we do things here", pinned: true, views: 388, postedAt: on(10, 28), author: "Freja Østergaard" },
  { id: "lamp", kind: "memberPost" as const, text: "Spare desk lamp to give away", views: 47, postedAt: on(12, 2), author: "Aiko Tanaka" },
  { id: "bikes", kind: "announcement" as const, text: "Second-hand bike market", tag: "#bikes", views: 156, postedAt: on(11, 29), author: "Mads Kjær" },
];
const ids = (list: { id: string }[]) => list.map((post) => post.id);

test("search looks at the words, the label and who shared the post", () => {
  expect(ids(filterPosts(posts, "exchange", defaultActivityFilters, now))).toEqual(["walk"]);
  expect(ids(filterPosts(posts, "#bikes", defaultActivityFilters, now))).toEqual(["bikes"]);
  expect(ids(filterPosts(posts, "kjaer", defaultActivityFilters, now))).toEqual(["walk", "bikes"]);
  expect(ids(filterPosts(posts, "  ", defaultActivityFilters, now))).toEqual(ids(posts));
});

test("the author filter separates organisers' announcements from members' posts", () => {
  expect(ids(filterPosts(posts, "", { author: "organisers", time: "any" }, now))).toEqual(["walk", "rules", "bikes"]);
  expect(ids(filterPosts(posts, "", { author: "members", time: "any" }, now))).toEqual(["lamp"]);
});

test("the timeframe is the past 7 days, this calendar month, or anything before it", () => {
  expect(ids(filterPosts(posts, "", { author: "all", time: "week" }, now))).toEqual(["walk"]);
  expect(ids(filterPosts(posts, "", { author: "all", time: "month" }, now))).toEqual(["walk", "lamp"]);
  expect(ids(filterPosts(posts, "", { author: "all", time: "older" }, now))).toEqual(["rules", "bikes"]);
  expect(inTimeframe(new Date(2026, 11, 5, 12).toISOString(), "week", now)).toBe(true);
  expect(inTimeframe(new Date(2026, 11, 5, 11).toISOString(), "week", now)).toBe(false);
  expect(inTimeframe(new Date(2026, 11, 1, 0).toISOString(), "month", now)).toBe(true);
});

test("both filters must hold, and each one in use counts once", () => {
  expect(ids(filterPosts(posts, "", { author: "organisers", time: "month" }, now))).toEqual(["walk"]);
  expect(countActivityFilters(defaultActivityFilters)).toBe(0);
  expect(countActivityFilters({ author: "members", time: "older" })).toBe(2);
});

test("posts sort newest first by default, by views, or oldest first, leaving the given list alone", () => {
  expect(defaultActivitySort).toBe("newest");
  expect(ids(sortPosts(posts, "newest"))).toEqual(["walk", "lamp", "bikes", "rules"]);
  expect(ids(sortPosts(posts, "views"))).toEqual(["rules", "bikes", "walk", "lamp"]);
  expect(ids(sortPosts(posts, "oldest"))).toEqual(["rules", "bikes", "lamp", "walk"]);
  expect(ids(posts)).toEqual(["walk", "rules", "lamp", "bikes"]);
});

test("pinned posts come apart from the rest, each in the order given", () => {
  const { pinned, rest } = activitySections(sortPosts(posts, "newest"));
  expect(ids(pinned)).toEqual(["rules"]);
  expect(ids(rest)).toEqual(["walk", "lamp", "bikes"]);
});

test("the summary and result wording count what is listed", () => {
  expect(activitySummary(7, 2)).toBe("7 public posts · 2 private posts");
  expect(activitySummary(1, 1)).toBe("1 public post · 1 private post");
  expect(activitySummary(6, 0)).toBe("6 public posts · 0 private posts");
  expect(postResultsTitle(0)).toBe("No posts found");
  expect(postResultsTitle(2)).toBe("2 posts found");
  expect(postResultsLabel(1)).toBe("Show 1 post");
  expect(postResultsLabel(0)).toBe("No matching posts");
});
