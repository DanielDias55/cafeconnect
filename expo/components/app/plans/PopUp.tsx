import { BlurView } from "expo-blur";
import { type Href, useRouter } from "expo-router";
import { type ReactNode, useCallback, useEffect, useRef } from "react";
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { readable } from "@/lib/layout";
import { tempo } from "@/lib/motion";
import { useStatusBarTone } from "@/lib/statusBarTone";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

const settle = { duration: tempo.card, dampingRatio: 1 } as const;

/**
 * The shell of the plan pop-ups, the same as the community ones: the page blurred behind, a panel that slides up from
 * the bottom, and a tap outside to close. `onLeft` runs once the panel has gone, which is when a notification may show.
 */
export function PopUp({ testID, fallback, onLeft, locked = false, children }: {
  testID: string;
  /** Where to go when there is no page underneath (a reload in Quick view). */
  fallback: Href;
  onLeft?: () => void;
  /** While true the pop-up cannot be dismissed by a tap outside. */
  locked?: boolean;
  children: (close: () => void) => ReactNode;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const scheme = useAppColorScheme();
  const { height: screen } = useWindowDimensions();
  useStatusBarTone("onScrim");

  // 0 while the panel is below the screen, 1 once it is up.
  const open = useSharedValue(0);
  const left = useRef(false);
  const onLeftRef = useRef(onLeft);
  onLeftRef.current = onLeft;
  useEffect(() => {
    open.value = withSpring(1, settle);
  }, [open]);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
    onLeftRef.current?.();
  }, [router, fallback]);
  const close = useCallback(() => {
    open.value = withSpring(0, settle, () => {
      scheduleOnRN(leave);
    });
  }, [open, leave]);

  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - open.value) * screen }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: open.value }));

  return <View className="flex-1 justify-end">
    <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
      {/* Android has no reliable live blur, so the page behind is only dimmed there. */}
      {Platform.OS === "android" ? null : <BlurView intensity={45} tint={scheme} style={StyleSheet.absoluteFill} />}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
      <Pressable testID={`${testID}-dismiss`} accessibilityRole="button" accessibilityLabel="Dismiss" onPress={close} disabled={locked} style={StyleSheet.absoluteFill} />
    </Animated.View>

    <Animated.View testID={`${testID}-panel`} accessibilityViewIsModal
      style={[{ borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.lowBackground, paddingBottom: Math.max(insets.bottom, 16) }, panelStyle]}>
      <View className="items-center px-6 pt-8" style={readable}>{children(close)}</View>
    </Animated.View>
  </View>;
}
