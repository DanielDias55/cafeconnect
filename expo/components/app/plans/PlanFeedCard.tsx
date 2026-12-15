import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { FigmaIcon } from "@/components/app/communities/FigmaIcon";
import { Pill } from "@/components/app/communities/Pill";
import { Avatar } from "@/components/app/community-detail/Avatar";
import { HostLine } from "@/components/app/HostLine";
import { currentMemberId, friendIds, type Plan } from "@/data/demo";
import { attendeeStack, firstName } from "@/lib/communityDetail";
import { cardWhen, costLabel, dateParts, friendsLabel, ownStatus, spotsLabel } from "@/lib/planCards";
import { communityOf, person } from "@/lib/planData";
import { attendees, planStatus } from "@/lib/planDetail";
import { friendsGoingCount } from "@/lib/planFilters";
import { StatusBadge } from "@/components/app/StatusBadge";
import { FriendsMark } from "./FriendsMark";
import { usePlanParticipation } from "@/lib/planParticipation";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

/** Up to four people who are going, overlapping, with a plus when more are coming. */
export function AttendeeStack({ ids }: { ids: readonly string[] }) {
  const colors = useThemeColors();
  const stack = attendeeStack(ids);
  const shown = stack.shown.flatMap((id) => person(id) ?? []);
  if (shown.length === 0) return null;
  return <View className="flex-row items-center" accessible accessibilityLabel={`${ids.length} going`}>
    {shown.map((m, i) => <View key={m.id} style={{ marginLeft: i === 0 ? 0 : -8 }}><Avatar name={m.name} photo={m.photo} size={28} /></View>)}
    {stack.more ? <View className="h-[28px] w-[28px] items-center justify-center rounded-full border-[1px]" style={{ marginLeft: -8, backgroundColor: colors.lowChip, borderColor: colors.lowOutline }}>
      <CardIcon name="plus" size={14} tone="muted" />
    </View> : null}
  </View>;
}

/**
 * A plan in the Plans list: title first, with the reader's own status beside it and the organiser under it. With a picture, the picture leads and carries the day; without one, the full date sits
 * beside the calendar icon under the title. Either way the card says who organises, when, where, who is coming, how much room is left and the cost.
 * The whole card opens the plan.
 */
export function PlanFeedCard({ plan }: { plan: Plan }) {
  const colors = useThemeColors();
  const router = useRouter();
  const state = usePlanParticipation();
  const going = attendees(plan, currentMemberId, state);
  const status = planStatus(plan, currentMemberId, state, Date.now());
  const host = person(plan.hostId);
  const community = communityOf(plan);
  const friends = friendsLabel(friendsGoingCount(going, friendIds));
  const start = new Date(plan.startsAt);
  const weekday = start.toLocaleDateString("en-GB", { weekday: "long" });
  const { day, month } = dateParts(plan.startsAt);
  const own = ownStatus(status, state.interested.includes(plan.id));
  const organiser = community ? community.name : host ? `Hosted by ${firstName(host.name)}` : undefined;

  return <Pressable testID={`plan-card-${plan.id}`} accessibilityRole="button" accessibilityLabel={`Open ${plan.title}`}
    onPress={() => router.push(`/plan/${plan.id}`)} className="rounded-[20px] bg-low-card active:opacity-90" style={{ boxShadow: `0 6px 20px ${colors.cardShadow}` }}>
    <View className="overflow-hidden rounded-[20px] border-[1px]" style={{ borderColor: colors.lowOutline }}>
      {plan.photo === undefined ? null : <View testID={`plan-photo-${plan.id}`} className="bg-low-media" style={{ aspectRatio: 16 / 9 }}>
        <Image source={plan.photo} style={{ width: "100%", height: "100%" }} contentFit="cover" accessibilityLabel={`Photo for ${plan.title}`} />
        {/* Fixed paper and charcoal: the photo under the date stays bright in dark appearance too. */}
        <View accessible accessibilityLabel={`${weekday} ${day} ${month}`} className="absolute bottom-3 right-3 min-w-[52px] items-center rounded-[14px] bg-paper px-3 py-1">
          <Text className={cn(type.cardTitle, "text-charcoal")}>{day}</Text>
          <Text className={cn(type.badge, "text-charcoal")}>{month}</Text>
        </View>
      </View>}
      <View className="flex-row gap-3 p-4">
        <View className="flex-1 gap-2">
          <View className="flex-row items-start gap-2">
            <Text accessibilityRole="header" numberOfLines={2} className={cn(type.cardTitle, "flex-1 text-ink")}>{plan.title}</Text>
            {own ? <StatusBadge testID={`plan-status-${plan.id}`} {...own} /> : null}
          </View>
          {organiser === undefined ? null : <HostLine testID={`plan-host-${plan.id}`} name={(community ?? host)?.name ?? ""} photo={(community ?? host)?.photo} label={organiser} />}
          <View className="gap-1">
            <View className="flex-row items-center gap-2">
              <CardIcon name="calendar" size={16} tone="brand" />
              <Text testID={`plan-when-${plan.id}`} className={cn(type.chip, "flex-1")} style={{ color: colors.lowBody }}>{cardWhen(plan.startsAt, plan.photo !== undefined)}</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <FigmaIcon name="location" width={16} tone="brand" />
              <Text numberOfLines={1} className={cn(type.chip, "flex-1")} style={{ color: colors.lowBody }}>{plan.place} · {plan.neighbourhood}</Text>
            </View>
          </View>
          <Text numberOfLines={2} className={type.supporting} style={{ color: colors.lowBody }}>{plan.about}</Text>
          <View className="flex-row flex-wrap gap-2">
            {plan.joinMode === "approval" ? <Pill label="Host approves" /> : null}
            {plan.interests.map((interest) => <Pill key={interest} label={interest} />)}
          </View>
          {friends ? <View className="flex-row items-center gap-2">
            <FriendsMark />
            <Text className={cn(type.chip, "flex-1")} style={{ color: colors.lowBody }}>{friends}</Text>
          </View> : null}
          <View className="mt-1 flex-row items-center gap-2 border-t-[1px] pt-3" style={{ borderColor: colors.lowOutline }}>
            <AttendeeStack ids={going} />
            <Text className={cn(type.meta, "flex-1")} style={{ color: colors.lowMuted }}>{spotsLabel(plan.spots, going.length)}</Text>
            <Text testID={`plan-cost-${plan.id}`} className={cn(type.chip, "text-ink")}>{costLabel(plan.price)}</Text>
          </View>
        </View>
      </View>
    </View>
  </Pressable>;
}
