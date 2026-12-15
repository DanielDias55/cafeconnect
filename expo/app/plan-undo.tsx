import { useLocalSearchParams } from "expo-router";
import { useCallback, useRef } from "react";
import { Pressable, Text, View } from "react-native";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { FigmaIcon } from "@/components/app/communities/FigmaIcon";
import { Avatar } from "@/components/app/community-detail/Avatar";
import { PopUp } from "@/components/app/plans/PopUp";
import { currentMemberId } from "@/data/demo";
import { banner, planLeft, planRequestWithdrawn, planUnsaved } from "@/lib/banner";
import { firstName } from "@/lib/communityDetail";
import { tick } from "@/lib/haptics";
import { person, planById } from "@/lib/planData";
import { isPlanUndoKind, planUndoConfirm } from "@/lib/planDetail";
import { planParticipation } from "@/lib/planParticipation";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

const done = { leave: planLeft, request: planRequestWithdrawn, save: planUnsaved } as const;

/**
 * Asks before leaving a plan, withdrawing a request or removing a save. A plain button confirms (no slider); the
 * link under it or a tap outside keeps things as they are. The notification says what was done once the panel has left.
 */
export default function PlanUndoScreen() {
  const params = useLocalSearchParams<{ id: string; kind: string }>();
  const kind = isPlanUndoKind(params.kind) ? params.kind : "save";
  const colors = useThemeColors();
  const plan = planById(params.id);
  const host = plan ? person(plan.hostId) : undefined;
  const hostName = host ? firstName(host.name) : undefined;
  const title = plan?.title ?? "this plan";
  const words = planUndoConfirm[kind];
  const body = kind === "request" ? planUndoConfirm.request.body(title, hostName) : planUndoConfirm[kind].body(title);
  const undone = useRef(false);

  const confirm = useCallback((close: () => void) => {
    if (undone.current || !plan) return;
    undone.current = true;
    tick();
    if (kind === "leave") planParticipation.leave(plan, currentMemberId);
    else if (kind === "request") planParticipation.withdraw(plan.id);
    else planParticipation.unsave(plan.id);
    close();
  }, [plan, kind]);

  return <PopUp testID="plan-undo" fallback="/plans" onLeft={() => { if (undone.current) banner.show(done[kind]); }}>
    {(close) => <>
      {kind === "request" && host
        ? <View testID="plan-undo-host" accessible accessibilityLabel={`${hostName}, host`} className="items-center gap-2">
          <Avatar name={host.name} photo={host.photo} size={76} />
          <Text className={type.supportingStrong} style={{ color: colors.lowBody }}>{`${hostName} · Host`}</Text>
        </View>
        : <View className="h-[76px] w-[76px] items-center justify-center rounded-full border-[1px]" style={{ backgroundColor: colors.lowSelected, borderColor: colors.lowSelectedOutline }}>
          {kind === "save" ? <FigmaIcon name="saved" width={32} tone="selected" /> : <CardIcon name="calendar" size={32} tone="selected" />}
        </View>}
      <Text testID="plan-undo-title" accessibilityRole="header" className="mt-4 text-center font-jakarta-semibold text-[34px] leading-[40px] tracking-[-0.6px] text-ink">{words.title}</Text>
      <Text testID="plan-undo-body" className="mt-3 text-center font-jakarta text-[16px] leading-[24px]" style={{ color: colors.lowBody }}>{body}</Text>
      <Pressable testID="plan-undo-confirm" accessibilityRole="button" onPress={() => confirm(close)}
        className="mt-6 min-h-[56px] self-stretch items-center justify-center rounded-[16px] border-[1px] border-ink bg-ink px-5 active:opacity-80">
        <Text className={cn(type.action, "text-low-card")}>{words.confirm}</Text>
      </Pressable>
      <Pressable testID="plan-undo-keep" accessibilityRole="button" onPress={close} className="mt-[10px] min-h-[48px] items-center justify-center px-5 active:opacity-60">
        <Text className={cn(type.action, "underline")} style={{ color: colors.lowBody }}>{words.keep}</Text>
      </Pressable>
    </>}
  </PopUp>;
}
