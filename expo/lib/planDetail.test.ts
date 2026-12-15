import { expect, test } from "bun:test";

import { costLabel, dayLabel, friendsLabel, goingLabel, groupByDay, spotsLabel } from "./planCards";
import {
  attendeeRow, attendees, capacityLabel, chatLabel, chatNote, confirmJoin, hostStats, isMine, type JoinablePlan, leavePlan, noPlanParticipation as none, pinnedPlanLine, planJoinLabel, planStatus,
  savePlan, toggleInterested, unsavePlan, withdrawPlanRequest,
} from "./planDetail";

const now = new Date(2026, 11, 16, 12, 0);
const at = (days: number) => new Date(2026, 11, 16 + days, 18, 0).toISOString();
const plan = (over: Partial<JoinablePlan> = {}): JoinablePlan => ({ id: "p", startsAt: at(1), spots: 3, attendeeIds: ["a"], joinMode: "open", ...over });
const t = now.getTime();

test("an open plan is joined straight away and the button becomes Leave plan", () => {
  const p = plan();
  expect(planJoinLabel(planStatus(p, "me", none, t), "open")).toBe("Join");
  const joined = confirmJoin(p, "me", none, t);
  expect(planStatus(p, "me", joined, t)).toBe("going");
  expect(attendees(p, "me", joined)).toEqual(["a", "me"]);
  expect(planJoinLabel("going", "open")).toBe("Leave plan");
});

test("a host-approved plan only records a request, which can be withdrawn", () => {
  const p = plan({ joinMode: "approval" });
  expect(planJoinLabel("none", "approval")).toBe("Request to join");
  const asked = confirmJoin(p, "me", none, t);
  expect(planStatus(p, "me", asked, t)).toBe("requested");
  expect(attendees(p, "me", asked)).toEqual(["a"]);
  expect(planJoinLabel("requested", "approval")).toBe("Withdraw request");
  expect(planStatus(p, "me", withdrawPlanRequest("p", asked), t)).toBe("none");
});

test("a full plan cannot be joined, and an ended plan neither", () => {
  const full = plan({ attendeeIds: ["a", "b", "c"] });
  expect(planStatus(full, "me", none, t)).toBe("full");
  expect(confirmJoin(full, "me", none, t)).toBe(none);
  expect(planJoinLabel("full", "open")).toBe("Plan is full");
  expect(planStatus(plan({ startsAt: at(-1) }), "me", none, t)).toBe("ended");
});

test("leaving frees the spot, also for someone who was already on the list, and they can come back", () => {
  const listed = plan({ attendeeIds: ["a", "me"] });
  const left = leavePlan(listed, "me", none);
  expect(attendees(listed, "me", left)).toEqual(["a"]);
  expect(planStatus(listed, "me", left, t)).toBe("none");
  expect(planStatus(listed, "me", confirmJoin(listed, "me", left, t), t)).toBe("going");
  const p = plan();
  expect(leavePlan(p, "me", confirmJoin(p, "me", none, t))).toEqual(none);
});

test("Interested and Save are separate, and only Interested puts a plan under My plans", () => {
  const p = plan();
  const saved = savePlan("p", none);
  expect(saved.interested).toEqual([]);
  expect(isMine(p, "me", saved, t)).toBe(false);
  const keen = toggleInterested("p", none);
  expect(keen.saved).toEqual([]);
  expect(isMine(p, "me", keen, t)).toBe(true);
  expect(toggleInterested("p", keen).interested).toEqual([]);
  expect(unsavePlan("p", saved).saved).toEqual([]);
  expect(isMine(plan({ joinMode: "approval" }), "me", confirmJoin(plan({ joinMode: "approval" }), "me", none, t), t)).toBe(true);
});

test("the chat button names the kind of plan, and the host numbers count the community's own plans", () => {
  expect(chatLabel(false)).toBe("Go to chat");
  expect(chatLabel(true)).toBe("View chat");
  expect(chatNote("none")).toBe("Join the plan to join the plan chat.");
  expect(chatNote("requested")).toBe("Join the plan to join the plan chat.");
  expect(chatNote("going")).toBeUndefined();
  const all = [{ communityId: "c", attendeeIds: ["a", "b"] }, { communityId: "c", attendeeIds: ["a"] }, { attendeeIds: ["z"] }];
  expect(hostStats(all, "c")).toEqual({ plans: 2, attendees: 3 });
});

