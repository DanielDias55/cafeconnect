import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { SEARCH_PATH } from "@/components/app/communities/CommunitiesHeader";
import { FigmaIcon } from "@/components/app/communities/FigmaIcon";
import { Glyph } from "@/components/app/communities/FilterControls";
import { entriesFor } from "@/components/app/community-members/entries";
import { MemberRow } from "@/components/app/community-members/MemberRow";
import { PageEnding } from "@/components/app/PageEnding";
import { communities, currentMemberId, type Member } from "@/data/demo";
import { banner, profilesSoon } from "@/lib/banner";
import { joinStatus } from "@/lib/communityDetail";
import {
  countMemberFilters, filterMembers, type MemberEntry, memberResultsTitle, memberSections, memberSortLabel, membersSummary, rowDensity, sortMembers,
} from "@/lib/communityMembers";
import { membersSearch, useMembersSearch } from "@/lib/communityMembersSearch";
import { useCommunityMembership } from "@/lib/communityMembership";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { membersEnding } from "@/lib/pageEndings";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

const MARGIN = 18;

type Row =
  | { kind: "heading"; key: string; title: string; sortable: boolean }
  | { kind: "member"; key: string; entry: MemberEntry<Member>; last: boolean };

/**
 * Everyone in one community, opened from "View all" beside Members on the community page. The people who run and
 * welcome come first, then everyone else; search, filters and order work on both groups. Small communities get
 * roomier cards, large ones compact rows.
 */
