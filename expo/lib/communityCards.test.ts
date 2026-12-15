import { expect, test } from "bun:test";
import { cardBadges, locationLabel, picksFirst, splitByMembership, upcomingPlan } from "./communityCards";

test("the card shows the earliest future plan for its community, not past or unrelated plans", () => {
  const plans = [
    { communityId: "a", startsAt: "2026-12-12T10:00:00Z", id: "later" },
    { communityId: "b", startsAt: "2026-12-10T10:00:00Z", id: "other" },
    { communityId: "a", startsAt: "2026-12-08T10:00:00Z", id: "past" },
    { communityId: "a", startsAt: "2026-12-11T10:00:00Z", id: "next" },
  ];
  expect(upcomingPlan(plans, "a", Date.parse("2026-12-09T10:00:00Z"))?.id).toBe("next");
  expect(upcomingPlan(plans, "missing", Date.parse("2026-12-09T10:00:00Z"))).toBeUndefined();
});
test("membership replaces Open to join and first-timer reassurance uses organiser data", () => {
  expect(cardBadges(["Open to join", "Recurring plans"], ["First-timer friendly"], true)).toEqual(["Member", "First-timer friendly"]);
  expect(cardBadges(["New!", "Private community"], ["Beginners"], false)).toEqual(["New!", "Private community"]);
  expect(cardBadges(["Open to join", "Recurring plans", "New!"], [], false)).toHaveLength(2);
});
test("joined communities are listed under My communities only, never in Discover", () => {
  const list = [{ id: "a", memberIds: ["me"] }, { id: "b", memberIds: ["other"] }, { id: "c" }];
  const { joined, discover } = splitByMembership(list, "me");
  expect(joined.map((c) => c.id)).toEqual(["a"]);
  expect(discover.map((c) => c.id)).toEqual(["b", "c"]);
});
test("the location is hidden until the member is accepted into the community", () => {
  expect(locationLabel("Midtbyen", false)).toBe("Hidden until accepted");
  expect(locationLabel("Midtbyen", true)).toBe("Midtbyen");
});

test("the Communities list shows every community, the picks first in pick order", () => {
  const all = [{ id: "c1" }, { id: "c2" }, { id: "c3" }, { id: "c4" }];
  expect(picksFirst(all, ["c3", "c2"]).map((c) => c.id)).toEqual(["c3", "c2", "c1", "c4"]);
  // A pick that is not listed (already joined) is skipped, and nothing is repeated.
  expect(picksFirst(all, ["c9", "c1", "c1"]).map((c) => c.id)).toEqual(["c1", "c2", "c3", "c4"]);
  expect(picksFirst(all, []).map((c) => c.id)).toEqual(["c1", "c2", "c3", "c4"]);
});
