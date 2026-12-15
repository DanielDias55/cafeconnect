import { type RefObject, useEffect, useRef } from "react";
import type { ViewInstance } from "react-native";

const SWIPE_PX = 30;

/**
 * Quick view only: a mouse cannot drag a paging scroll view, so a sideways drag over `frame` asks for the next or previous page.
 * The returned flag is true when the last mouse press was such a drag, so a tap handler under it can ignore the release.
 */
export function useMouseSwipe(frame: RefObject<ViewInstance | null>, onSwipe: (step: 1 | -1) => void): { current: boolean } {
  const dragged = useRef(false);
  const latest = useRef(onSwipe);
  latest.current = onSwipe;
  useEffect(() => {
    const element = frame.current as unknown as HTMLElement | null;
    if (!element) return;
    let startX: number | undefined;
    const down = (event: MouseEvent) => {
      if (event.button !== 0) return;
      startX = event.clientX;
      dragged.current = false;
      // Stops the browser from dragging the picture itself.
      event.preventDefault();
    };
    const move = (event: MouseEvent) => {
      if (startX !== undefined && Math.abs(event.clientX - startX) >= SWIPE_PX) dragged.current = true;
    };
    const up = (event: MouseEvent) => {
      if (startX === undefined) return;
      const moved = event.clientX - startX;
      startX = undefined;
      if (Math.abs(moved) >= SWIPE_PX) latest.current(moved < 0 ? 1 : -1);
    };
    element.addEventListener("mousedown", down);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    element.style.cursor = "grab";
    return () => {
      element.removeEventListener("mousedown", down);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
  }, [frame]);
  return dragged;
}
