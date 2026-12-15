import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CardIcon, type CardIconName } from "@/components/app/communities/CardIcon";
import { CardMedia } from "@/components/app/communities/CardMedia";
import { JoinButton, SaveButton, ShareButton, shareCommunity } from "@/components/app/communities/CommunityActions";
import { Pill } from "@/components/app/communities/Pill";
import { PinnedHeader } from "@/components/app/PinnedHeader";
import { PageEnding } from "@/components/app/PageEnding";
import { Avatar } from "@/components/app/community-detail/Avatar";
import { FactLine } from "@/components/app/community-detail/FactLine";
import { PlanCard } from "@/components/app/community-detail/PlanCard";
import { TrackedPost, Heading, LoopCard, MembersCard, Quiet } from "@/components/app/community-detail/Sections";
import { banner, reportSent } from "@/lib/banner";
import { usePostChecks } from "@/lib/activityViews";
import { communities, currentMemberId, members, plans, posts } from "@/data/demo";
import { cardBadges, locationLabel } from "@/lib/communityCards";
import { firstName, hasMemberOnlyPosts, joinStatus, visiblePosts, postPreview, allPostsLabel, offersNotices, pinnedFacts, planCardWidth, planPreview, splitPlans } from "@/lib/communityDetail";
import { useCommunityMembership } from "@/lib/communityMembership";
import { communityEnding } from "@/lib/pageEndings";
import { readable } from "@/lib/layout";
import { useStatusBarTone } from "@/lib/statusBarTone";
import { useThemeColors } from "@/lib/theme";
import { tick } from "@/lib/haptics";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

const MARGIN = 18;
// Height of the row that holds Back, below the status bar.
const BAR = 60;
// Height of the Join and Save bar at the bottom, above the bottom inset, until the bar has been measured.
const JOIN_BAR = 76;
// Space between the page's ending and what follows it: the Join bar, or the screen's end for members.
const END_GAP = 8;
const END_GAP_MEMBER = 16;

/** A round control over the photo; fixed paper and charcoal, because the photo stays bright in dark appearance. */
function RoundButton({ icon, label, onPress, testID }: { icon: CardIconName; label: string; onPress: () => void; testID: string }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    className="h-[44px] w-[44px] items-center justify-center rounded-full border-[1px] border-charcoal/10 bg-paper active:opacity-70">
    <CardIcon name={icon} size={22} onPhoto />
  </Pressable>;
}

