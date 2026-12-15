import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { FigmaIcon } from "@/components/app/communities/FigmaIcon";
import { Pill } from "@/components/app/communities/Pill";
import { currentMemberId, type Member, members, type Plan } from "@/data/demo";
import { attendeeStack, firstName, planMatch } from "@/lib/communityDetail";
import { PLAN_FROM_COMMUNITY } from "@/lib/planDetail";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { Avatar } from "./Avatar";

const person = (id: string): Member | undefined => members.find((m) => m.id === id);

/**
 * One plan inside its own community: the photo with the day on it, who hosts, when and where, who is coming,
 * a short description and why it suits the reader. The community's name is left out because the page already says it.
 * Tapping it opens the plan's page.
 */
export function PlanCard({ plan, past, width }: { plan: Plan; past: boolean; width: number }) {
  const colors = useThemeColors();
  const router = useRouter();
  const start = new Date(plan.startsAt);
  const day = start.toLocaleDateString("en-GB", { day: "2-digit" });
  const month = start.toLocaleDateString("en-GB", { month: "short" });
  const weekday = start.toLocaleDateString("en-GB", { weekday: "long" });
  const time = start.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const host = person(plan.hostId);
  const going = plan.attendeeIds.length;
  const stack = attendeeStack(plan.attendeeIds);
  const shown = stack.shown.flatMap((id) => person(id) ?? []);
  const match = planMatch(plan.interests, person(currentMemberId)?.interests ?? []);
  return <Pressable testID={`plan-${plan.id}`} accessibilityRole="button" accessibilityLabel={`Open ${plan.title}`} onPress={() => router.push({ pathname: "/plan/[id]", params: { id: plan.id, from: PLAN_FROM_COMMUNITY } })}
    className="overflow-hidden rounded-[16px] border-[1px] bg-low-card active:opacity-90" style={{ width, borderColor: colors.lowOutline }}>
    <View className="bg-low-media" style={{ aspectRatio: 16 / 9 }}>
      {plan.photo === undefined
        ? <View className="flex-1 items-center justify-center"><CardIcon name="calendar" size={32} tone="muted" /></View>
        : <Image source={plan.photo} style={{ width: "100%", height: "100%" }} contentFit="cover" accessibilityLabel={`Photo for ${plan.title}`} />}
      {/* Fixed paper and charcoal: the photo under the date stays bright in dark appearance too. */}
      <View accessible accessibilityLabel={`${weekday} ${day} ${month}`} className="absolute bottom-3 right-3 min-w-[52px] items-center rounded-[14px] bg-paper px-3 py-1">
        <Text className={cn(type.cardTitle, "text-charcoal")}>{day}</Text>
        <Text className={cn(type.badge, "text-charcoal")}>{month}</Text>
      </View>
    </View>
    <View className="flex-1 gap-3 p-4">
      {host ? <View className="flex-row items-center gap-2">
        <Avatar name={host.name} photo={host.photo} size={32} />
        <Text numberOfLines={1} className={cn(type.meta, "flex-1")} style={{ color: colors.lowMuted }}>Hosted by {firstName(host.name)}</Text>
      </View> : null}
      <View className="flex-row flex-wrap gap-2">
        {plan.recurring ? <View className="min-h-[28px] flex-row items-center gap-1 rounded-[10px] px-3" style={{ backgroundColor: colors.lowChip }}>
          <CardIcon name="repeat" size={14} tone="muted" />
          <Text className={type.badge} style={{ color: colors.lowBody }}>Recurring</Text>
        </View> : null}
        {plan.interests.map((interest) => <Pill key={interest} label={interest} />)}
      </View>
      <Text numberOfLines={2} className={cn(type.cardTitle, "text-ink")}>{plan.title}</Text>
      <View className="gap-1">
        <View className="flex-row items-center gap-2">
          <CardIcon name="calendar" size={16} tone="brand" />
          <Text className={cn(type.chip, "flex-1")} style={{ color: colors.lowBody }}>{weekday} · {time}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <FigmaIcon name="location" width={16} tone="brand" />
          <Text numberOfLines={1} className={cn(type.chip, "flex-1")} style={{ color: colors.lowBody }}>{plan.place}</Text>
        </View>
      </View>
      <Text numberOfLines={2} className={type.supporting} style={{ color: colors.lowBody }}>{plan.about}</Text>
      <View className="flex-row items-center gap-2">
        <View className="flex-row items-center">
          {shown.map((m, i) => <View key={m.id} className={i === 0 ? "" : "-ml-2"}><Avatar name={m.name} photo={m.photo} size={32} /></View>)}
          {/* The plus says more people are coming than the four shown. */}
          {stack.more ? <View testID={`plan-more-${plan.id}`} className="-ml-2 h-[32px] w-[32px] items-center justify-center rounded-full border-[1px]" style={{ backgroundColor: colors.lowChip, borderColor: colors.lowOutline }}>
            <CardIcon name="plus" size={16} />
          </View> : null}
        </View>
        <Text className={cn(type.meta, "flex-1")} style={{ color: colors.lowMuted }}>{going} {past ? "went" : "going"}</Text>
      </View>
      {match === undefined ? null : <View testID={`plan-match-${plan.id}`} className="mt-auto flex-row items-center gap-2 border-t-[1px] pt-3" style={{ borderColor: colors.lowOutline }}>
        <FigmaIcon name="discovery" width={18} tone="brand" />
        <Text className={cn(type.chip, "flex-1 text-brand-deep")}>Matches your interest in {match.toLowerCase()}</Text>
      </View>}
    </View>
  </Pressable>;
}