export default function CommunityMembersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const participation = useCommunityMembership();
  const search = useMembersSearch();
  const community = communities.find((c) => c.id === id);
  // Another community's members start with an empty search.
  useEffect(() => {
    if (id) membersSearch.open(id);
  }, [id]);
  const own = search.communityId === id;
  const query = own ? search.query : "";
  const back = () => (router.canGoBack() ? router.back() : router.replace("/communities"));

  const header = (
    <View className="flex-row items-center gap-3 bg-low-background pb-3" style={{ paddingTop: insets.top + 8, paddingHorizontal: MARGIN }}>
      <Pressable testID="members-back" accessibilityRole="button" accessibilityLabel="Back to the community" onPress={back}
        className="h-[44px] w-[44px] items-center justify-center rounded-full border-[1px] border-low-outline bg-low-card active:opacity-70">
        <CardIcon name="back" size={22} />
      </Pressable>
      <View className="flex-1">
        <Text accessibilityRole="header" className={cn(type.cardTitle, "text-ink")}>Members</Text>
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

  const all = entriesFor(community.id);
  const filters = search.filters;
  const active = own ? countMemberFilters(filters) : 0;
  const searching = query.trim() !== "" || active > 0;
  const shown = sortMembers(searching ? filterMembers(all, query, filters) : all, own ? search.sort : "match");
  const personal = rowDensity(community.memberCount) === "personal";
  const status = joinStatus(community, currentMemberId, participation);

  const rows: Row[] = [];
  const add = (title: string, list: MemberEntry<Member>[]) => {
    if (list.length === 0) return;
    rows.push({ kind: "heading", key: `h-${title}`, title, sortable: false });
    list.forEach((entry, i) => rows.push({ kind: "member", key: entry.person.id, entry, last: i === list.length - 1 }));
  };
  if (searching) add(memberResultsTitle(shown.length), shown);
  else {
    const { team, members } = memberSections(shown);
    add("Organisers", team);
    add("Members", members);
  }
  // The order control sits across from "Members"; a list without that heading keeps it on its only heading.
  const headings = rows.filter((row) => row.kind === "heading");
  const sortHeading = headings.find((row) => row.title === "Members") ?? headings[0];
  if (sortHeading) sortHeading.sortable = true;

  const tools = (
    <View>
      <Text testID="members-summary" className={type.supporting} style={{ color: colors.lowMuted }}>
        {membersSummary(community.memberCount)}
      </Text>
      <View className="mt-3 min-h-[48px] flex-row rounded-[14px] border-[1px] bg-low-field" style={{ borderColor: colors.lowOutline }}>
        <View className="flex-1 flex-row items-center gap-3 pl-4">
          <Svg width={16} height={16} viewBox="0 0 14 14" fill="none">
            <Path d={SEARCH_PATH} fill={colors.iconTint} />
          </Svg>
          <TextInput
            testID="members-search"
            accessibilityLabel="Search members"
            value={query}
            onChangeText={membersSearch.setQuery}
            placeholder="Search by name or interest..."
            placeholderTextColor={colors.lowMuted}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            className="min-h-[48px] flex-1 py-0 font-jakarta text-[16px] text-ink"
          />
          {query !== "" ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => membersSearch.setQuery("")}
              className="h-[44px] w-[44px] items-center justify-center active:opacity-60">
              <Glyph name="close" size={18} color={colors.iconTint} />
            </Pressable>
          ) : null}
        </View>
        <View className="my-2 w-[1px]" style={{ backgroundColor: colors.lowOutline }} />
        <Pressable
          testID="members-filter"
          accessibilityRole="button"
          accessibilityLabel={active > 0 ? `Filters, ${active} active` : "Filters"}
          onPress={() => router.push({ pathname: "/community-members-filters", params: { id: community.id } })}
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

  const empty = (
    <View testID="members-empty" className="mt-6 items-center rounded-[16px] border-[1px] bg-low-card px-5 py-6" style={{ borderColor: colors.lowOutline }}>
      <Text className={cn(type.cardTitle, "text-center text-ink")}>No members found</Text>
      <Text className={cn(type.supporting, "mt-1 text-center")} style={{ color: colors.lowMuted }}>
        Try another name or interest, or show everyone again.
      </Text>
      <Pressable testID="members-clear" accessibilityRole="button" onPress={() => { tick(); membersSearch.clear(); }}
        className="mt-4 min-h-[48px] items-center justify-center rounded-[14px] bg-ink px-5 active:opacity-80">
        <Text className={cn(type.action, "text-low-card")}>Show all members</Text>
      </Pressable>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-low-background">
        {header}
        <FlatList
          testID="members-list"
          className="flex-1"
          contentInsetAdjustmentBehavior="never"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          data={rows}
          keyExtractor={(row) => row.key}
          ListHeaderComponent={tools}
          ListEmptyComponent={empty}
          // The sign-off follows the last person; an empty list has its own message instead.
          ListFooterComponent={rows.length > 0 ? (
            <PageEnding
              icon="mostMembers"
              ending={membersEnding({ name: community.name, listed: all.length, total: community.memberCount, searching, canJoin: status === "none" })}
              onButton={() => router.push({ pathname: "/community-join", params: { id: community.id } })}
            />
          ) : undefined}
          renderItem={({ item }) => item.kind === "heading" ? (
            <View className="mt-6 flex-row items-center justify-between gap-2" style={{ marginBottom: personal ? 12 : 4 }}>
              <Text accessibilityRole="header" className={cn(type.sectionHeading, "flex-1 text-ink")}>{item.title}</Text>
              {item.sortable ? (
                <Pressable
                  testID="members-sort"
                  accessibilityRole="button"
                  accessibilityLabel={`Sort members, ${memberSortLabel(search.sort)}`}
                  onPress={() => router.push("/community-members-sort")}
                  className="-my-[9px] min-h-[44px] flex-row items-center gap-1 pl-2 active:opacity-60"
                >
                  <Text className={cn(type.chip, "text-brand-deep")}>{memberSortLabel(search.sort)}</Text>
                  <Svg width={16} height={16} viewBox="0 0 20 20" fill="none">
                    <Path d="M5.5 8l4.5 4.5L14.5 8" stroke={colors.lowSelectedText} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </Pressable>
              ) : null}
            </View>
          ) : (
            <View style={personal && !item.last ? { marginBottom: 12 } : undefined}>
              <MemberRow entry={item.entry} personal={personal} last={item.last} onPress={() => { tick(); banner.show(profilesSoon); }} />
            </View>
          )}
          contentContainerStyle={{ ...readable, paddingTop: 4, paddingBottom: insets.bottom + 16, paddingHorizontal: MARGIN }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