test("cards: day headings, room left, cost and friends", () => {
  expect(dayLabel(at(0), now)).toBe("Today");
  expect(dayLabel(at(1), now)).toBe("Tomorrow");
  expect(dayLabel(at(3), now)).toBe("Sat 19 Dec");
  const rows = groupByDay([{ id: "a", startsAt: at(0) }, { id: "b", startsAt: at(0) }, { id: "c", startsAt: at(3) }], now);
  expect(rows.map((r) => (r.kind === "day" ? r.label : r.plan.id))).toEqual(["Today", "a", "b", "Sat 19 Dec", "c"]);
  expect(spotsLabel(4, 4)).toBe("Full");
  expect(spotsLabel(4, 3)).toBe("1 spot left");
  expect(spotsLabel(10, 3)).toBe("7 spots left");
  expect(costLabel(undefined)).toBe("Free");
  expect(costLabel(40)).toBe("40 kr");
  expect(friendsLabel(0)).toBeUndefined();
  expect(friendsLabel(1)).toBe("1 friend going");
  expect(friendsLabel(2)).toBe("2 friends going");
});

test("the bar that follows the reader names the community, else the host, then the time", () => {
  expect(pinnedPlanLine("Indie Movie Club", "Sofia", "Wed 18:30")).toBe("Indie Movie Club · Wed 18:30");
  expect(pinnedPlanLine(undefined, "Sofia", "Wed 18:30")).toBe("Hosted by Sofia · Wed 18:30");
  expect(pinnedPlanLine(undefined, undefined, "Wed 18:30")).toBe("Wed 18:30");
});

test("who's going leads with the host, then friends, then the reader, then the rest", () => {
  const row = attendeeRow(["a", "me", "f", "h", "b"], "h", ["f", "me"], "me");
  expect(row.shown.map((face) => face.id)).toEqual(["h", "f", "me", "a", "b"]);
  expect(row.shown.filter((face) => face.friend).map((face) => face.id)).toEqual(["f"]);
  expect(row.hidden).toBe(0);
});
test("a host who is also a friend stays first and is still marked as a friend", () => {
  const [first] = attendeeRow(["a", "h"], "h", ["h"], "me").shown;
  expect(first).toEqual({ id: "h", host: true, friend: true, me: false });
});
test("faces past the row's limit are only counted", () => {
  const row = attendeeRow(["a", "b", "c", "d", "e"], "x", [], "me", 3);
  expect(row.shown.map((face) => face.id)).toEqual(["a", "b", "c"]);
  expect(row.hidden).toBe(2);
});
test("the capacity pill reads places taken out of the room", () => {
  expect(capacityLabel(6, 10)).toBe("6 / 10 spots");
});

test("the share pop-up opens two seconds after the slide, and only while the person is still in or waiting", () => {
  const { SHARE_PROMPT_MS, offersShare, noPlanParticipation } = require("./planDetail");
  expect(SHARE_PROMPT_MS).toBe(2000);
  expect(offersShare("p1", { ...noPlanParticipation, joined: ["p1"] })).toBe(true);
  expect(offersShare("p1", { ...noPlanParticipation, requested: ["p1"] })).toBe(true);
  expect(offersShare("p1", noPlanParticipation)).toBe(false);
});

test("the plan page's third fact counts the people going", () => {
  expect(goingLabel(0)).toBe("Be the first to join");
  expect(goingLabel(1)).toBe("1 person going");
  expect(goingLabel(6)).toBe("6 people going");
});

test("the pop-up after Interested names only friends who are interested and not already going", () => {
  const { interestedFriends, interestedFriendsLine } = require("./planDetail");
  expect(interestedFriends(["f1", "x", "f2", "me", "f1"], ["f2"], ["f1", "f2", "me"], "me")).toEqual(["f1"]);
  expect(interestedFriends(["x"], [], ["f1"], "me")).toEqual([]);
  expect(interestedFriends(undefined, [], ["f1"], "me")).toEqual([]);
  expect(interestedFriendsLine(["Sofia"])).toBe("Sofia is also interested in this plan.");
  expect(interestedFriendsLine(["Sofia", "Aiko"])).toBe("Sofia and Aiko are also interested in this plan.");
  expect(interestedFriendsLine(["Sofia", "Aiko", "Lena"])).toBe("Sofia, Aiko and Lena are also interested in this plan.");
});

test("Your host shows for a community plan opened from Plans, never when opened from the community's own page", () => {
  const { showsHost } = require("./planDetail");
  expect(showsHost(true, undefined)).toBe(true);
  expect(showsHost(true, "community")).toBe(false);
  expect(showsHost(false, undefined)).toBe(false);
});

test("Your host shows six pictures in two full rows of three, each picture once", () => {
  const { hostPhotoRows } = require("./planDetail");
  expect(hostPhotoRows([1, 2, undefined, 3, 2, 4, 5, 6, 7, 8])).toEqual([[1, 2, 3], [4, 5, 6]]);
  expect(hostPhotoRows([1, 2, 3, 4])).toEqual([[1, 2, 3]]);
  expect(hostPhotoRows([1, 2])).toEqual([]);
});
