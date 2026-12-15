import { Image } from "expo-image";
import { type ReactNode, useEffect } from "react";
import { FlatList, Pressable, Switch, Text, View } from "react-native";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { Pill } from "@/components/app/communities/Pill";
import { type Community, type CommunityPost, type Member, members } from "@/data/demo";
import { usePostSeen, usePostView } from "@/lib/activityViews";
import { firstName, type JoinStatus, type Span, noticesTitle, relativeDay, viewCount, viewsLabel } from "@/lib/communityDetail";
import { communityMembership, useCommunityMembership } from "@/lib/communityMembership";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { Avatar } from "./Avatar";

/** How many faces the Members card previews. */
const MEMBERS_PREVIEW = 8;

const person = (id: string): Member | undefined => members.find((m) => m.id === id);

/** A section heading with its trailing "View all": a link when `onLink` is given, a plain label until that page is designed. */
export function Heading({ title, link, onLink, testID }: { title: string; link?: string; onLink?: () => void; testID?: string }) {
  return <View className="flex-row items-center justify-between gap-2">
    <Text accessibilityRole="header" className={cn(type.sectionHeading, "flex-1 text-ink")}>{title}</Text>
    {link === undefined ? null : onLink === undefined ? <Text className={cn(type.chip, "text-brand-deep underline")}>{link}</Text>
      // The words keep their place; the target around them is 44 tall without pushing the heading apart.
      : <Pressable testID={testID} accessibilityRole="link" accessibilityLabel={`${link}: ${title}`} onPress={onLink}
          className="-my-[9px] min-h-[44px] min-w-[44px] items-end justify-center pl-2 active:opacity-60">
          <Text className={cn(type.chip, "text-brand-deep underline")}>{link}</Text>
        </Pressable>}
  </View>;
}

function Surface({ children, className, testID }: { children: ReactNode; className?: string; testID?: string }) {
  const colors = useThemeColors();
  return <View testID={testID} className={cn("rounded-[16px] border-[1px] bg-low-card", className)} style={{ borderColor: colors.lowOutline }}>{children}</View>;
}

/** A short message where a section has nothing to show yet. */
export function Quiet({ text, testID }: { text: string; testID?: string }) {
  const colors = useThemeColors();
  return <Surface testID={testID} className="px-4 py-5">
    <Text className={cn(type.supporting, "text-center")} style={{ color: colors.lowMuted }}>{text}</Text>
  </Surface>;
}

/** The switch for a notice whenever this community posts a new plan. Demo only: no notice is sent yet. */
export function LoopCard({ community }: { community: Community }) {
  const colors = useThemeColors();
  const on = useCommunityMembership().notified.includes(community.id);
  return <Surface className="flex-row items-center gap-3 p-4">
    <View className="h-[44px] w-[44px] items-center justify-center rounded-full" style={{ backgroundColor: colors.lowChip }}>
      <CardIcon name="bell" size={22} />
    </View>
    <View className="flex-1 gap-[2px]">
      <Text className={cn(type.supportingStrong, "text-ink")}>{noticesTitle}</Text>
      <Text className={type.meta} style={{ color: colors.lowMuted }}>Get notified whenever a new plan is posted.</Text>
    </View>
    <Switch testID="loop-switch" accessibilityLabel="Notify me about new plans" value={on}
      onValueChange={() => communityMembership.toggleNotified(community.id)}
      trackColor={{ false: colors.lowOutline, true: colors.lowSelectedOutline }} thumbColor={colors.lowCard} />
  </Surface>;
}

/** Who is in the community: a sideways row of people, the total, and what joining unlocks. */
export function MembersCard({ community, status }: { community: Community; status: JoinStatus }) {
  const colors = useThemeColors();
  // A preview: the first few faces; everyone is behind "View all".
  const people = (community.memberIds ?? []).slice(0, MEMBERS_PREVIEW).flatMap((id) => person(id) ?? []);
  return <Surface testID="members-card" className="py-4">
    <FlatList horizontal data={people} keyExtractor={(m) => m.id} showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 12, flexGrow: 1, justifyContent: "center" }}
      renderItem={({ item }) => <View className="w-[56px] items-center gap-1">
        <Avatar name={item.name} photo={item.photo} size={48} />
        <Text numberOfLines={1} className={type.badge} style={{ color: colors.lowBody }}>{firstName(item.name)}</Text>
      </View>} />
    <Text className={cn(type.supportingStrong, "mt-3 text-center text-ink")}>{community.memberCount} members</Text>
    {status === "member" ? null : <View className="mt-1 flex-row items-center justify-center gap-2 px-4">
      <CardIcon name="info" size={16} tone="muted" />
      <Text className={type.meta} style={{ color: colors.lowMuted }}>
        {status === "requested" ? "The chat unlocks once you’re accepted" : "Join the community to unlock the chat"}
      </Text>
    </View>}
  </Surface>;
}

/** A post in the Activity list that counts its own view; `register` hands its check to the page's scroll handler. */
export function TrackedPost({ post, frame, register }: { post: CommunityPost; frame: Span; register: (check: () => void) => () => void }) {
  const view = usePostView(post.id, frame);
  useEffect(() => register(view.check), [register, view.check]);
  return <View ref={view.ref} collapsable={false} onLayout={view.check}><ActivityPost post={post} /></View>;
}

/** One post: who shared it, its photo and label, the words, the day and how many people viewed it. Its menu waits for a later page. */
export function ActivityPost({ post }: { post: CommunityPost }) {
  const colors = useThemeColors();
  const author = person(post.authorId);
  const views = viewsLabel(viewCount(post.views, usePostSeen(post.id)));
  return <View testID={`post-${post.id}`}>
    <View className="flex-row items-center gap-3">
      <Avatar name={author?.name ?? "Member"} photo={author?.photo} />
      <View className="flex-1">
        <Text className={cn(type.supportingStrong, "text-ink")}>{author ? firstName(author.name) : "Member"}</Text>
        <Text className={type.meta} style={{ color: colors.lowMuted }}>{post.kind === "announcement" ? "New announcement" : "Member post"}</Text>
      </View>
      <View className="h-[44px] w-[44px] items-center justify-center"><CardIcon name="more" size={22} /></View>
    </View>
    {post.photo === undefined ? null : <View className="mt-3 overflow-hidden rounded-[16px] border-[1px] bg-low-media" style={{ aspectRatio: 4 / 3, borderColor: colors.lowOutline }}>
      <Image source={post.photo} style={{ width: "100%", height: "100%" }} contentFit="cover" accessibilityLabel="Photo shared with the post" />
      {post.tag === undefined ? null : <View className="absolute left-3 top-3"><Pill label={post.tag} tone="badge" /></View>}
    </View>}
    <Text className={cn(type.body, "mt-3 text-ink")}>{post.text}</Text>
    {/* Views are the only number a post shows, and everyone sees it; the day sits level with it. */}
    <View className="mt-2 flex-row items-center gap-[6px]">
      {/* The eye fills about half of its box, so a 20 box draws it as tall as the count's digits. */}
      <CardIcon name="eye" size={20} tone="brand" />
      <Text testID={`post-views-${post.id}`} className={cn(type.chip, "flex-1 text-ink")}>{views}</Text>
      <Text className={type.meta} style={{ color: colors.lowMuted }}>{relativeDay(post.postedAt, new Date())}</Text>
    </View>
  </View>;
}
