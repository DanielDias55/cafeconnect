import { describe, expect, test } from "bun:test";
import { fullyInFrame, VIEW_DWELL_MS, viewCount, viewsLabel, invitesNotices, attendeeStack, planCardWidth, planMatch, planPreview, offersNotices, hasMemberOnlyPosts, joinStatus, latestPost, visiblePosts, postPreview, allPostsLabel, POST_PREVIEW, noParticipation, relativeDay, splitPlans, toggleId, toggleRequest, joinConfirm, joinLabel, saveLabel, joinWelcome, removeSaved, withdrawRequest, undoConfirm, isUndoKind, pinnedFacts } from "./communityDetail";

const open = { id: "a", memberIds: ["other"] };
const mine = { id: "b", memberIds: ["me"] };

test("joining is a request the community must accept: it never makes someone a member", () => {
  const sent = toggleRequest(open, "me", noParticipation);
  expect(joinStatus(open, "me", noParticipation)).toBe("none");
  expect(joinStatus(open, "me", sent)).toBe("requested");
  expect(joinStatus(open, "me", sent)).not.toBe("member");
});
test("a sent request can be withdrawn, and members have nothing to request", () => {
  const sent = toggleRequest(open, "me", noParticipation);
  expect(joinStatus(open, "me", toggleRequest(open, "me", sent))).toBe("none");
  expect(toggleRequest(mine, "me", noParticipation).requested).toEqual([]);
  expect(joinStatus(mine, "me", noParticipation)).toBe("member");
});
test("saving switches on and off per community", () => {
  expect(toggleId([], "a")).toEqual(["a"]);
  expect(toggleId(["a", "b"], "a")).toEqual(["b"]);
});
test("people who are not members see public announcements only", () => {
  const posts = [
    { id: "public-old", communityId: "a", postedAt: "2026-12-05T10:00:00Z", public: true },
    { id: "members-new", communityId: "a", postedAt: "2026-12-08T10:00:00Z", public: false },
    { id: "elsewhere", communityId: "z", postedAt: "2026-12-09T10:00:00Z", public: true },
  ];
  expect(latestPost(posts, "a", false)?.id).toBe("public-old");
  expect(latestPost(posts, "a", true)?.id).toBe("members-new");
  expect(hasMemberOnlyPosts(posts, "a", false)).toBe(true);
  expect(hasMemberOnlyPosts(posts, "a", true)).toBe(false);
  expect(latestPost(posts, "none", true)).toBeUndefined();
});
test("activity opens with the newest three posts and a button leads to all of them", () => {
  expect(POST_PREVIEW).toBe(3);
  const six = ["a", "b", "c", "d", "e", "f"];
  expect(postPreview(six)).toEqual({ shown: ["a", "b", "c"], hidden: 3 });
  expect(postPreview(["a", "b"])).toEqual({ shown: ["a", "b"], hidden: 0 });
  expect(allPostsLabel(6)).toBe("View all 6 posts");
});
test("activity lists every post the person may see, newest first", () => {
  const posts = [
    { id: "old", communityId: "a", postedAt: "2026-12-01T10:00:00Z", public: true },
    { id: "new", communityId: "a", postedAt: "2026-12-09T10:00:00Z", public: true },
    { id: "members", communityId: "a", postedAt: "2026-12-05T10:00:00Z", public: false },
    { id: "elsewhere", communityId: "z", postedAt: "2026-12-10T10:00:00Z", public: true },
  ];
  expect(visiblePosts(posts, "a", false).map((p) => p.id)).toEqual(["new", "old"]);
  expect(visiblePosts(posts, "a", true).map((p) => p.id)).toEqual(["new", "members", "old"]);
  expect(posts[0]?.id).toBe("old");
});
test("plans split into upcoming (soonest first) and past (most recent first)", () => {
  const plans = [
    { id: "later", communityId: "a", startsAt: "2026-12-20T10:00:00Z" },
    { id: "old", communityId: "a", startsAt: "2026-11-01T10:00:00Z" },
    { id: "soon", communityId: "a", startsAt: "2026-12-10T10:00:00Z" },
    { id: "recent", communityId: "a", startsAt: "2026-12-01T10:00:00Z" },
    { id: "other", communityId: "b", startsAt: "2026-12-11T10:00:00Z" },
  ];
  const { upcoming, past } = splitPlans(plans, "a", Date.parse("2026-12-09T10:00:00Z"));
  expect(upcoming.map((p) => p.id)).toEqual(["soon", "later"]);
  expect(past.map((p) => p.id)).toEqual(["recent", "old"]);
});
test("post dates read as Today, Yesterday or days ago", () => {
  const now = new Date(2026, 11, 9, 10);
  expect(relativeDay(new Date(2026, 11, 9, 8).toISOString(), now)).toBe("Today");
  expect(relativeDay(new Date(2026, 11, 8, 23).toISOString(), now)).toBe("Yesterday");
  expect(relativeDay(new Date(2026, 11, 5, 12).toISOString(), now)).toBe("4 days ago");
});
test("new-plan notices are offered only to members and people who saved the community", () => {
  expect(offersNotices("none", false)).toBe(false);
  expect(offersNotices("requested", false)).toBe(false);
  expect(offersNotices("none", true)).toBe(true);
  expect(offersNotices("member", false)).toBe(true);
});
test("a community page lists three plans at most, and counts the rest for View all", () => {
  expect(planPreview(["a", "b"])).toEqual({ shown: ["a", "b"], more: 0 });
  expect(planPreview(["a", "b", "c"])).toEqual({ shown: ["a", "b", "c"], more: 0 });
  expect(planPreview(["a", "b", "c", "d", "e"])).toEqual({ shown: ["a", "b", "c"], more: 2 });
});
test("a lone plan fills the width between the margins; several leave the next one peeking", () => {
  expect(planCardWidth(1, 354)).toBe(354);
  expect(planCardWidth(2, 354)).toBeLessThan(354);
  expect(planCardWidth(3, 354)).toBe(planCardWidth(2, 354));
});
test("a plan matches the reader through the first topic they share, or not at all", () => {
  expect(planMatch(["Hiking", "Photography"], ["Coffee", "Photography", "Hiking"])).toBe("Hiking");
  expect(planMatch(["Cooking"], ["Coffee"])).toBeUndefined();
});
test("the profile stack shows four people at most, with a plus only when more are coming", () => {
  expect(attendeeStack(["a", "b", "c", "d"])).toEqual({ shown: ["a", "b", "c", "d"], more: false });
  expect(attendeeStack(["a", "b", "c", "d", "e"])).toEqual({ shown: ["a", "b", "c", "d"], more: true });
});
test("saving a community invites notices, unless they are already on or the save is being removed", () => {
  expect(invitesNotices("a", noParticipation)).toBe(true);
  expect(invitesNotices("a", { ...noParticipation, notified: ["a"] })).toBe(false);
  expect(invitesNotices("a", { ...noParticipation, saved: ["a"] })).toBe(false);
  expect(invitesNotices("a", { ...noParticipation, saved: ["b"], notified: ["b"] })).toBe(true);
});

