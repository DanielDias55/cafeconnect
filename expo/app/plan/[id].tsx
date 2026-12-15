import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PinnedHeader } from "@/components/app/PinnedHeader";
import { CardIcon } from "@/components/app/communities/CardIcon";
import { CardMedia } from "@/components/app/communities/CardMedia";
import { FigmaIcon } from "@/components/app/communities/FigmaIcon";
import { Pill } from "@/components/app/communities/Pill";
import { Avatar, RING_ROOM } from "@/components/app/community-detail/Avatar";
import { Heading } from "@/components/app/community-detail/Sections";
import { FriendsMark } from "@/components/app/plans/FriendsMark";
import { HostSection } from "@/components/app/plans/HostSection";
import { ChatButton, InterestedButton, PhotoButton, PlanJoinButton, PlanSaveButton, PlanShareButton, sharePlan } from "@/components/app/plans/PlanActions";
import { currentMemberId, friendIds } from "@/data/demo";
import { firstName } from "@/lib/communityDetail";
import { readable } from "@/lib/layout";
import { costLabel, dateParts, friendsLabel, goingLabel, timeOfDay } from "@/lib/planCards";
import { communityOf, person, planById } from "@/lib/planData";
import { attendeeRow, attendees, capacityLabel, chatNote, pinnedPlanLine, planStatus, showsHost } from "@/lib/planDetail";
import { friendsGoingCount } from "@/lib/planFilters";
import { usePlanParticipation } from "@/lib/planParticipation";
import { useStatusBarTone } from "@/lib/statusBarTone";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

const MARGIN = 18;
// Height of the row that holds Back, below the status bar.
const BAR = 60;
// Height of the bottom bar above the bottom inset, until the bar has been measured.
const JOIN_BAR = 76;
// Room between the last section and the bottom bar: the page has no closing line.
const END_GAP = 28;
// A face in the "Who's going" row; every face keeps room for the friend ring so the pictures stay level.
const FACE = 48;

/**
 * One page for every plan. An individual plan shows its host; a community plan shows its community, links to it and
 * adds the compact "Your host" section. Joining, Interested, Save and Share work; what is not built yet keeps a dashed outline.
 */
