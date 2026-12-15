import { BlurView } from "expo-blur";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { SlideToConfirm } from "@/components/app/community-detail/SlideToConfirm";
import { communities } from "@/data/demo";
import { banner, communitySaved } from "@/lib/banner";
import { noticesTitle } from "@/lib/communityDetail";
import { communityMembership } from "@/lib/communityMembership";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { tempo } from "@/lib/motion";
import { useStatusBarTone } from "@/lib/statusBarTone";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

const settle = { duration: tempo.card, dampingRatio: 1 } as const;

/**
 * Shown right after a community is saved: the new-plan notices in big letters, read from top to bottom, with a
 * track to slide. Sliding switches notices on; "Not now" or a tap outside closes it and leaves them off.
 * Once the panel has left, the top notification confirms the save. Demo only: no notice is sent yet.
 */
export default function CommunityNoticesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const scheme = useAppColorScheme();
  const { height: screen } = useWindowDimensions();
  useStatusBarTone("onScrim");
  const community = communities.find((c) => c.id === id);
  const [done, setDone] = useState(false);

  // 0 while the panel is below the screen, 1 once it is up.
  const open = useSharedValue(0);
  const left = useRef(false);
  useEffect(() => {
    open.value = withSpring(1, settle);
  }, [open]);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    if (router.canGoBack()) router.back();
    else router.replace("/communities");
    // The community is saved whichever way the pop-up closes, so the notification follows every time.
    banner.show(communitySaved);
  }, [router]);
  const close = useCallback(() => {
    open.value = withSpring(0, settle, () => {
      scheduleOnRN(leave);
    });
  }, [open, leave]);

  // Once confirmed, the panel stays a moment so the answer can be read, then leaves by itself.
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(close, 1100);
    return () => clearTimeout(timer);
  }, [done, close]);

  const confirm = useCallback(() => {
    if (id) communityMembership.notify(id);
    success();
    setDone(true);
  }, [id]);

  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - open.value) * screen }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: open.value }));
  const name = community?.name ?? "this community";

  return <View className="flex-1 justify-end">
    <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
      {/* Android has no reliable live blur, so the page behind is only dimmed there. */}
      {Platform.OS === "android" ? null : <BlurView intensity={45} tint={scheme} style={StyleSheet.absoluteFill} />}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
      <Pressable testID="notices-dismiss" accessibilityRole="button" accessibilityLabel="Dismiss" onPress={close} style={StyleSheet.absoluteFill} />
    </Animated.View>

    <Animated.View testID="notices-panel" accessibilityViewIsModal
      style={[{ borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.lowBackground, paddingBottom: Math.max(insets.bottom, 16) }, panelStyle]}>
      <View className="items-center px-6 pt-8" style={readable}>
        <View className="h-[76px] w-[76px] items-center justify-center rounded-full border-[1px]"
          style={{ backgroundColor: colors.lowSelected, borderColor: colors.lowSelectedOutline }}>
          <CardIcon name="bell" size={36} tone="selected" />
        </View>
        <Text accessibilityRole="header" className="mt-5 text-center font-jakarta-semibold text-[34px] leading-[40px] tracking-[-0.6px] text-ink">{noticesTitle}</Text>
        <Text className="mt-3 text-center font-jakarta text-[18px] leading-[26px]" style={{ color: colors.lowBody }}>
          {`Saved! Get notified whenever ${name} posts a new plan.`}
        </Text>
        <View className="mt-7 self-stretch">
          <SlideToConfirm testID="notices-slide" label="Slide to get notified" doneLabel="You’re in the looooop"
            describe={`Get notified about new plans from ${name}`} done={done} onConfirm={confirm} />
        </View>
        <Pressable testID="notices-later" accessibilityRole="button" onPress={close} disabled={done}
          className={cn("mt-2 min-h-[48px] items-center justify-center px-5 active:opacity-60", done ? "opacity-0" : "")}>
          <Text className={cn(type.action, "underline")} style={{ color: colors.lowBody }}>Not now</Text>
        </Pressable>
      </View>
    </Animated.View>
  </View>;
}
