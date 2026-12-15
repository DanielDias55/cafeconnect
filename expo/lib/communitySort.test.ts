import { expect, test } from "bun:test";
import { communitySorts, defaultSort, isCommunitySort, sortCommunities, sortLabel } from "./communitySort";

const list = [
  { id: "a", distanceKm: 3, memberCount: 10 },
  { id: "b", distanceKm: 1, memberCount: 50 },
  { id: "c", distanceKm: 2, memberCount: 50 },
  { id: "d", distanceKm: 1, memberCount: 5 },
];
const now = Date.parse("2026-12-09T10:00:00Z");
const context = {
  pickIds: ["c", "a"],
  now,
  plans: [
    { communityId: "a", startsAt: "2026-12-20T10:00:00Z" },
    { communityId: "a", startsAt: "2026-12-11T10:00:00Z" },
    { communityId: "c", startsAt: "2026-12-10T10:00:00Z" },
    { communityId: "b", startsAt: "2026-12-01T10:00:00Z" },
    { startsAt: "2026-12-09T12:00:00Z" },
  ],
};
const ids = (sort: Parameters<typeof sortCommunities>[1]) => sortCommunities(list, sort, context).map((c) => c.id);

test("the list starts with the member's picks, and that is the first choice offered", () => {
  expect(defaultSort).toBe("picks");
  expect(communitySorts[0].value).toBe("picks");
  expect(ids("picks")).toEqual(["c", "a", "b", "d"]);
});

test("nearest first orders by distance, and equal distances keep their order", () => {
  expect(ids("nearest")).toEqual(["b", "d", "c", "a"]);
});

test("most members puts the largest first, and equal sizes keep their order", () => {
  expect(ids("members")).toEqual(["b", "c", "a", "d"]);
});

test("next plan soonest uses each community's earliest future plan; past plans do not count and none goes last", () => {
  expect(ids("nextPlan")).toEqual(["c", "a", "b", "d"]);
});

test("sorting never changes the list it was given", () => {
  ids("members");
  expect(list.map((c) => c.id)).toEqual(["a", "b", "c", "d"]);
});

test("every order has a short name, and unknown values are refused", () => {
  for (const sort of communitySorts) expect(sortLabel(sort.value)).toBe(sort.label);
  expect(isCommunitySort("nearest")).toBe(true);
  expect(isCommunitySort("newest")).toBe(false);
});
