import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { SEARCH_PATH } from "@/components/app/communities/CommunitiesHeader";
import { FigmaIcon } from "@/components/app/communities/FigmaIcon";
import { Glyph } from "@/components/app/communities/FilterControls";
import { type ActivityEntry, activityFor } from "@/components/app/community-activity/entries";
import { TrackedPost } from "@/components/app/community-detail/Sections";
import { PageEnding } from "@/components/app/PageEnding";
import { communities, currentMemberId } from "@/data/demo";
import { usePostChecks } from "@/lib/activityViews";
import {
  activitySections, activitySortLabel, activitySummary, countActivityFilters, filterPosts, postResultsTitle, sortPosts,
} from "@/lib/communityActivity";
import { activitySearch, useActivitySearch } from "@/lib/communityActivitySearch";
import { joinStatus } from "@/lib/communityDetail";
import { useCommunityMembership } from "@/lib/communityMembership";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { activityEnding } from "@/lib/pageEndings";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

const MARGIN = 18;
// Height of the bar holding Back and the title, below the top inset, until it has been measured.
const BAR = 64;

type Row =
  | { kind: "heading"; key: string; title: string; sortable: boolean; pin: boolean }
  | { kind: "post"; key: string; entry: ActivityEntry; first: boolean; marked: boolean };

/**
 * Everything shared in one community that this person may see, opened from "View all" beside Activity on the
 * community page and from the button under its newest posts. What the organisers pinned comes first, then the
 * rest; search, filters and order work on both groups.
 */
