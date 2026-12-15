import { expect, test } from "bun:test";

import { restingReveal, revealed } from "./scrollReveal";

// A 100-point bar; the page's own search leaves the screen at 300 and the feed ends at 2000.
const bar = { height: 100, hideUntil: 300, maxY: 2000 };

test("scrolling up past the search slides the bar down, and scrolling down slides it back up", () => {
  expect(revealed(0, -40, 900, bar)).toBe(40);
  expect(revealed(40, -200, 700, bar)).toBe(100);
  expect(revealed(100, 30, 730, bar)).toBe(70);
  expect(revealed(70, 500, 1230, bar)).toBe(0);
});

test("the bar stays away while the page's own search and filters are on screen", () => {
  expect(revealed(0, -50, 200, bar)).toBe(0);
  expect(revealed(0, -50, 300, bar)).toBe(0);
  // On the way back to the top it retreats as the page's own search comes into view.
  expect(revealed(100, -20, 340, bar)).toBe(40);
  expect(revealed(40, -40, 300, bar)).toBe(0);
});

test("the bounce at the end of the feed does not bring the bar down", () => {
  expect(revealed(0, -30, 2010, bar)).toBe(0);
  expect(revealed(100, 30, 2030, bar)).toBe(100);
});

test("a half-shown bar settles fully out or fully away", () => {
  expect(restingReveal(60, 900, bar)).toBe(100);
  expect(restingReveal(50, 900, bar)).toBe(100);
  expect(restingReveal(49, 900, bar)).toBe(0);
  // Not enough room above the feed yet: it goes away rather than cover the page's own search.
  expect(restingReveal(60, 360, bar)).toBe(0);
});
