import { expect, test } from "bun:test";

import { cardWhen } from "./planCards";

const tuesday = new Date(2026, 11, 15, 17, 0).toISOString();

test("a card without a picture gives the whole date and the time beside the calendar icon", () => {
  expect(cardWhen(tuesday, false)).toBe("Tuesday 15 Dec · 17:00");
});

test("a card with a picture, which already carries the day, gives the weekday and the time", () => {
  expect(cardWhen(tuesday, true)).toBe("Tuesday · 17:00");
});

test("the reader's own status is one badge: going, then requested, then interested", () => {
  const { ownStatus } = require("./planCards");
  expect(ownStatus("going", true)).toEqual({ label: "Going", icon: "check", strong: true });
  expect(ownStatus("requested", true)?.label).toBe("Requested");
  expect(ownStatus("none", true)?.label).toBe("Interested");
  expect(ownStatus("full", true)?.label).toBe("Interested");
  expect(ownStatus("none", false)).toBeUndefined();
});