export default function CommunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const participation = useCommunityMembership();
  const [period, setPeriod] = useState<"upcoming" | "past">("upcoming");
  // Where the Join, Save and Share buttons end, and whether they have scrolled out of view.
  const [introEnd, setIntroEnd] = useState(Number.POSITIVE_INFINITY);
  const [passed, setPassed] = useState(false);
  // Whether the photo has scrolled up behind Back, so Back needs a surface of its own.
  const [photoEnd, setPhotoEnd] = useState(Number.POSITIVE_INFINITY);
  const [pastPhoto, setPastPhoto] = useState(false);
  const [plansWidth, setPlansWidth] = useState(0);
  // The Join bar grows with the text size, so the page reserves its measured height (bottom inset included).
  const [barHeight, setBarHeight] = useState(JOIN_BAR + insets.bottom);
  const community = communities.find((c) => c.id === id);
  const status = community ? joinStatus(community, currentMemberId, participation) : "none";
  const member = status === "member";
  const seenPosts = community ? visiblePosts(posts, community.id, member) : [];
  const { shown: shownPosts, hidden: hiddenPosts } = postPreview(seenPosts);
  const openActivity = () => { if (community) router.push({ pathname: "/community-activity/[id]", params: { id: community.id } }); };
  // Members have nothing left to request, so the bar is for people who can still join.
  const bar = !member && passed;
  // A post is viewed once all of it has stayed between the bar holding Back and the Join bar (or the screen's end).
  const { height: screenHeight } = useWindowDimensions();
  const postFrame = { top: insets.top + BAR, bottom: screenHeight - (bar ? barHeight : 0) };
  const postChecks = usePostChecks();
  const back = () => (router.canGoBack() ? router.back() : router.replace("/communities"));

  // Light status text while the photo is under it; the usual tone once the page surface takes over.
  useStatusBarTone(community && !pastPhoto ? "onPhoto" : "auto");

  // Back follows the reader down the page; Report stays on the photo and scrolls away with it. Once the photo is gone
  // the bar says which community this is and offers Share.
  const topBar = <View pointerEvents="box-none" className="absolute left-0 right-0 top-0">
    {pastPhoto && community ? <PinnedHeader testID="detail-bar" minHeight={BAR} title={community.name}
      subtitle={pinnedFacts(community.memberCount, community.neighbourhood, member)}
      shareLabel={`Share ${community.name}`} onShare={() => shareCommunity(community)} /> : null}
    <View pointerEvents="box-none" className="flex-row" style={{ paddingTop: insets.top + 8, paddingHorizontal: MARGIN }}>
      <RoundButton testID="detail-back" icon="back" label="Back to communities" onPress={back} />
    </View>
  </View>;

  if (!community) {
    return <View className="flex-1 items-center justify-center bg-low-background px-6">
      <Text className={cn(type.cardTitle, "text-center text-ink")}>This community isn’t available</Text>
      <Pressable accessibilityRole="button" onPress={back} className="mt-5 min-h-[48px] items-center justify-center rounded-[14px] bg-ink px-5 active:opacity-80">
        <Text className={cn(type.action, "text-low-card")}>Back to communities</Text>
      </Pressable>
    </View>;
  }

  const location = locationLabel(community.neighbourhood, member);
  const badges = cardBadges(community.badges, community.atmosphere, member);
  const organiser = members.find((m) => m.id === community.organiserId);
  const { upcoming, past } = splitPlans(plans, community.id, Date.now());
  const { shown: shownPlans, more: morePlans } = planPreview(period === "upcoming" ? upcoming : past);
  const planWidth = planCardWidth(shownPlans.length, plansWidth - MARGIN * 2);

  return <View className="flex-1 bg-low-background">
    <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false} scrollEventThrottle={16}
      onScroll={({ nativeEvent }) => {
        setPassed(nativeEvent.contentOffset.y > introEnd - insets.top - BAR);
        setPastPhoto(nativeEvent.contentOffset.y > photoEnd - insets.top - BAR);
        postChecks.checkAll();
      }}
      contentContainerStyle={{ ...readable, paddingBottom: member ? insets.bottom + END_GAP_MEMBER : barHeight + END_GAP }}>
      <View className="bg-low-media" style={{ aspectRatio: 1 }} onLayout={({ nativeEvent }) => setPhotoEnd(nativeEvent.layout.height)}>
        <CardMedia community={community} />
        {/* A fade so the status bar and the two round buttons stay clear on a bright photo. */}
        <LinearGradient pointerEvents="none" colors={[colors.photoScrim, colors.photoScrimClear]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: insets.top + BAR }} />
        <View className="absolute" style={{ top: insets.top + 8, right: MARGIN }}>
          <RoundButton testID="detail-report" icon="flag" label={`Report ${community.name}`}
            onPress={() => banner.show(reportSent)} />
        </View>
      </View>

      <View onLayout={({ nativeEvent }) => setIntroEnd(nativeEvent.layout.y + nativeEvent.layout.height)} style={{ paddingHorizontal: MARGIN }} className="pt-4">
        {/* The organiser sits beside the labels and the name together, centred on the pair. */}
        <View className="flex-row items-center gap-3">
          <View className="flex-1 gap-3">
            <View testID="detail-labels" className="flex-row flex-wrap gap-2">
              {badges.map((badge) => <Pill key={badge} label={badge} tone={badge === "New!" || badge === "Member" ? "accent" : "tag"} />)}
            </View>
            <Text testID="detail-name" accessibilityRole="header" className={cn(type.pageTitle, "text-ink")}>{community.name}</Text>
          </View>
          {organiser ? <View testID="detail-organiser" accessible accessibilityLabel={`Organised by ${firstName(organiser.name)}`} className="items-center gap-1">
            <Avatar name={organiser.name} photo={organiser.photo} />
            <Text className={type.badge} style={{ color: colors.lowBody }}>{firstName(organiser.name)}</Text>
          </View> : null}
        </View>
        <View className="mt-2">
          <FactLine facts={[
            { icon: "members", label: `${community.memberCount} members` },
            { icon: "location", label: location, describe: member ? `Location: ${location}` : "Location hidden until accepted" },
            ...(community.audience ? [{ icon: "person" as const, label: community.audience }] : []),
          ]} />
        </View>
        <Text className={cn(type.body, "mt-4")} style={{ color: colors.lowBody }}>{community.about}</Text>
        <View className="mt-3 flex-row flex-wrap gap-2">
          {community.tags.map((tag) => <Pill key={tag} label={tag} />)}
        </View>
        <View className="mt-5 flex-row"><JoinButton testID="join-main" community={community} /></View>
        <View className="mt-2 flex-row gap-2">
          <SaveButton testID="save-main" community={community} />
          <ShareButton testID="share-main" community={community} />
        </View>
      </View>

      <View style={{ paddingHorizontal: MARGIN }} className="mt-8">
        <Heading title="Plans" link={morePlans > 0 ? `View all (${shownPlans.length + morePlans})` : undefined} />
        <View accessibilityRole="tablist" className="mt-2 flex-row gap-2">
          {(["upcoming", "past"] as const).map((option) => {
            const selected = option === period;
            return <Pressable key={option} testID={`plans-${option}`} accessibilityRole="tab" aria-selected={selected} accessibilityState={{ selected }}
              onPress={() => setPeriod(option)} className="min-h-[44px] items-center justify-center rounded-full border-[1px] px-4 active:opacity-80"
              style={{ backgroundColor: selected ? colors.lowSelected : colors.lowChip, borderColor: selected ? colors.lowSelectedOutline : colors.lowChip }}>
              <Text className={type.chip} style={{ color: selected ? colors.lowSelectedText : colors.lowBody }}>{option === "upcoming" ? "Upcoming" : "Past"}</Text>
            </Pressable>;
          })}
        </View>
      </View>
      {shownPlans.length === 0
        ? <View style={{ paddingHorizontal: MARGIN }} className="mt-3"><Quiet testID="plans-empty" text={period === "upcoming" ? "No upcoming plans yet. New ones will appear here." : "No past plans yet."} /></View>
        : <View className="mt-3" onLayout={({ nativeEvent }) => setPlansWidth(nativeEvent.layout.width)}>
          {/* Cards wait for the measured width; side by side they stretch to the tallest. */}
          {plansWidth === 0 ? null : <ScrollView horizontal testID="plans-row" showsHorizontalScrollIndicator={false} scrollEnabled={shownPlans.length > 1}
            snapToInterval={planWidth + 12} decelerationRate="fast" contentContainerStyle={{ paddingHorizontal: MARGIN, gap: 12 }}>
            {shownPlans.map((plan) => <PlanCard key={plan.id} plan={plan} past={period === "past"} width={planWidth} />)}
          </ScrollView>}
        </View>}

      <View style={{ paddingHorizontal: MARGIN }}>
        {offersNotices(status, participation.saved.includes(community.id)) ? <View className="mt-4"><LoopCard community={community} /></View> : null}

        <View className="mt-8"><Heading testID="members-view-all" title="Members" link="View all" onLink={() => router.push({ pathname: "/community-members/[id]", params: { id: community.id } })} /></View>
        <View className="mt-3"><MembersCard community={community} status={status} /></View>

        <View className="mt-8"><Heading testID="activity-view-all" title="Activity" link="View all" onLink={openActivity} /></View>
        <View className="mt-3">
          {/* The newest three posts the reader may see, with a hairline between two posts; the button under them opens the Activity page. */}
          {shownPosts.length > 0 ? shownPosts.map((post, index) => <View key={post.id} className={index === 0 ? undefined : "mt-6 border-t-[1px] pt-6"} style={{ borderColor: colors.lowOutline }}>
            <TrackedPost post={post} frame={postFrame} register={postChecks.register} />
          </View>) : <Quiet testID="activity-empty"
            text={hasMemberOnlyPosts(posts, community.id, member) ? "Posts here are shared with members only." : "No activity yet. Announcements will appear here."} />}
          {hiddenPosts > 0 ? <Pressable testID="activity-show-more" accessibilityRole="button" accessibilityLabel={allPostsLabel(seenPosts.length)}
            onPress={() => { tick(); openActivity(); }}
            className="mt-6 min-h-[48px] flex-row items-center justify-center rounded-[14px] border-[1px] border-low-outline bg-low-card px-6 active:opacity-80">
            <Text className={cn(type.supportingStrong, "text-ink")}>{allPostsLabel(seenPosts.length)}</Text>
          </Pressable> : null}
        </View>
        <PageEnding icon="send" ending={communityEnding(community.hostNote, organiser ? firstName(organiser.name) : undefined)} />
      </View>
    </ScrollView>

    {topBar}

    {/* Positioned inline: with an entering animation the absolute className is lost, which put the bar in the flow and doubled the space under the ending. */}
    {bar ? <Animated.View testID="join-bar" entering={SlideInDown} exiting={SlideOutDown} className="border-t-[1px]"
      onLayout={({ nativeEvent }) => setBarHeight(Math.ceil(nativeEvent.layout.height))}
      style={{ position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: colors.tabBar, borderColor: colors.lowOutline, paddingTop: 12, paddingBottom: insets.bottom + 12, paddingHorizontal: MARGIN }}>
      <View className="flex-row gap-2" style={readable}>
        <JoinButton testID="join-bar-button" community={community} />
        <SaveButton testID="save-bar-button" community={community} compact />
      </View>
    </Animated.View> : null}
  </View>;
}
