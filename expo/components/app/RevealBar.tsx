import { type ReactNode, useState } from "react";
import { Platform, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { readable } from "@/lib/layout";
import { restingReveal, revealed } from "@/lib/scrollReveal";
import { useThemeColors } from "@/lib/theme";

// How long scrolling must rest before a half-shown bar settles.
const SETTLE_MS = 140;
// Room under the bar for a list that drops down from its search box, so the list stays tappable on Android.
const DROP_ROOM = 420;

/**
 * The scroll side of a sliding search bar: how much of the bar is out, its height, and where the page's own search
 * has scrolled away (`hideUntil`, set by the page). Pass `onScroll` to an `Animated.FlatList`.
 */
export function useScrollReveal() {
  const insets = useSafeAreaInsets();
  const shown = useSharedValue(0);
  const height = useSharedValue(0);
  const hideUntil = useSharedValue(Number.MAX_SAFE_INTEGER);
  const lastY = useSharedValue(0);
  const resting = useSharedValue(0);
  // iOS reports the top of the feed as minus the inset it adds itself.
  const inset = Platform.OS === "ios" ? insets.top : 0;
  const onScroll = useAnimatedScrollHandler((event) => {
    const y = event.contentOffset.y + inset;
    const dy = y - lastY.value;
    lastY.value = y;
    const bar = { height: height.value, hideUntil: hideUntil.value, maxY: event.contentSize.height - event.layoutMeasurement.height + inset };
    shown.value = revealed(shown.value, dy, y, bar);
    // Each scroll restarts the wait; once scrolling rests, a half-shown bar settles fully out or away.
    resting.value = 0;
    resting.value = withDelay(SETTLE_MS, withTiming(1, { duration: 1 }, (finished) => {
      if (finished) shown.value = withSpring(restingReveal(shown.value, y, bar), { dampingRatio: 1, duration: 240 });
    }));
  });
  return { shown, height, hideUntil, onScroll };
}

/**
 * A page's search box and quick filters again (`children`), in a bar that slides down from under the status bar when
 * the person scrolls back up the feed and slides away on the way down. `shown` is how many points of it are out
 * (`revealed` in `lib/scrollReveal.ts`); this reports its own height into `height`. `dropdown` is a list hanging
 * from the search box; it is positioned against the bar's content column, whose top is 8 above the controls.
 */
export function RevealBar({ shown, height, margin, testID, children, dropdown }: {
  shown: SharedValue<number>;
  height: SharedValue<number>;
  /** The page's side margin. */
  margin: number;
  testID: string;
  children: ReactNode;
  dropdown?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  // Only reachable by touch and screen readers while some of it is out.
  const [out, setOut] = useState(false);
  useAnimatedReaction(() => shown.value > 0, (now, before) => {
    if (now !== before) scheduleOnRN(setOut, now);
  });
  // Every property the animation moves lives here; nothing static sets transform or opacity.
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: shown.value - height.value }] }));
  const cover = useAnimatedStyle(() => ({ opacity: height.value > 0 ? Math.min(1, shown.value / height.value) : 0 }));
  const surface = useAnimatedStyle(() => ({ height: height.value }));
  return (
    <>
      {/* The feed scrolls under the status bar; this keeps cards from showing above the bar while it is out. */}
      <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, right: 0, top: 0, height: insets.top, backgroundColor: colors.lowBackground }, cover]} />
      {/* Clipped at the status bar, so the bar comes out from under it instead of over the clock. */}
      <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, top: insets.top, overflow: "hidden" }}>
        <Animated.View pointerEvents={out ? "box-none" : "none"}
          accessibilityElementsHidden={!out} importantForAccessibility={out ? "auto" : "no-hide-descendants"} aria-hidden={!out}
          style={slide}>
          {/* The bar's surface: exactly as tall as the controls, whatever hangs below them. */}
          <Animated.View testID={testID} style={[{ position: "absolute", left: 0, right: 0, top: 0, borderBottomWidth: 1, backgroundColor: colors.lowBackground, borderColor: colors.lowOutline }, surface]} />
          <View pointerEvents="box-none" style={{ ...readable, paddingHorizontal: margin }}>
            <View pointerEvents="box-none" style={dropdown ? { paddingBottom: DROP_ROOM } : undefined}>
              <View onLayout={(event) => { height.value = event.nativeEvent.layout.height + 1; }} style={{ paddingTop: 8, paddingBottom: 10 }}>
                {children}
              </View>
              {dropdown}
            </View>
          </View>
        </Animated.View>
      </View>
    </>
  );
}
