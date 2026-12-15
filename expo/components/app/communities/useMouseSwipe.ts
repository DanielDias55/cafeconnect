import type { RefObject } from "react";
import type { ViewInstance } from "react-native";

const never = { current: false };

/** On a phone the photos page under a finger natively, so there is nothing to add; Quick view has its own version. */
export function useMouseSwipe(_frame: RefObject<ViewInstance | null>, _onSwipe: (step: 1 | -1) => void): { current: boolean } {
  return never;
}
