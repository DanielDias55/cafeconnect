import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Avatar } from "@/components/app/community-detail/Avatar";
import { SlideToConfirm } from "@/components/app/community-detail/SlideToConfirm";
import { PopUp } from "@/components/app/plans/PopUp";
import { currentMemberId } from "@/data/demo";
import { banner, planJoined, planRequestSent } from "@/lib/banner";
import { firstName } from "@/lib/communityDetail";
import { success } from "@/lib/haptics";
import { shortDate, timeOfDay } from "@/lib/planCards";
import { person, planById } from "@/lib/planData";
import { offersShare, planJoinConfirm, SHARE_PROMPT_MS } from "@/lib/planDetail";
import { planParticipation } from "@/lib/planParticipation";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

/**
 * Opened by a plan's Join button: the host, the plan with its day, and a track to slide. Sliding joins an open plan
 * at once and sends a request for a plan whose host approves; Cancel or a tap outside does nothing.
 * The notification drops in once the panel has left, and two seconds after the slide the share pop-up opens.
 */
export default function PlanJoinScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const plan = planById(id);
  const host = plan ? person(plan.hostId) : undefined;
  const hostName = host ? firstName(host.name) : undefined;
  const words = planJoinConfirm[plan?.joinMode ?? "open"];
  const [done, setDone] = useState(false);
  const sent = useRef(false);
  const closeRef = useRef<() => void>(() => {});

  // Once confirmed, the panel stays a moment so the answer can be read, then leaves by itself.
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => closeRef.current(), 900);
    return () => clearTimeout(timer);
  }, [done]);

  const confirm = useCallback(() => {
    if (sent.current || !plan) return;
    planParticipation.confirmJoin(plan, currentMemberId);
    sent.current = true;
    success();
    setDone(true);
    // Outlives this panel: by then it has left and its notification is up.
    const planId = plan.id;
    setTimeout(() => {
      if (offersShare(planId, planParticipation.get())) router.push({ pathname: "/plan-share", params: { id: planId } });
    }, SHARE_PROMPT_MS);
  }, [plan]);

  return <PopUp testID="plan-join" fallback="/plans" locked={done}
    onLeft={() => { if (sent.current) banner.show(plan?.joinMode === "approval" ? planRequestSent : planJoined); }}>
    {(close) => {
      closeRef.current = close;
      return <>
        {host ? <View testID="plan-join-host" accessible accessibilityLabel={`${hostName}, host`} className="items-center gap-2">
          <Avatar name={host.name} photo={host.photo} size={76} />
          <Text className={type.supportingStrong} style={{ color: colors.lowBody }}>{`${hostName} · Host`}</Text>
        </View> : null}
        <Text testID="plan-join-title" accessibilityRole="header" className="mt-4 text-center font-jakarta-semibold text-[34px] leading-[40px] tracking-[-0.6px] text-ink">{words.title}</Text>
        {plan ? <View testID="plan-join-plan" className="mt-4 self-stretch rounded-[18px] border-[1px] px-4 py-3" style={{ backgroundColor: colors.lowCard, borderColor: colors.lowOutline }}>
          <Text className={cn(type.cardTitle, "text-center text-ink")}>{plan.title}</Text>
          <Text className={cn(type.supporting, "text-center")} style={{ color: colors.lowBody }}>{shortDate(plan.startsAt)} · {timeOfDay(plan.startsAt)} · {plan.place}</Text>
        </View> : null}
        <Text testID="plan-join-reassurance" className="mt-4 text-center font-jakarta text-[16px] leading-[24px]" style={{ color: colors.lowBody }}>{words.reassurance(hostName)}</Text>
        <View className="mt-6 self-stretch">
          <SlideToConfirm testID="plan-join-slide" label={words.slide} doneLabel={words.done} describe={`${words.title}: ${plan?.title ?? ""}`} done={done} onConfirm={confirm} />
        </View>
        <Pressable testID="plan-join-cancel" accessibilityRole="button" onPress={close} disabled={done}
          className={cn("mt-2 min-h-[48px] items-center justify-center px-5 active:opacity-60", done ? "opacity-0" : "")}>
          <Text className={cn(type.action, "underline")} style={{ color: colors.lowBody }}>Cancel</Text>
        </Pressable>
      </>;
    }}
  </PopUp>;
}
