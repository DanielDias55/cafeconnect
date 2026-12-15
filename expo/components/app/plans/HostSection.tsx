import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { Avatar } from "@/components/app/community-detail/Avatar";
import { type Community, plans, posts } from "@/data/demo";
import { hostPhotoRows, hostStats } from "@/lib/planDetail";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

function Stat({ value, label }: { value: number; label: string }) {
  const colors = useThemeColors();
  return <View accessible accessibilityLabel={`${value} ${label}`} className="flex-1 items-center">
    <Text className={cn(type.cardTitle, "text-ink")}>{value.toLocaleString("en-GB")}</Text>
    <Text className={type.badge} style={{ color: colors.lowBody }}>{label}</Text>
  </View>;
}

/**
 * "Your host" on a community plan, kept compact: the community with three numbers, six of its photos from edge to edge, and
 * the name row opens its own page, which holds everything else.
 */
export function HostSection({ community }: { community: Community }) {
  const colors = useThemeColors();
  const router = useRouter();
  const stats = hostStats(plans, community.id);
  const ownPlans = plans.filter((p) => p.communityId === community.id);
  const rows = hostPhotoRows([
    community.photo, ...(community.extraPhotos ?? []), ...ownPlans.flatMap((p) => [p.photo, ...(p.extraPhotos ?? [])]),
    ...posts.filter((post) => post.communityId === community.id && post.public).map((post) => post.photo),
    community.videoThumbnail, ...(community.hostPhotos ?? []),
  ]);
  return <View testID="plan-host" className="overflow-hidden rounded-[16px] border-[1px] bg-low-card p-4" style={{ borderColor: colors.lowOutline }}>
    <Pressable testID="plan-host-open" accessibilityRole="button" accessibilityLabel={`Open ${community.name}`} onPress={() => router.push(`/community/${community.id}`)}
      className="min-h-[56px] flex-row items-center gap-3 active:opacity-70">
      <Avatar name={community.name} photo={community.photo} size={56} />
      <View className="flex-1">
        <Text numberOfLines={2} className={cn(type.cardTitle, "text-ink")}>{community.name}</Text>
      </View>
      <View style={{ transform: [{ scaleX: -1 }] }}><CardIcon name="back" size={20} tone="muted" /></View>
    </Pressable>
    <View className="mt-3 flex-row border-t-[1px] pt-3" style={{ borderColor: colors.lowOutline }}>
      <Stat value={stats.plans} label="Plans" />
      <Stat value={community.memberCount} label="Members" />
      <Stat value={stats.attendees} label="Attendees" />
    </View>
    {/* The pictures run from one edge of the section to the other, so they undo its padding. */}
    {rows.length > 0 ? <View testID="plan-host-photos" className="-mx-4 -mb-4 mt-4 gap-[2px]">
      {rows.map((row, r) => <View key={r} className="flex-row gap-[2px]">
        {row.map((photo, i) => <View key={i} className="flex-1 bg-low-media" style={{ aspectRatio: 1 }}>
          <Image source={photo} style={{ width: "100%", height: "100%" }} contentFit="cover" accessibilityLabel={`${community.name}, photo ${r * row.length + i + 1}`} />
        </View>)}
      </View>)}
    </View> : null}
  </View>;
}
