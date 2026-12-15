import { useLocalSearchParams } from "expo-router";
import { useRef } from "react";
import { Pressable, Text, View } from "react-native";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { sharePlan } from "@/components/app/plans/PlanActions";
import { PopUp } from "@/components/app/plans/PopUp";
import { banner, planSharedWithFriends } from "@/lib/banner";
import { tick } from "@/lib/haptics";
import { planById } from "@/lib/planData";
import { planShareWords as words } from "@/lib/planDetail";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

/**
 * Opens two seconds after the slide to join: tell friends on CaféConnect, send a link through the phone's share
 * sheet, or skip. The choice is acted on once the panel has left, like the other plan pop-ups.
 */
export default function PlanShareScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const plan = planById(id);
  const choice = useRef<"friends" | "link" | null>(null);
  const choose = (next: "friends" | "link", close: () => void) => {
    if (choice.current) return;
    choice.current = next;
    tick();
    close();
  };

  return <PopUp testID="plan-share" fallback="/plans" onLeft={() => {
    if (!plan) return;
    if (choice.current === "friends") banner.show(planSharedWithFriends(plan.title));
    else if (choice.current === "link") void sharePlan(plan);
  }}>
    {(close) => <>
      <View className="h-[76px] w-[76px] items-center justify-center rounded-full border-[1px]" style={{ backgroundColor: colors.lowSelected, borderColor: colors.lowSelectedOutline }}>
        <CardIcon name="share" size={32} tone="selected" />
      </View>
      <Text testID="plan-share-title" accessibilityRole="header" className="mt-4 text-center font-jakarta-semibold text-[34px] leading-[40px] tracking-[-0.6px] text-ink">{words.title}</Text>
      {plan ? <Text className={cn(type.cardTitle, "mt-3 text-center text-ink")}>{plan.title}</Text> : null}
      <Text testID="plan-share-body" className="mt-2 text-center font-jakarta text-[16px] leading-[24px]" style={{ color: colors.lowBody }}>{words.body}</Text>
      <Pressable testID="plan-share-friends" accessibilityRole="button" onPress={() => choose("friends", close)}
        className="mt-6 min-h-[56px] self-stretch items-center justify-center rounded-[16px] border-[1px] border-brand bg-brand px-5 active:opacity-80">
        <Text className={cn(type.action, "text-white")}>{words.friends}</Text>
      </Pressable>
      <Pressable testID="plan-share-link" accessibilityRole="button" onPress={() => choose("link", close)}
        className="mt-[10px] min-h-[56px] self-stretch items-center justify-center rounded-[16px] border-[1px] border-low-outline bg-low-card px-5 active:opacity-80">
        <Text className={cn(type.action, "text-ink")}>{words.link}</Text>
      </Pressable>
      <Pressable testID="plan-share-skip" accessibilityRole="button" onPress={close} className="mt-[6px] min-h-[48px] items-center justify-center px-5 active:opacity-60">
        <Text className={cn(type.action, "underline")} style={{ color: colors.lowBody }}>{words.skip}</Text>
      </Pressable>
    </>}
  </PopUp>;
}
