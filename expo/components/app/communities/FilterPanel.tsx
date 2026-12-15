import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import { type ReactNode, useCallback, useEffect, useRef } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { project, tempo } from "@/lib/motion";
import { useStatusBarTone } from "@/lib/statusBarTone";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Glyph } from "./FilterControls";

const PANEL_RADIUS = 24;
const settle = { duration: tempo.card, dampingRatio: 1 } as const;

/**
 * A panel of choices that slides up over the blurred Communities page. The screen that uses it holds the choices as a
 * draft: `onConfirm` writes them and the panel closes; closing any other way (the cross, the blurred area, a drag down)
 * leaves them unwritten.
 */
export function FilterPanel({
  title,
  largeTitle,
  name,
  fraction,
  children,
  onClear,
  confirmLabel,
  onConfirm,
}: {
  title: string;
  /** A bigger title, for a panel whose only content is one group of buttons. */
  largeTitle?: boolean;
  /** What the panel holds, for the close labels: "filters" or "topics". */
  name: string;
  /** How much of the screen the panel covers. */
  fraction: number;
  children: ReactNode;
  onClear: () => void;
  confirmLabel: string;
  onConfirm: () => void;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  useStatusBarTone("onScrim");
  const colors = useThemeColors();
  const scheme = useAppColorScheme();
  const { height: screen } = useWindowDimensions();
  const height = Math.round(screen * fraction);

  // 0 while the panel is below the screen, 1 once it is up; `drag` is how far the finger has pulled it down.
  const open = useSharedValue(0);
  const drag = useSharedValue(0);
  const left = useRef(false);

  useEffect(() => {
    open.value = withSpring(1, settle);
  }, [open]);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    router.back();
  }, [router]);

  const close = useCallback(() => {
    open.value = withSpring(0, settle, () => {
      scheduleOnRN(leave);
    });
  }, [open, leave]);

  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    onUpdate: (e) => {
      "worklet";
      drag.value = Math.max(0, e.translationY);
    },
    onDeactivate: (e) => {
      "worklet";
      if (drag.value + project(e.velocityY) > height * 0.4) {
        open.value = withSpring(0, settle, () => {
          scheduleOnRN(leave);
        });
      } else {
        drag.value = withSpring(0, settle);
      }
    },
  });

  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - open.value) * height + drag.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: open.value * (1 - Math.min(1, drag.value / height)) }));

  return (
    <View className="flex-1 justify-end">
      <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
        {/* Android has no reliable live blur, so the page behind is only dimmed there. */}
        {Platform.OS === "android" ? null : <BlurView intensity={45} tint={scheme} style={StyleSheet.absoluteFill} />}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
        <Pressable accessibilityRole="button" accessibilityLabel={`Dismiss ${name}`} onPress={close} style={StyleSheet.absoluteFill} />
      </Animated.View>

      <Animated.View
        accessibilityViewIsModal
        style={[
          {
            height,
            overflow: "hidden",
            borderTopLeftRadius: PANEL_RADIUS,
            borderTopRightRadius: PANEL_RADIUS,
            backgroundColor: colors.lowBackground,
          },
          panelStyle,
        ]}
      >
        {/* The handle and title row are what the finger drags; the choices below scroll on their own. */}
        <GestureDetector gesture={pan}>
          <View>
            <View className="items-center pt-2">
              <View className="h-[5px] w-[36px] rounded-full" style={{ backgroundColor: colors.lowOutline }} />
            </View>
            <View className="flex-row items-center justify-between pb-1 pl-5 pr-2 pt-2">
              <Text
                accessibilityRole="header"
                className={cn(
                  "flex-1 text-ink",
                  largeTitle ? "font-jakarta-semibold text-[22px] leading-[28px]" : "font-jakarta-medium text-[20px] leading-[25px]",
                )}
              >
                {title}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Close ${name}`}
                onPress={close}
                className="h-[44px] w-[44px] items-center justify-center rounded-full active:opacity-60"
              >
                <Glyph name="close" size={20} color={colors.iconTint} />
              </Pressable>
            </View>
          </View>
        </GestureDetector>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}>
          {children}
        </ScrollView>

        <View
          className="flex-row items-center gap-3 border-t-[1px] bg-low-card px-5 pt-3"
          style={{ borderColor: colors.lowOutline, paddingBottom: Math.max(insets.bottom, 12) }}
        >
          <Pressable accessibilityRole="button" onPress={onClear} className="min-h-[52px] items-center justify-center px-2 active:opacity-60">
            <Text className="font-jakarta-medium text-[14px] leading-[20px] text-brand-deep underline">Clear all</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onConfirm();
              close();
            }}
            className="min-h-[52px] flex-1 items-center justify-center rounded-[14px] bg-ink px-4 active:opacity-80"
          >
            <Text className="font-jakarta-semibold text-[14px] leading-[20px] text-low-card">{confirmLabel}</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

/** The label of a panel's confirm button for the number of communities its draft would show. */
export function resultsLabel(count: number): string {
  if (count === 0) return "No matching communities";
  return count === 1 ? "Show 1 community" : `Show ${count} communities`;
}
