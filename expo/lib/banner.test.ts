import { expect, test } from "bun:test";

import { banner, discussionSoon, planJoined, planLeft, planRequestSent, planRequestWithdrawn, planSaved, planUnsaved, communitySaved, communityUnsaved, reportSent, requestSent, requestWithdrawn, sharingUnavailable } from "./banner";

test("a request to join is confirmed with a title and a short line about host approval", () => {
  expect(requestSent.title).toBe("Request sent");
  expect(requestSent.body).toContain("pending host approval");
});

test("one banner shows at a time, and an old banner's timer cannot remove a newer one", () => {
  const first = banner.show(requestSent);
  const second = banner.show({ title: "Other", body: "Later" });
  expect(banner.get()?.title).toBe("Other");
  banner.dismiss(first);
  expect(banner.get()?.id).toBe(second);
  banner.dismiss();
  expect(banner.get()).toBeNull();
});

test("every notification has a short title and a line under it", () => {
  expect(requestWithdrawn.title).toBe("Request withdrawn");
  expect(communitySaved.title).toBe("Community saved");
  expect(communityUnsaved.title).toBe("Community unsaved");
  for (const item of [requestSent, requestWithdrawn, communitySaved, communityUnsaved, reportSent, sharingUnavailable]) {
    expect(item.title.length).toBeLessThanOrEqual(24);
    expect(item.body.length).toBeGreaterThan(0);
  }
});

test("plan notifications: the chat button says the discussion is coming soon, in the user's words", () => {
  expect(discussionSoon.title).toBe("Plan discussion coming soon");
  expect(discussionSoon.body).toBe("Group chat for this plan will open closer to the meetup.");
  expect(planJoined.title).toBe("You’re in");
  for (const item of [planJoined, planLeft, planRequestSent, planRequestWithdrawn, planSaved, planUnsaved]) {
    expect(item.title.length).toBeLessThanOrEqual(24);
    expect(item.body.length).toBeGreaterThan(0);
  }
});

test("Interested tells the person their friends will see it, and nothing is sent in a friend's name", () => {
  const all = require("./banner");
  expect(all.interestedMarked("Board games").body).toBe("Your friends will see that you’re interested in Board games.");
  expect(all.friendInterested).toBeUndefined();
});
