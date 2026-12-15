import { Pressable, Text, View } from "react-native";

import { Pill } from "@/components/app/communities/Pill";
import { Avatar } from "@/components/app/community-detail/Avatar";
import type { Member } from "@/data/demo";
import { interestLine, type MemberEntry, memberLabels } from "@/lib/communityMembers";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

/**
 * One person in a community's members list: picture, name with their role and state beside it, their own line when
 * they wrote one, and one interest. `personal` is the roomier card used in small communities; otherwise a compact row.
 */
export function MemberRow({ entry, personal, last, onPress }: { entry: MemberEntry<Member>; personal: boolean; last: boolean; onPress: () => void }) {
  const colors = useThemeColors();
  const { person } = entry;
  const labels = memberLabels(entry);
  const interest = interestLine(entry);
  return (
    <Pressable
      testID={`member-${person.id}`}
      accessibilityRole="button"
      accessibilityLabel={[person.name, ...labels, person.tagline, interest?.text].filter(Boolean).join(". ")}
      accessibilityHint="Profiles are coming soon"
      onPress={onPress}
      className={cn("flex-row gap-3 active:opacity-70", personal ? "rounded-[16px] border-[1px] bg-low-card p-4" : "min-h-[64px] items-center py-3")}
      style={personal ? { borderColor: colors.lowOutline } : last ? undefined : { borderBottomWidth: 1, borderColor: colors.lowOutline }}
    >
      <Avatar name={person.name} photo={person.photo} size={personal ? 56 : 44} />
      <View className="flex-1 gap-[2px]">
        <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
          <Text testID={`member-name-${person.id}`} className={cn(type.supportingStrong, "text-ink")} style={{ flexShrink: 1 }}>{person.name}</Text>
          {labels.map((label) => (
            <Pill key={label} small label={label} tone={label === "Host" ? "accent" : label === "You" || label === "New member" ? "outline" : "tag"} />
          ))}
        </View>
        {person.tagline ? (
          <Text testID={`member-tagline-${person.id}`} numberOfLines={personal ? undefined : 1} className={type.meta} style={{ color: colors.lowBody }}>
            “{person.tagline}”
          </Text>
        ) : null}
        {interest ? (
          <Text className={cn(type.badge, interest.shared ? "text-brand-deep" : undefined)} style={interest.shared ? undefined : { color: colors.lowMuted }}>
            {interest.text}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
