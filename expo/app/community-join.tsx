import { BlurView } from "expo-blur";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { Avatar } from "@/components/app/community-detail/Avatar";
import { SlideToConfirm } from "@/components/app/community-detail/SlideToConfirm";
import { communities, currentMemberId, members } from "@/data/demo";
import { banner, requestSent } from "@/lib/banner";
import { firstName, joinConfirm, joinStatus, joinWelcome } from "@/lib/communityDetail";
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
 * Opened by "Request to join": the host, the community's name, the host's own welcome when they wrote one, and
 * a track to slide. Only sliding sends the request; Cancel or a tap outside closes it and sends nothing.
 * Once the panel has left, the "Request sent" notification drops in at the top.
 */
export default function CommunityJoinScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const scheme = useAppColorScheme();
  const { height: screen } = useWindowDimensions();
  useStatusBarTone("onScrim");
  const community = communities.find((c) => c.id === id);
  const host = community ? members.find((m) => m.id === community.organiserId) : undefined;
  const hostName = host ? firstName(host.name) : undefined;
  const welcome = joinWelcome(community?.joinNote);
  const [done, setDone] = useState(false);

  // 0 while the panel is below the screen, 1 once it is up.
  const open = useSharedValue(0);
  const left = useRef(false);
  const sent = useRef(false);
  useEffect(() => {
    open.value = withSpring(1, settle);
  }, [open]);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    if (router.canGoBack()) router.back();
    else router.replace("/communities");
    if (sent.current) banner.show(requestSent);
  }, [router]);
  const close = useCallback(() => {
    open.value = withSpring(0, settle, () => {
      scheduleOnRN(leave);
    });
  }, [open, leave]);

  // Once confirmed, the panel stays a moment so the answer can be read, then leaves by itself.
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(close, 900);
    return () => clearTimeout(timer);
  }, [done, close]);

  const confirm = useCallback(() => {
    if (sent.current) return;
    // Only someone with no request yet sends one: sliding never withdraws a request.
    if (community && joinStatus(community, currentMemberId, communityMembership.get()) === "none") {
      communityMembership.toggleRequest(community, currentMemberId);
    }
    sent.current = true;
    success();
    setDone(true);
  }, [community]);

  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - open.value) * screen }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: open.value }));
  const name = community?.name ?? "this community";

  return <View className="flex-1 justify-end">
    <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
      {/* Android has no reliable live blur, so the page behind is only dimmed there. */}
      {Platform.OS === "android" ? null : <BlurView intensity={45} tint={scheme} style={StyleSheet.absoluteFill} />}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
      <Pressable testID="join-dismiss" accessibilityRole="button" accessibilityLabel="Dismiss" onPress={close} disabled={done} style={StyleSheet.absoluteFill} />
    </Animated.View>

    <Animated.View testID="join-panel" accessibilityViewIsModal
      style={[{ borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.lowBackground, paddingBottom: Math.max(insets.bottom, 16) }, panelStyle]}>
      <View className="items-center px-6 pt-8" style={readable}>
        {host ? <View testID="join-host" accessible accessibilityLabel={`${hostName}, host`} className="items-center gap-2">
          <Avatar name={host.name} photo={host.photo} size={76} />
          <Text className={type.supportingStrong} style={{ color: colors.lowBody }}>{`${hostName} · Host`}</Text>
        </View> : null}
        <Text testID="join-title" accessibilityRole="header" className="mt-4 text-center font-jakarta-semibold text-[34px] leading-[40px] tracking-[-0.6px] text-ink">{joinConfirm.title(name)}</Text>
        {/* The host's own words; a host who wrote none leaves no box and no gap behind. */}
        {welcome ? <View testID="join-note" className="mt-4 self-stretch rounded-[18px] border-[1px] px-4 py-3"
          style={{ backgroundColor: colors.lowCard, borderColor: colors.lowOutline }}>
          <Text className="text-center font-jakarta text-[16px] leading-[24px] text-ink">{`“${welcome}”`}</Text>
        </View> : null}
        <Text testID="join-reassurance" className="mt-4 text-center font-jakarta text-[16px] leading-[24px]" style={{ color: colors.lowBody }}>
          {joinConfirm.reassurance(hostName)}
        </Text>
        <View className="mt-6 self-stretch">
          <SlideToConfirm testID="join-slide" label={joinConfirm.slide} doneLabel={joinConfirm.done}
            describe={`Send a request to join ${name}`} done={done} onConfirm={confirm} />
        </View>
        <Pressable testID="join-cancel" accessibilityRole="button" onPress={close} disabled={done}
          className={cn("mt-2 min-h-[48px] items-center justify-center px-5 active:opacity-60", done ? "opacity-0" : "")}>
          <Text className={cn(type.action, "underline")} style={{ color: colors.lowBody }}>Cancel</Text>
        </Pressable>
      </View>
    </Animated.View>
  </View>;
}
