import { useFocusEffect } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useSyncExternalStore } from "react";

/**
 * `auto` follows light and dark appearance; `onPhoto` is light text for a screen whose photo runs under the status bar;
 * `onScrim` is for a panel that dims the whole page, so Quick view's drawn bar adds no surface of its own.
 */
export type StatusBarTone = "auto" | "onPhoto" | "onScrim";

let tone: StatusBarTone = "auto";
const listeners = new Set<() => void>();
function set(next: StatusBarTone) {
  if (next === tone) return;
  tone = next;
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
const get = () => tone;

/** Sets the status bar's text tone while this screen is in front: the phone's own bar, and the drawn one in Quick view. */
export function useStatusBarTone(next: StatusBarTone) {
  useFocusEffect(
    useCallback(() => {
      set(next);
      setStatusBarStyle(next === "onPhoto" ? "light" : "auto");
      return () => {
        set("auto");
        setStatusBarStyle("auto");
      };
    }, [next]),
  );
}

export function useCurrentStatusBarTone(): StatusBarTone {
  return useSyncExternalStore(subscribe, get, get);
}
