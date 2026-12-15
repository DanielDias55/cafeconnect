import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { cancelAnimation, interpolate, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { tempo } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";

const KNOB = 56;
const PAD = 4;
const settle = { duration: tempo.press, dampingRatio: 1 } as const;

/**
 * A wide track with a knob that is dragged to the far end to confirm; let go earlier and it slides back.
 * Screen readers confirm by activating the track, since they cannot drag.
 */
export function SlideToConfirm({ label, doneLabel, done, onConfirm, describe, testID }: {
  label: string;
  doneLabel: string;
  done: boolean;
  onConfirm: () => void;
  /** What sliding does, for screen readers. */
  describe: string;
  testID?: string;
}) {
  const colors = useThemeColors();
  const [width, setWidth] = useState(0);
  const range = Math.max(0, width - KNOB - PAD * 2);
  const x = useSharedValue(0);
  const start = useSharedValue(0);

  // Confirmed without a drag (a screen reader): the knob still ends at the far side.
  useEffect(() => {
    if (done && range > 0) x.value = withSpring(range, settle);
  }, [done, range, x]);

  const pan = usePanGesture({
    enabled: !done,
    activeOffsetX: [-4, 4],
    onBegin: () => {
      "worklet";
      cancelAnimation(x);
      start.value = x.value;
    },
    onUpdate: (e) => {
      "worklet";
      x.value = Math.min(range, Math.max(0, start.value + e.translationX));
    },
    onDeactivate: () => {
      "worklet";
      if (range > 0 && x.value >= range * 0.85) {
        x.value = withSpring(range, settle);
        scheduleOnRN(onConfirm);
      } else {
        x.value = withSpring(0, settle);
      }
    },
  });

  const knobStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const fillStyle = useAnimatedStyle(() => ({ width: x.value + KNOB + PAD * 2 }));
  const labelStyle = useAnimatedStyle(() => ({ opacity: range > 0 ? interpolate(x.value, [0, range * 0.6], [1, 0], "clamp") : 1 }));

  return <GestureDetector gesture={pan}>
    <View testID={testID} accessible accessibilityRole="button" accessibilityLabel={done ? doneLabel : describe}
      accessibilityHint={done ? undefined : "Slide to the right, or double tap"} accessibilityState={{ disabled: done }}
      accessibilityActions={[{ name: "activate" }]} onAccessibilityAction={() => { if (!done) onConfirm(); }}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      className="min-h-[64px] justify-center overflow-hidden rounded-full border-[1px]"
      style={{ backgroundColor: colors.lowChip, borderColor: done ? colors.lowSelectedOutline : colors.lowOutline }}>
      <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 999, backgroundColor: colors.lowSelected }, done ? { width: "100%" } : fillStyle]} />
      {done
        ? <Text testID="slide-done" className="px-[68px] text-center font-jakarta-semibold text-[17px] leading-[24px]" style={{ color: colors.lowSelectedText }}>{doneLabel}</Text>
        : <Animated.View pointerEvents="none" style={labelStyle}>
          <Text className="px-[68px] text-center font-jakarta-semibold text-[17px] leading-[24px]" style={{ color: colors.lowBody }}>{label}</Text>
        </Animated.View>}
      <Animated.View testID="slide-knob" pointerEvents="none"
        style={[{ position: "absolute", left: PAD, top: PAD, bottom: PAD, width: KNOB, alignItems: "center", justifyContent: "center", borderRadius: 999, backgroundColor: colors.iconTint }, knobStyle]}>
        {done
          ? <CardIcon name="check" size={26} tone="inverse" />
          : <View style={{ transform: [{ rotate: "180deg" }] }}><CardIcon name="back" size={26} tone="inverse" /></View>}
      </Animated.View>
    </View>
  </GestureDetector>;
}