export default function PlanDetailScreen() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const participation = usePlanParticipation();
  // Whether the header (photo or date) has scrolled up behind Back, so Back needs a surface of its own.
  const [headEnd, setHeadEnd] = useState(Number.POSITIVE_INFINITY);
  const [pastHead, setPastHead] = useState(false);
  // The bottom bar grows with the text size, so the page reserves its measured height (bottom inset included).
  const [barHeight, setBarHeight] = useState(JOIN_BAR + insets.bottom);
  const plan = planById(id);
  const hasPhoto = plan?.photo !== undefined;
  const back = () => (router.canGoBack() ? router.back() : router.replace("/plans"));

  // Light status text only while a photo is under it.
  useStatusBarTone(plan && hasPhoto && !pastHead ? "onPhoto" : "auto");

  if (!plan) {
    return <View className="flex-1 items-center justify-center bg-low-background px-6">
      <Text className={cn(type.cardTitle, "text-center text-ink")}>This plan isn’t available</Text>
      <Pressable accessibilityRole="button" onPress={back} className="mt-5 min-h-[48px] items-center justify-center rounded-[14px] bg-ink px-5 active:opacity-80">
        <Text className={cn(type.action, "text-low-card")}>Back to plans</Text>
      </Pressable>
    </View>;
  }

  const community = communityOf(plan);
  const host = person(plan.hostId);
  const hostName = host ? firstName(host.name) : undefined;
  const going = attendees(plan, currentMemberId, participation);
  const status = planStatus(plan, currentMemberId, participation, Date.now());
  const row = attendeeRow(going, plan.hostId, friendIds, currentMemberId);
  const faces = row.shown.flatMap((face) => { const member = person(face.id); return member ? [{ ...face, member }] : []; });
  const chatHint = chatNote(status);
  const friends = friendsLabel(friendsGoingCount(going, friendIds));
  const start = new Date(plan.startsAt);
  const longDay = start.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const { weekday, day, month } = dateParts(plan.startsAt);
  const time = timeOfDay(plan.startsAt);
  const cost = costLabel(plan.price);

  return <View className="flex-1 bg-low-background">
    <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false} scrollEventThrottle={16}
      onScroll={({ nativeEvent }) => setPastHead(nativeEvent.contentOffset.y > headEnd - insets.top - BAR)}
      contentContainerStyle={{ ...readable, paddingBottom: barHeight + END_GAP }}>
      {hasPhoto
        ? <View testID="plan-photo" className="bg-low-media" style={{ aspectRatio: 4 / 3 }} onLayout={({ nativeEvent }) => setHeadEnd(nativeEvent.layout.height)}>
          <CardMedia community={{ id: plan.id, name: plan.title, photo: plan.photo, extraPhotos: plan.extraPhotos, videoThumbnail: undefined, areas: [] }} />
          {/* A fade so the status bar and the round buttons stay clear on a bright photo. */}
          <LinearGradient pointerEvents="none" colors={[colors.photoScrim, colors.photoScrimClear]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: insets.top + BAR }} />
        </View>
        // A plan without a picture opens on its day instead of an empty picture area.
        : <View testID="plan-date-head" onLayout={({ nativeEvent }) => setHeadEnd(nativeEvent.layout.height)}
          style={{ paddingTop: insets.top + BAR + 16, paddingHorizontal: MARGIN, paddingBottom: 20, backgroundColor: colors.lowChip }}>
          <Text className={type.supportingStrong} style={{ color: colors.lowBody }}>{weekday}</Text>
          <Text className="font-jakarta-semibold text-[40px] leading-[48px] tracking-[-0.6px] text-ink">{day} {month}</Text>
          <Text className={type.supportingStrong} style={{ color: colors.lowBody }}>{time}</Text>
        </View>}
      {/* Save and Share stay on the header and scroll away with it; Back follows the reader. */}
      <View className="absolute flex-row gap-2" style={{ top: insets.top + 8, right: MARGIN }}>
        <PlanSaveButton testID="plan-save" plan={plan} />
        <PlanShareButton testID="plan-share" plan={plan} />
      </View>

      <View style={{ paddingHorizontal: MARGIN }} className="pt-4">
        {/* The organiser's picture starts level with the labels; the title runs under the labels, beside it. */}
        <View testID="plan-title-area" className="flex-row items-start gap-3">
          <View className="flex-1 gap-3">
            <View testID="plan-labels" className="flex-row flex-wrap gap-2">
              {community ? <Pill label="Community plan" tone="accent" /> : null}
              {plan.joinMode === "approval" ? <Pill label="Host approves" /> : null}
              {plan.interests.map((interest) => <Pill key={interest} label={interest} />)}
            </View>
            <Text testID="plan-title" accessibilityRole="header" className={cn(type.pageTitle, "text-ink")}>{plan.title}</Text>
          </View>
          {community
            ? <Pressable testID="plan-organiser" accessibilityRole="button" accessibilityLabel={`Organised by ${community.name}, open community`}
              onPress={() => router.push(`/community/${community.id}`)} className="min-h-[44px] max-w-[80px] items-center gap-1 active:opacity-70">
              <Avatar name={community.name} photo={community.photo} />
              <Text numberOfLines={2} className={cn(type.badge, "text-center")} style={{ color: colors.lowBody }}>{community.name}</Text>
            </Pressable>
            : host ? <View testID="plan-organiser" accessible accessibilityLabel={`Hosted by ${hostName}`} className="items-center gap-1">
              <Avatar name={host.name} photo={host.photo} />
              <Text className={type.badge} style={{ color: colors.lowBody }}>{hostName}</Text>
            </View> : null}
        </View>

        <View testID="plan-facts" className="mt-5 gap-3">
          <View accessible accessibilityLabel={`${longDay} at ${time}`} className="min-h-[22px] flex-row items-center gap-2">
            <CardIcon name="calendar" size={18} tone="brand" />
            <Text className={cn(type.supportingStrong, "flex-1 text-ink")}>{longDay} · {time}</Text>
          </View>
          <View className="min-h-[22px] flex-row items-center gap-2">
            <FigmaIcon name="location" width={18} tone="brand" />
            <Text testID="plan-place" className={cn(type.supportingStrong, "flex-1 text-ink")}>{plan.place}, {plan.neighbourhood}</Text>
          </View>
          <View className="min-h-[22px] flex-row items-center gap-2">
            <CardIcon name="members" size={18} tone="brand" />
            <Text testID="plan-going-count" className={cn(type.supportingStrong, "flex-1 text-ink")}>{goingLabel(going.length)}</Text>
          </View>
        </View>

      </View>

      <View style={{ paddingHorizontal: MARGIN }} className="mt-8">
        <Heading testID="plan-about-heading" title="About this plan" />
        <Text testID="plan-about" className={cn(type.body, "mt-2")} style={{ color: colors.lowBody }}>{plan.about}</Text>
      </View>

      <View style={{ paddingHorizontal: MARGIN }} className="mt-8">
        {/* One line: the title, how many friends (the small ring explains the ring around a friend's picture), and the spots pill at the far end. It wraps at large text sizes. */}
        <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
          <Text accessibilityRole="header" className={cn(type.sectionHeading, "text-ink")}>Who’s going</Text>
          {friends ? <View testID="plan-friends" accessible accessibilityLabel={friends} className="flex-row items-center gap-[6px]">
            <FriendsMark />
            <Text className={type.meta} style={{ color: colors.lowBody }}>{friends}</Text>
          </View> : null}
          <View testID="plan-capacity" accessible accessibilityLabel={`${going.length} of ${plan.spots} spots taken`} className="ml-auto"><Pill label={capacityLabel(going.length, plan.spots)} /></View>
        </View>
        {faces.length === 0 ? <Text testID="plan-going" className={cn(type.meta, "mt-1")} style={{ color: colors.lowMuted }}>Be the first to join</Text>
          // One sideways row that runs to the screen edges: the host first, then friends, then everyone else.
          : <FlatList testID="plan-attendees" horizontal data={faces} keyExtractor={(face) => face.id} showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -MARGIN, marginTop: 12 }} contentContainerStyle={{ paddingHorizontal: MARGIN, gap: 8 }}
            renderItem={({ item }) => {
              const name = item.me ? "You" : firstName(item.member.name);
              return <View testID={`plan-attendee-${item.id}`} accessible accessibilityLabel={[name, item.host ? "host" : undefined, item.friend ? "your friend" : undefined].filter(Boolean).join(", ")}
                className="w-[64px] items-center gap-1">
                <View className="items-center justify-center" style={{ width: FACE + RING_ROOM, height: FACE + RING_ROOM }}>
                  <Avatar name={item.member.name} photo={item.member.photo} size={FACE} ring={item.friend} />
                </View>
                <Text numberOfLines={1} className={cn(type.badge, "text-center")} style={{ color: colors.lowBody }}>{name}</Text>
                {/* A role is a small label, never a second line of plain text, so it cannot read as a surname. */}
                {item.host ? <Pill label="Host" small /> : null}
              </View>;
            }}
            ListFooterComponent={row.hidden > 0 ? <View testID="plan-attendees-more" accessible accessibilityLabel={`${row.hidden} more going`} className="w-[64px] items-center gap-1">
              <View className="items-center justify-center" style={{ width: FACE + RING_ROOM, height: FACE + RING_ROOM }}>
                <View className="items-center justify-center rounded-full" style={{ width: FACE, height: FACE, backgroundColor: colors.lowChip }}>
                  <Text className={type.badge} style={{ color: colors.lowBody }}>+{row.hidden}</Text>
                </View>
              </View>
              <Text className={type.badge} style={{ color: colors.lowBody }}>more</Text>
            </View> : undefined} />}
        <View className="mt-4"><ChatButton testID="plan-chat" communityPlan={community !== undefined} /></View>
        {chatHint ? <Text testID="plan-chat-note" className={cn(type.meta, "mt-2 text-center")} style={{ color: colors.lowMuted }}>{chatHint}</Text> : null}

        {community && showsHost(true, from) ? <>
          <View className="mt-8"><Heading title="Your host" /></View>
          <View className="mt-3"><HostSection community={community} /></View>
        </> : null}
      </View>
    </ScrollView>

    <View pointerEvents="box-none" className="absolute left-0 right-0 top-0">
      {pastHead ? <PinnedHeader testID="plan-bar" minHeight={BAR} title={plan.title}
        subtitle={pinnedPlanLine(community?.name, hostName, `${weekday} ${time}`)}
        shareLabel={`Share ${plan.title}`} onShare={() => sharePlan(plan)} /> : null}
      <View pointerEvents="box-none" className="flex-row" style={{ paddingTop: insets.top + 8, paddingHorizontal: MARGIN }}>
        <PhotoButton testID="plan-back" icon="back" label="Back" onPress={back} />
      </View>
    </View>

    {/* Positioned inline, like the community page's bar, so the page can reserve its measured height. */}
    <View testID="plan-join-bar" className="border-t-[1px]" onLayout={({ nativeEvent }) => setBarHeight(Math.ceil(nativeEvent.layout.height))}
      style={{ position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: colors.tabBar, borderColor: colors.lowOutline, paddingTop: 12, paddingBottom: insets.bottom + 12, paddingHorizontal: MARGIN }}>
      <View className="flex-row items-center gap-2" style={readable}>
        <View accessible accessibilityLabel={plan.price ? `${cost} per person` : "Free to join"} className="flex-1 pr-1">
          <Text testID="plan-cost" className={cn(type.cardTitle, "text-ink")}>{cost}</Text>
          {plan.price ? <Text className={type.badge} style={{ color: colors.lowBody }}>per person</Text> : null}
        </View>
        {/* Interested is a "maybe": once someone is going or has asked, it gives way so the button beside it keeps one line. */}
        {status === "going" || status === "requested" ? null : <InterestedButton testID="plan-interested" plan={plan} />}
        <PlanJoinButton testID="plan-join-button" plan={plan} />
      </View>
    </View>
  </View>;
}
