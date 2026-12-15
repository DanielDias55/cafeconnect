import { useRouter } from "expo-router";
import { Pressable, Share, Text, View } from "react-native";

import { CardIcon, type CardIconName } from "@/components/app/communities/CardIcon";
import { FigmaIcon } from "@/components/app/communities/FigmaIcon";
import { currentMemberId, friendIds, type Plan } from "@/data/demo";
import { banner, discussionSoon, interestedMarked, planSaved, sharingUnavailable } from "@/lib/banner";
import { tick } from "@/lib/haptics";
import { attendees, chatLabel, interestedFriends, planJoinLabel, type PlanParticipation, planStatus } from "@/lib/planDetail";
import { planParticipation, usePlanParticipation } from "@/lib/planParticipation";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

import { DashedOutline } from "./Soon";

const round = "h-[44px] w-[44px] items-center justify-center rounded-full border-[1px] border-charcoal/10 bg-paper active:opacity-70";

/** A round control over the photo; fixed paper and charcoal, because the photo stays bright in dark appearance. */
export function PhotoButton({ icon, label, onPress, testID }: { icon: CardIconName; label: string; onPress: () => void; testID: string }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className={round}>
    <CardIcon name={icon} size={22} onPhoto />
  </Pressable>;
}

/** Keeps a plan for later, or asks before removing it again. Separate from Interested. */
export function PlanSaveButton({ plan, testID }: { plan: Plan; testID: string }) {
  const router = useRouter();
  const saved = usePlanParticipation().saved.includes(plan.id);
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ selected: saved }} aria-selected={saved}
    accessibilityLabel={`${saved ? "Unsave" : "Save"} ${plan.title}`}
    onPress={() => {
      tick();
      if (saved) {
        router.push({ pathname: "/plan-undo", params: { id: plan.id, kind: "save" } });
        return;
      }
      planParticipation.save(plan.id);
      banner.show(planSaved);
    }} className={round}>
    {saved ? <CardIcon name="unsave" size={22} onPhoto /> : <FigmaIcon name="saved" width={20} tone="onPhoto" />}
  </Pressable>;
}

export async function sharePlan(plan: Plan) {
  try {
    await Share.share({ message: `${plan.title}, a plan in Aarhus on CaféConnect` });
  } catch {
    banner.show(sharingUnavailable);
  }
}

export function PlanShareButton({ plan, testID }: { plan: Plan; testID: string }) {
  return <PhotoButton testID={testID} icon="share" label={`Share ${plan.title}`} onPress={() => sharePlan(plan)} />;
}

/** The friends, among those interested in a plan, that the pop-up after Interested names. */
export const friendsInterestedIn = (plan: Plan, state: PlanParticipation): string[] =>
  interestedFriends(plan.interestedIds, attendees(plan, currentMemberId, state), friendIds, currentMemberId);

/**
 * A quick "maybe": on or off at a tap. It puts the plan under My plans and tells the person their friends will see it.
 * When friends are interested too, a pop-up names them first and the notification follows once it has left.
 */
export function InterestedButton({ plan, testID }: { plan: Plan; testID: string }) {
  const colors = useThemeColors();
  const router = useRouter();
  const state = usePlanParticipation();
  const on = state.interested.includes(plan.id);
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ selected: on }} aria-selected={on}
    accessibilityLabel={on ? `Interested in ${plan.title}, tap to remove` : `Mark ${plan.title} as interested`}
    onPress={() => {
      tick();
      planParticipation.toggleInterested(plan.id);
      if (on) return;
      if (friendsInterestedIn(plan, state).length > 0) router.push({ pathname: "/plan-interested", params: { id: plan.id } });
      else banner.show(interestedMarked(plan.title));
    }}
    className="min-h-[48px] flex-row items-center justify-center gap-2 rounded-[14px] border-[1px] px-3 active:opacity-80"
    style={{ backgroundColor: on ? colors.lowSelected : colors.lowCard, borderColor: on ? colors.lowSelectedOutline : colors.lowOutline }}>
    {on ? <CardIcon name="check" size={18} tone="selected" /> : <FigmaIcon name="star" width={20} />}
    <Text className={type.action} style={{ color: on ? colors.lowSelectedText : colors.iconTint }}>Interested</Text>
  </Pressable>;
}

/**
 * The plan's main step. Joining opens the slide pop-up (straight in, or a request, as the host chose); once in or
 * asked, the button takes it back through the pop-up that asks first. A full or ended plan cannot be joined.
 */
export function PlanJoinButton({ plan, testID }: { plan: Plan; testID: string }) {
  const colors = useThemeColors();
  const router = useRouter();
  const status = planStatus(plan, currentMemberId, usePlanParticipation(), Date.now());
  const label = planJoinLabel(status, plan.joinMode);
  if (status === "full" || status === "ended") {
    return <View testID={testID} accessible accessibilityLabel={label} accessibilityState={{ disabled: true }}
      className="min-h-[48px] items-center justify-center rounded-[14px] px-5" style={{ backgroundColor: colors.lowChip }}>
      <Text className={type.action} style={{ color: colors.lowBody }}>{label}</Text>
    </View>;
  }
  const undo = status === "going" || status === "requested";
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={`${label}: ${plan.title}`}
    onPress={() => {
      tick();
      if (undo) router.push({ pathname: "/plan-undo", params: { id: plan.id, kind: status === "going" ? "leave" : "request" } });
      else router.push({ pathname: "/plan-join", params: { id: plan.id } });
    }}
    // The button is only as wide as its words. The same roles as the community Join button: accent fill with a white label to join, a quiet outline to take it back.
    className={cn("min-h-[48px] flex-row items-center justify-center gap-2 rounded-[14px] border-[1px] px-5 active:opacity-80", undo ? "border-low-outline bg-low-card" : "border-brand bg-brand")}>
    <CardIcon name={undo ? "close" : "plus"} size={20} tone={undo ? "ink" : "onAccent"} />
    <Text className={cn(type.action, undo ? "text-ink" : "text-white")}>{label}</Text>
  </Pressable>;
}

/** The chat does not exist yet: the button keeps a dashed outline and only says the discussion is coming. */
export function ChatButton({ communityPlan, testID }: { communityPlan: boolean; testID: string }) {
  const colors = useThemeColors();
  const label = chatLabel(communityPlan);
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={`${label}, coming soon`}
    onPress={() => { tick(); banner.show(discussionSoon); }}
    className="min-h-[48px] flex-row items-center justify-center gap-2 px-4 active:opacity-70">
    <DashedOutline radius={14} color={colors.lowOutline} />
    <FigmaIcon name="send" width={18} />
    <Text className={type.action} style={{ color: colors.lowBody }}>{label}</Text>
  </Pressable>;
}
