import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { type Community, currentMemberId, plans } from "@/data/demo";
import { cardBadges, isMember, upcomingPlan } from "@/lib/communityCards";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { HostLine } from "@/components/app/HostLine";
import { firstName } from "@/lib/communityDetail";
import { person } from "@/lib/planData";
import { StatusBadge } from "@/components/app/StatusBadge";
import { CardIcon } from "./CardIcon";
import { CardMedia } from "./CardMedia";
import { SaveButton, ShareButton } from "./CommunityActions";
import { FigmaIcon } from "./FigmaIcon";
import { Pill } from "./Pill";

/** A concise invitation to explore, with separate facts and one upcoming plan; the photo and the text open the community's page. */
export function CommunityCard({ community, reason }: { community: Community; reason?: string }) {
  const colors = useThemeColors();
  const router = useRouter();
  const open = () => router.push(`/community/${community.id}`);
  const member = isMember(community, currentMemberId);
  const badges = cardBadges(community.badges, community.atmosphere, member);
  const organiser = person(community.organiserId);
  const next = upcomingPlan(plans, community.id, Date.now());
  const date = next ? new Date(next.startsAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "";
  const time = next ? new Date(next.startsAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "";
  return <View testID={`card-${community.id}`} className="rounded-[20px] bg-low-card" style={{ boxShadow: `0 6px 20px ${colors.cardShadow}` }}>
    <View className="overflow-hidden rounded-[20px] border-[1px]" style={{ borderColor: colors.lowOutline }}>
      <View className="bg-low-media" style={{ aspectRatio: 366 / 414 }}>
        <CardMedia community={community} onPress={open} />
        <View className="absolute left-3 right-3 top-3 flex-row flex-wrap gap-1" pointerEvents="none">
          {badges.map((badge) => badge === "Member"
            ? <StatusBadge key={badge} testID={`member-badge-${community.id}`} label="Member" icon="check" strong onPhoto />
            : <Pill key={badge} label={badge} tone={badge === "New!" ? "accent" : "badge"} />)}
        </View>
      </View>
      <View className="p-4">
        <Pressable testID={`open-${community.id}`} accessibilityRole="button" onPress={open} className="active:opacity-80">
        <View className="flex-row flex-wrap gap-2">
          {community.tags.map((tag) => <Pill key={tag} label={tag} />)}
        </View>
        <Text accessibilityRole="header" numberOfLines={2} className={cn(type.cardTitle, "mt-3 text-ink")}>{community.name}</Text>
        {organiser ? <View className="mt-2"><HostLine testID={`host-${community.id}`} name={organiser.name} photo={organiser.photo} label={`Hosted by ${firstName(organiser.name)}`} /></View> : null}
        <View testID={`members-${community.id}`} className="mt-2 min-h-[22px] flex-row items-center gap-2">
          <CardIcon name="members" size={16} tone="brand" />
          <Text className={cn(type.chip, "flex-1")} style={{ color: colors.lowBody }}>{community.memberCount} members</Text>
        </View>
        <Text numberOfLines={3} ellipsizeMode="tail" className={cn(type.body, "mt-3")} style={{ color: colors.lowBody }}>{community.about}</Text>
        {next ? <View testID={`upcoming-${community.id}`} className="mt-3 flex-row items-center gap-3 rounded-[12px] border-[1px] p-3" style={{ borderColor: colors.lowOutline }}>
          <View className="h-[56px] w-[56px] overflow-hidden rounded-[10px] bg-low-media">
            {(next.photo ?? community.photo) !== undefined ? <Image source={next.photo ?? community.photo} style={{ width: "100%", height: "100%" }} contentFit="cover" accessibilityLabel={`Activity image for ${next.title}`} /> : <View className="flex-1 items-center justify-center"><CardIcon name="calendar" size={24} /></View>}
          </View>
          <View className="flex-1 gap-[2px]">
            <Text className={type.badge} style={{ color: colors.lowMuted }}>Upcoming Plan</Text>
            <Text numberOfLines={2} className={cn(type.supportingStrong, "text-ink")}>{next.title}</Text>
            <Text className={type.meta} style={{ color: colors.lowMuted }}>{date} · {time}</Text>
          </View>
        </View> : null}
        {reason !== undefined ? <View className="mt-3 flex-row items-center gap-2 rounded-[12px] bg-brand/10 px-3 py-2">
          <FigmaIcon name="discovery" width={20} tone="brand" />
          <Text className={cn(type.chip, "flex-1")} style={{ color: colors.lowBody }}>{reason}</Text>
        </View> : null}
        </Pressable>
        <View testID={`actions-${community.id}`} className="mt-4 flex-row gap-2 border-t-[1px] pt-3" style={{ borderColor: colors.lowOutline }}>
          <ShareButton community={community} />
          <SaveButton community={community} />
        </View>
      </View>
    </View>
  </View>;
}
