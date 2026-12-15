import { useLocalSearchParams } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { Avatar } from "@/components/app/community-detail/Avatar";
import { friendsInterestedIn } from "@/components/app/plans/PlanActions";
import { PopUp } from "@/components/app/plans/PopUp";
import type { Member } from "@/data/demo";
import { banner, interestedMarked } from "@/lib/banner";
import { firstName } from "@/lib/communityDetail";
import { tick } from "@/lib/haptics";
import { person, planById } from "@/lib/planData";
import { interestedFriendsLine, interestedFriendsWords as words } from "@/lib/planDetail";
import { planParticipation, usePlanParticipation } from "@/lib/planParticipation";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

/**
 * Opens after Interested when friends are interested in the same plan: their faces, their names and one button.
 * The "Marked as interested" notification follows once the panel has left, like the other plan pop-ups.
 */
export default function PlanInterestedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const state = usePlanParticipation();
  const plan = planById(id);
  const friends = plan ? friendsInterestedIn(plan, state).map(person).filter((m): m is Member => !!m) : [];

  return <PopUp testID="plan-interested-popup" fallback="/plans" onLeft={() => {
    if (plan && planParticipation.get().interested.includes(plan.id)) banner.show(interestedMarked(plan.title));
  }}>
    {(close) => <>
      <View testID="plan-interested-faces" className="flex-row items-center justify-center gap-3">
        {friends.map((friend) => <Avatar key={friend.id} name={friend.name} photo={friend.photo} size={64} ring />)}
      </View>
      <Text testID="plan-interested-title" accessibilityRole="header" className="mt-4 text-center font-jakarta-semibold text-[34px] leading-[40px] tracking-[-0.6px] text-ink">{words.title}</Text>
      {plan ? <Text className={cn(type.cardTitle, "mt-3 text-center text-ink")}>{plan.title}</Text> : null}
      <Text testID="plan-interested-body" className="mt-2 text-center font-jakarta text-[16px] leading-[24px]" style={{ color: colors.lowBody }}>
        {interestedFriendsLine(friends.map((friend) => firstName(friend.name)))}
      </Text>
      <Pressable testID="plan-interested-done" accessibilityRole="button" onPress={() => { tick(); close(); }}
        className="mt-6 min-h-[56px] self-stretch items-center justify-center rounded-[16px] border-[1px] border-low-outline bg-low-card px-5 active:opacity-80">
        <Text className={cn(type.action, "text-ink")}>{words.done}</Text>
      </Pressable>
    </>}
  </PopUp>;
}