describe("post views", () => {
  const frame = { top: 100, bottom: 800 };
  test("a view needs the whole post in frame, not a part of it", () => {
    expect(fullyInFrame({ top: 100, bottom: 500 }, frame)).toBe(true);
    expect(fullyInFrame({ top: 60, bottom: 460 }, frame)).toBe(false);
    expect(fullyInFrame({ top: 500, bottom: 900 }, frame)).toBe(false);
    expect(fullyInFrame({ top: 900, bottom: 1300 }, frame)).toBe(false);
  });
  test("a post taller than the frame counts once it fills the frame", () => {
    expect(fullyInFrame({ top: 50, bottom: 850 }, frame)).toBe(true);
    expect(fullyInFrame({ top: 150, bottom: 950 }, frame)).toBe(false);
  });
  test("a post that has not been laid out is not in frame", () => {
    expect(fullyInFrame({ top: 0, bottom: 0 }, frame)).toBe(false);
  });
  test("the post must stay in frame for half a second", () => {
    expect(VIEW_DWELL_MS).toBe(500);
  });
  test("a person adds one view however often they see the post", () => {
    expect(viewCount(128, false)).toBe(128);
    expect(viewCount(128, true)).toBe(129);
  });
  test("the count reads as views", () => {
    expect(viewsLabel(1)).toBe("1 view");
    expect(viewsLabel(0)).toBe("0 views");
    expect(viewsLabel(1280)).toBe("1,280 views");
  });
});

test("the join pop-up shows the host's welcome only when they wrote one", () => {
  expect(joinWelcome("  We welcome everyone.  ")).toBe("We welcome everyone.");
  expect(joinWelcome(undefined)).toBeUndefined();
  expect(joinWelcome("   ")).toBeUndefined();
});

test("the join pop-up names the community and who reviews the request", () => {
  expect(joinConfirm.title("Indie Movie Club")).toBe("Join Indie Movie Club");
  expect(joinConfirm.reassurance("Sofia")).toBe("Your request is sent directly to Sofia to review.");
  expect(joinConfirm.reassurance(undefined)).toBe("Your request is sent directly to the host to review.");
  expect(joinConfirm.slide).toBe("Slide to request");
});

describe("undoing a request or a save", () => {
  const open = { id: "a", memberIds: ["host"] };
  test("withdrawing removes a sent request and never sends one", () => {
    const sent = { ...noParticipation, requested: ["a", "b"] };
    expect(withdrawRequest(open, "me", sent).requested).toEqual(["b"]);
    expect(withdrawRequest(open, "me", noParticipation).requested).toEqual([]);
  });
  test("removing a save switches its notices off, except for members", () => {
    const state = { requested: [], saved: ["a", "b"], notified: ["a", "b"] };
    expect(removeSaved("a", state, false)).toEqual({ requested: [], saved: ["b"], notified: ["b"] });
    expect(removeSaved("a", state, true)).toEqual({ requested: [], saved: ["b"], notified: ["a", "b"] });
    expect(removeSaved("c", state, false)).toBe(state);
  });
  test("the pop-ups name what is undone", () => {
    expect(joinLabel.requested).toBe("Withdraw request");
    expect(saveLabel(false)).toBe("Save");
    expect(saveLabel(true)).toBe("Unsave");
    expect(undoConfirm.request.confirm).toBe("Withdraw request");
    expect(undoConfirm.request.body("Indie Movie Club", "Sofia")).toBe("Sofia will no longer see your request to join Indie Movie Club. You can ask again any time.");
    expect(undoConfirm.save.confirm).toBe("Remove from saved");
    expect(undoConfirm.save.body("Indie Movie Club", true)).toBe("Indie Movie Club will leave your saved communities. New-plan notices for it will switch off too.");
    expect(undoConfirm.save.body("Indie Movie Club", false)).toBe("Indie Movie Club will leave your saved communities. You can save it again any time.");
    expect(isUndoKind("save")).toBe(true);
    expect(isUndoKind("leave")).toBe(false);
  });
});

test("the bar that follows the reader names the size, and the area only for members", () => {
  expect(pinnedFacts(412, "Latinerkvarteret", true)).toBe("412 members · Latinerkvarteret");
  expect(pinnedFacts(412, "Latinerkvarteret", false)).toBe("412 members");
  expect(pinnedFacts(1, "", true)).toBe("1 member");
});