export default function CommunityActivityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const participation = useCommunityMembership();
  const search = useActivitySearch();
  const community = communities.find((c) => c.id === id);
  // Another community's activity starts with an empty search.
  useEffect(() => {
    if (id) activitySearch.open(id);
  }, [id]);
  const own = search.communityId === id;
  const query = own ? search.query : "";
  const back = () => (router.canGoBack() ? router.back() : router.replace("/communities"));
  // A post is viewed once all of it has stayed between the bar holding Back and the screen's end.
  const [barEnd, setBarEnd] = useState(insets.top + BAR);
  const { height: screenHeight } = useWindowDimensions();
  const postChecks = usePostChecks();

  const header = (
    <View className="flex-row items-center gap-3 bg-low-background pb-3" style={{ paddingTop: insets.top + 8, paddingHorizontal: MARGIN }}
      onLayout={({ nativeEvent }) => setBarEnd(nativeEvent.layout.y + nativeEvent.layout.height)}>
      <Pressable testID="activity-back" accessibilityRole="button" accessibilityLabel="Back to the community" onPress={back}
        className="h-[44px] w-[44px] items-center justify-center rounded-full border-[1px] border-low-outline bg-low-card active:opacity-70">
        <CardIcon name="back" size={22} />
      </Pressable>
      <View className="flex-1">
        <Text accessibilityRole="header" className={cn(type.cardTitle, "text-ink")}>Activity</Text>
        {community ? <Text numberOfLines={1} className={type.meta} style={{ color: colors.lowMuted }}>{community.name}</Text> : null}
      </View>
    </View>
  );

  if (!community) {
    return <View className="flex-1 bg-low-background">
      {header}
      <View className="flex-1 items-center justify-center px-6">
        <Text className={cn(type.cardTitle, "text-center text-ink")}>This community isn’t available</Text>
      </View>
    </View>;
  }

  const { entries: all, membersOnly, publicCount, privateCount } = activityFor(community.id, participation);
  const filters = search.filters;
  const active = own ? countActivityFilters(filters) : 0;
  const searching = query.trim() !== "" || active > 0;
  const shown = sortPosts(searching ? filterPosts(all, query, filters, new Date()) : all, own ? search.sort : "newest");
  const status = joinStatus(community, currentMemberId, participation);

  const rows: Row[] = [];
  const add = (title: string, list: ActivityEntry[], pin: boolean, marked: boolean) => {
    if (list.length === 0) return;
    rows.push({ kind: "heading", key: `h-${title}`, title, sortable: false, pin });
    list.forEach((entry, i) => rows.push({ kind: "post", key: entry.id, entry, first: i === 0, marked: marked && entry.pinned === true }));
  };
  if (searching) add(postResultsTitle(shown.length), shown, false, true);
  else {
    const { pinned, rest } = activitySections(shown);
    add("Pinned", pinned, true, false);
    add("Posts", rest, false, false);
  }
  // The order control sits across from "Posts"; a list without that heading keeps it on its only heading.
  const headings = rows.filter((row) => row.kind === "heading");
  const sortHeading = headings.find((row) => row.title === "Posts") ?? headings[0];
  if (sortHeading) sortHeading.sortable = true;

  const tools = (
    <View>
      <Text testID="activity-summary" className={type.supporting} style={{ color: colors.lowMuted }}>
        {activitySummary(publicCount, privateCount)}
      </Text>
      <View className="mt-3 min-h-[48px] flex-row rounded-[14px] border-[1px] bg-low-field" style={{ borderColor: colors.lowOutline }}>
        <View className="flex-1 flex-row items-center gap-3 pl-4">
          <Svg width={16} height={16} viewBox="0 0 14 14" fill="none">
            <Path d={SEARCH_PATH} fill={colors.iconTint} />
          </Svg>
          <TextInput
            testID="activity-search"
            accessibilityLabel="Search posts"
            value={query}
            onChangeText={activitySearch.setQuery}
            placeholder="Search posts, tags or people..."
            placeholderTextColor={colors.lowMuted}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            className="min-h-[48px] flex-1 py-0 font-jakarta text-[16px] text-ink"
          />
          {query !== "" ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => activitySearch.setQuery("")}
              className="h-[44px] w-[44px] items-center justify-center active:opacity-60">
              <Glyph name="close" size={18} color={colors.iconTint} />
            </Pressable>
          ) : null}
        </View>
        <View className="my-2 w-[1px]" style={{ backgroundColor: colors.lowOutline }} />
        <Pressable
          testID="activity-filter"
          accessibilityRole="button"
          accessibilityLabel={active > 0 ? `Filters, ${active} active` : "Filters"}
          onPress={() => router.push({ pathname: "/community-activity-filters", params: { id: community.id } })}
          className="min-h-[48px] w-[48px] items-center justify-center active:opacity-60"
        >
          <FigmaIcon name="sort" width={20} />
          {active > 0 ? (
            <View className="absolute right-[4px] top-[4px] min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-ink px-1">
              <Text className="font-jakarta-semibold text-[12px] leading-[16px] text-low-card">{active}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>
    </View>
  );

  const nothingShared = all.length === 0;
  const empty = (
    <View testID="activity-none" className="mt-6 items-center rounded-[16px] border-[1px] bg-low-card px-5 py-6" style={{ borderColor: colors.lowOutline }}>
      <Text className={cn(type.cardTitle, "text-center text-ink")}>{nothingShared ? "No posts yet" : "No posts found"}</Text>
      <Text className={cn(type.supporting, "mt-1 text-center")} style={{ color: colors.lowMuted }}>
        {nothingShared
          ? membersOnly ? "Posts here are shared with members only." : "Announcements and posts will appear here."
          : "Try other words, or show every post again."}
      </Text>
      {nothingShared ? null : (
        <Pressable testID="activity-clear" accessibilityRole="button" onPress={() => { tick(); activitySearch.clear(); }}
          className="mt-4 min-h-[48px] items-center justify-center rounded-[14px] bg-ink px-5 active:opacity-80">
          <Text className={cn(type.action, "text-low-card")}>Show all posts</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-low-background">
        {header}
        <FlatList
          testID="activity-list"
          className="flex-1"
          contentInsetAdjustmentBehavior="never"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          scrollEventThrottle={16}
          onScroll={postChecks.checkAll}
          data={rows}
          keyExtractor={(row) => row.key}
          ListHeaderComponent={tools}
          ListEmptyComponent={empty}
          // The sign-off follows the last post; an empty list has its own message instead.
          ListFooterComponent={rows.length > 0 ? (
            <PageEnding
              icon="send"
              ending={activityEnding({ name: community.name, searching, publicOnly: status !== "member", canJoin: status === "none" })}
              onButton={() => router.push({ pathname: "/community-join", params: { id: community.id } })}
            />
          ) : undefined}
          renderItem={({ item }) => item.kind === "heading" ? (
            <View className="mb-4 mt-6 flex-row items-center justify-between gap-2">
              <View className="flex-1 flex-row items-center gap-2">
                {item.pin ? <CardIcon name="pin" size={20} tone="brand" /> : null}
                <Text accessibilityRole="header" className={cn(type.sectionHeading, "flex-1 text-ink")}>{item.title}</Text>
              </View>
              {item.sortable ? (
                <Pressable
                  testID="activity-sort"
                  accessibilityRole="button"
                  accessibilityLabel={`Sort posts, ${activitySortLabel(search.sort)}`}
                  onPress={() => router.push("/community-activity-sort")}
                  className="-my-[9px] min-h-[44px] flex-row items-center gap-1 pl-2 active:opacity-60"
                >
                  <Text className={cn(type.chip, "text-brand-deep")}>{activitySortLabel(search.sort)}</Text>
                  <Svg width={16} height={16} viewBox="0 0 20 20" fill="none">
                    <Path d="M5.5 8l4.5 4.5L14.5 8" stroke={colors.lowSelectedText} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </Pressable>
              ) : null}
            </View>
          ) : (
            // A hairline between two posts of one group, as on the community page.
            <View className={item.first ? undefined : "mt-6 border-t-[1px] pt-6"} style={{ borderColor: colors.lowOutline }}>
              {item.marked ? (
                <View testID={`pinned-mark-${item.entry.id}`} className="mb-2 flex-row items-center gap-1">
                  <CardIcon name="pin" size={16} tone="brand" />
                  <Text className={cn(type.meta, "text-brand-deep")}>Pinned</Text>
                </View>
              ) : null}
              <TrackedPost post={item.entry.post} frame={{ top: barEnd, bottom: screenHeight }} register={postChecks.register} />
            </View>
          )}
          contentContainerStyle={{ ...readable, paddingTop: 4, paddingBottom: insets.bottom + 16, paddingHorizontal: MARGIN }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
