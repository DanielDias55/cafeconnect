/**
 * The search bar and quick filters that slide down over a feed (Plans, Communities) when the person scrolls back up, and slide
 * away again on the way down. Pure rules, run on the UI thread, so the bar follows the finger.
 */
export interface Reveal {
  /** Height of the sliding bar. */
  height: number;
  /** The scroll position where the page's own search and filters have left the screen. */
  hideUntil: number;
  /** The furthest the feed can scroll. */
  maxY: number;
}

/**
 * How much of the bar shows after a scroll from `y - dy` to `y`, given how much showed before. Scrolling up uncovers
 * it point for point and scrolling down covers it; it never shows while the page's own search is on screen, and the
 * bounce past either end of the feed moves nothing.
 */
export function revealed(shown: number, dy: number, y: number, { height, hideUntil, maxY }: Reveal): number {
  "worklet";
  const bouncing = y < 0 || y > maxY;
  const next = bouncing ? shown : Math.min(height, Math.max(0, shown - dy));
  return Math.max(0, Math.min(next, y - hideUntil));
}

/** Where a half-shown bar comes to rest once scrolling stops: fully out when most of it shows and there is room. */
export function restingReveal(shown: number, y: number, { height, hideUntil }: Reveal): number {
  "worklet";
  return shown >= height / 2 && y - hideUntil >= height ? height : 0;
}
