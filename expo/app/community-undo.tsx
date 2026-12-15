import { BlurView } from "expo-blur";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { FigmaIcon } from "@/components/app/communities/FigmaIcon";
import { Avatar } from "@/components/app/community-detail/Avatar";
import { communities, currentMemberId, members } from "@/data/demo";
import { banner, communityUnsaved, requestWithdrawn } from "@/lib/banner";
import { firstName, isUndoKind, joinStatus, undoConfirm } from "@/lib/communityDetail";
import { communityMembership } from "@/lib/communityMembership";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { tempo } from "@/lib/motion";
import { useStatusBarTone } from "@/lib/statusBarTone";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

const settle = { duration: tempo.card, dampingRatio: 1 } as const;

/**
 * The opposite of the join and save pop-ups, opened by "Withdraw request" and "Unsave": it asks before a sent request is
 * withdrawn or a save is removed. A plain button confirms (no slider); the link under it or a tap outside keeps
 * things as they are. The top notification says what was done once the panel has left.
 */
export default function CommunityUndoScreen() {
  const params = useLocalSearchParams<{ id: string; kind: string }>();
  const kind = isUndoKind(params.kind) ? params.kind : "save";
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const scheme = useAppColorScheme();
  const { height: screen } = useWindowDimensions();
  useStatusBarTone("onScrim");
  const community = communities.find((c) => c.id === params.id);
  const host = community ? members.find((m) => m.id === community.organiserId) : undefined;
  const hostName = host ? firstName(host.name) : undefined;
  const name = community?.name ?? "this community";
  // Read once, when the pop-up opens: the wording must not change under the reader after they confirm.
  const opened = useRef(communityMembership.get()).current;
  const member = community ? joinStatus(community, currentMemberId, opened) === "member" : false;
  const losesNotices = !member && !!community && opened.notified.includes(community.id);
  const words = undoConfirm[kind];
  const body = kind === "request" ? undoConfirm.request.body(name, hostName) : undoConfirm.save.body(name, losesNotices);

  // 0 while the panel is below the screen, 1 once it is up.
  const open = useSharedValue(0);
  const left = useRef(false);
  const undone = useRef(false);
  useEffect(() => {
    open.value = withSpring(1, settle);
  }, [open]);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    if (router.canGoBack()) router.back();
    else router.replace("/communities");
    if (undone.current) banner.show(kind === "request" ? requestWithdrawn : communityUnsaved);
  }, [router, kind]);
  const close = useCallback(() => {
    open.value = withSpring(0, settle, () => {
      scheduleOnRN(leave);
    });
  }, [open, leave]);

  const confirm = useCallback(() => {
    if (undone.current || !community) return;
    undone.current = true;
    tick();
    if (kind === "request") {
      communityMembership.withdraw(community, currentMemberId);
    } else {
      communityMembership.unsave(community.id, member);
    }
    close();
  }, [community, kind, member, close]);

  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - open.value) * screen }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: open.value }));

  return <View className="flex-1 justify-end">
    <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
      {/* Android has no reliable live blur, so the page behind is only dimmed there. */}
      {Platform.OS === "android" ? null : <BlurView intensity={45} tint={scheme} style={StyleSheet.absoluteFill} />}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
      <Pressable testID="undo-dismiss" accessibilityRole="button" accessibilityLabel="Dismiss" onPress={close} style={StyleSheet.absoluteFill} />
    </Animated.View>

    <Animated.View testID="undo-panel" accessibilityViewIsModal
      style={[{ borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.lowBackground, paddingBottom: Math.max(insets.bottom, 16) }, panelStyle]}>
      <View className="items-center px-6 pt-8" style={readable}>
        {kind === "request" && host
          ? <View testID="undo-host" accessible accessibilityLabel={`${hostName}, host`} className="items-center gap-2">
            <Avatar name={host.name} photo={host.photo} size={76} />
            <Text className={type.supportingStrong} style={{ color: colors.lowBody }}>{`${hostName} · Host`}</Text>
          </View>
          : <View className="h-[76px] w-[76px] items-center justify-center rounded-full border-[1px]"
            style={{ backgroundColor: colors.lowSelected, borderColor: colors.lowSelectedOutline }}>
            <FigmaIcon name="saved" width={32} tone="selected" />
          </View>}
        <Text testID="undo-title" accessibilityRole="header" className="mt-4 text-center font-jakarta-semibold text-[34px] leading-[40px] tracking-[-0.6px] text-ink">{words.title}</Text>
        <Text testID="undo-body" className="mt-3 text-center font-jakarta text-[16px] leading-[24px]" style={{ color: colors.lowBody }}>{body}</Text>
        <Pressable testID="undo-confirm" accessibilityRole="button" onPress={confirm}
          className="mt-6 min-h-[56px] self-stretch items-center justify-center rounded-[16px] border-[1px] border-ink bg-ink px-5 active:opacity-80">
          <Text className={cn(type.action, "text-low-card")}>{words.confirm}</Text>
        </Pressable>
        <Pressable testID="undo-keep" accessibilityRole="button" onPress={close}
          className="mt-[10px] min-h-[48px] items-center justify-center px-5 active:opacity-60">
          <Text className={cn(type.action, "underline")} style={{ color: colors.lowBody }}>{words.keep}</Text>
        </Pressable>
      </View>
    </Animated.View>
  </View>;
}
