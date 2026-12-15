import { expect, test } from "bun:test";

import {
  clearPlanPanel, countPlanFilters, defaultPlanFilters, type FilterablePlan, filterPlans, matchesDate, matchesPlan, type PlanContext,
  planResultsLabel, planSize, quickActive, quickLabel, setNearKm, sizeChoices, toggleQuick, nearOptions,
} from "./planFilters";

// Wednesday 16 December 2026, noon.
const now = new Date(2026, 11, 16, 12, 0);
const at = (days: number, hour = 18) => new Date(2026, 11, 16 + days, hour, 0).toISOString();
const ctx: PlanContext = {
  now, friendIds: ["f1"], myInterests: ["Coffee"],
  people: { h1: "Freja Nielsen", f1: "Sofia Lindqvist", x: "Mateo Ruiz" }, communities: { c1: "Student Hiking club" },
};
const plan = (over: Partial<FilterablePlan>): FilterablePlan => ({
  id: "p", title: "Coffee walk", about: "", place: "La Cabra", neighbourhood: "Latin Quarter", startsAt: at(1), interests: ["Coffee"],
  hostId: "h1", spots: 8, attendeeIds: [], joinMode: "open", setting: "indoor", distanceKm: 1, ...over,
});
const none = defaultPlanFilters;

test("group sizes are Small 1–4, Medium 5–10 and Large above 10", () => {
  expect(sizeChoices.map((s) => s.label)).toEqual(["Small (1–4)", "Medium (5–10)", "Large (10+)"]);
  expect([1, 4].map(planSize)).toEqual(["small", "small"]);
  expect([5, 10].map(planSize)).toEqual(["medium", "medium"]);
  expect([11, 40].map(planSize)).toEqual(["large", "large"]);
});

test("Near me can be set to 2, 5 or 10 km and only shows plans within it", () => {
  expect([...nearOptions]).toEqual([2, 5, 10]);
  const far = plan({ distanceKm: 4 });
  expect(matchesPlan(far, "", setNearKm(none, 2), ctx)).toBe(false);
  expect(matchesPlan(far, "", setNearKm(none, 5), ctx)).toBe(true);
  expect(matchesPlan(far, "", { ...setNearKm(none, 5), near: false }, ctx)).toBe(true);
  expect(quickLabel("near", setNearKm(none, 10))).toBe("Near me · 10 km");
});

test("near me or a chosen neighbourhood is enough inside Location", () => {
  const far = plan({ distanceKm: 9, neighbourhood: "Risskov" });
  expect(matchesPlan(far, "", { ...setNearKm(none, 2), neighbourhoods: ["Risskov"] }, ctx)).toBe(true);
  expect(matchesPlan(far, "", { ...none, neighbourhoods: ["Midtbyen"] }, ctx)).toBe(false);
});

test("dates follow the calendar: today, tomorrow, this week to Sunday, the weekend, next week", () => {
  expect(matchesDate(at(0), "today", now)).toBe(true);
  expect(matchesDate(at(1), "today", now)).toBe(false);
  expect(matchesDate(at(1), "tomorrow", now)).toBe(true);
  expect(matchesDate(at(4), "thisWeek", now)).toBe(true); // Sunday
  expect(matchesDate(at(5), "thisWeek", now)).toBe(false); // Monday
  expect(matchesDate(at(3), "weekend", now)).toBe(true); // Saturday
  expect(matchesDate(at(2), "weekend", now)).toBe(false); // Friday
  expect(matchesDate(at(5), "nextWeek", now)).toBe(true);
  expect(matchesDate(at(12), "nextWeek", now)).toBe(false);
});

test("any option inside a section, and every section with a choice", () => {
  const paidOutdoor = plan({ price: 40, setting: "outdoor" });
  expect(matchesPlan(paidOutdoor, "", { ...none, cost: ["free", "paid"] }, ctx)).toBe(true);
  expect(matchesPlan(paidOutdoor, "", { ...none, cost: ["paid"], settings: ["indoor"] }, ctx)).toBe(false);
  expect(matchesPlan(paidOutdoor, "", { ...none, cost: ["paid"], settings: ["outdoor"] }, ctx)).toBe(true);
});

test("joining, organiser, friends going and recommended", () => {
  expect(matchesPlan(plan({ joinMode: "approval" }), "", { ...none, joining: ["open"] }, ctx)).toBe(false);
  expect(matchesPlan(plan({ communityId: "c1" }), "", { ...none, organiser: ["individual"] }, ctx)).toBe(false);
  expect(matchesPlan(plan({}), "", { ...none, organiser: ["individual"] }, ctx)).toBe(true);
  expect(matchesPlan(plan({ attendeeIds: ["x"] }), "", { ...none, friendsGoing: true }, ctx)).toBe(false);
  expect(matchesPlan(plan({ attendeeIds: ["x", "f1"] }), "", { ...none, friendsGoing: true }, ctx)).toBe(true);
  expect(matchesPlan(plan({ interests: ["Hiking"] }), "", { ...none, recommended: true }, ctx)).toBe(false);
});

test("search reads plans, places, activities, communities, hosts and friends who are going", () => {
  const p = plan({ communityId: "c1", attendeeIds: ["f1", "x"] });
  for (const q of ["coffee", "cabra", "latin", "hiking club", "freja", "sofia", "COFFEE walk"]) expect(matchesPlan(p, q, none, ctx)).toBe(true);
  // Mateo is going but is not a friend.
  expect(matchesPlan(p, "mateo", none, ctx)).toBe(false);
});

test("the list holds upcoming plans only, soonest first", () => {
  const list = [plan({ id: "late", startsAt: at(5) }), plan({ id: "past", startsAt: at(-1) }), plan({ id: "soon", startsAt: at(1) })];
  expect(filterPlans(list, "", none, ctx).map((p) => p.id)).toEqual(["soon", "late"]);
});

test("the quick row switches its filter on and off", () => {
  for (const quick of ["today", "thisWeek", "free", "recommended", "near"] as const) {
    const on = toggleQuick(none, quick);
    expect(quickActive(quick, on)).toBe(true);
    expect(quickActive(quick, toggleQuick(on, quick))).toBe(false);
  }
  expect(quickLabel("free", none)).toBe("Free to join");
});

test("the filter button counts panel choices; Clear all keeps Recommended and the chosen distance", () => {
  const some = { ...setNearKm(none, 5), cost: ["free" as const], friendsGoing: true, recommended: true };
  expect(countPlanFilters(some)).toBe(3);
  const cleared = clearPlanPanel(some);
  expect(countPlanFilters(cleared)).toBe(0);
  expect(cleared.recommended).toBe(true);
  expect(cleared.nearKm).toBe(5);
  expect(planResultsLabel(0)).toBe("No matching plans");
  expect(planResultsLabel(1)).toBe("Show 1 plan");
  expect(planResultsLabel(7)).toBe("Show 7 plans");
});
