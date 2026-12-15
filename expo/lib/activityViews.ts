import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { ViewInstance } from "react-native";

import { fullyInFrame, type Span, VIEW_DWELL_MS } from "./communityDetail";

/** The posts this person has viewed during this visit, so one person adds one view. Kept in memory only. */
let seen: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const activityViews = {
  has: (postId: string) => seen.has(postId),
  record: (postId: string) => {
    if (seen.has(postId)) return;
    seen = new Set(seen).add(postId);
    for (const listener of listeners) listener();
  },
};

/** Whether this person's view of the post has been counted. */
export function usePostSeen(postId: string): boolean {
  const get = () => seen.has(postId);
  return useSyncExternalStore(subscribe, get, get);
}

/** The checks of every post on a page, so one scroll handler can run them all. */
export function usePostChecks() {
  const checks = useRef(new Set<() => void>()).current;
  const register = useCallback((check: () => void) => {
    checks.add(check);
    return () => {
      checks.delete(check);
    };
  }, [checks]);
  const checkAll = useCallback(() => {
    for (const check of checks) check();
  }, [checks]);
  return { register, checkAll };
}

/**
 * Counts a view once the post under `ref` has stayed fully inside `frame` (in window coordinates) for the dwell time.
 * Call `check` whenever the post may have moved: on scroll and on layout.
 */
export function usePostView(postId: string | undefined, frame: Span) {
  const ref = useRef<ViewInstance>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latestFrame = useRef(frame);
  latestFrame.current = frame;
  const stop = useCallback(() => {
    if (timer.current !== undefined) clearTimeout(timer.current);
    timer.current = undefined;
  }, []);
  const check = useCallback(() => {
    if (postId === undefined || seen.has(postId)) return;
    ref.current?.measureInWindow((_x, y, _width, height) => {
      if (!fullyInFrame({ top: y, bottom: y + height }, latestFrame.current)) return stop();
      timer.current ??= setTimeout(() => {
        timer.current = undefined;
        activityViews.record(postId);
      }, VIEW_DWELL_MS);
    });
  }, [postId, stop]);
  useEffect(() => stop, [postId, stop]);
  return { ref, check };
}
