import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { interestAreas, removableFilters } from "@/lib/communityFilters";
import { communitySearch, useCommunitySearch } from "@/lib/communitySearch";
import { sortLabel } from "@/lib/communitySort";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

import { CardIcon } from "./CardIcon";
import { FigmaIcon } from "./FigmaIcon";
import { Glyph } from "./FilterControls";
import { COMMUNITIES_MARGIN, QuickTopics, SearchBox, SearchDropdown, useSearchField } from "./SearchControls";
import { type CommunitiesView, ViewToggle } from "./ViewToggle";

export { COMMUNITIES_MARGIN, SEARCH_PATH } from "./SearchControls";

function SectionHeading({ title }: { title: string }) {
  return (
    <Text accessibilityRole="header" className={cn(type.sectionHeading, "text-ink")}>
      {title}
    </Text>
  );
}

/** The list's current order beside its heading; a tap opens the choices. Quiet, so the heading still leads. */
function SortControl({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useThemeColors();
  return (
    <Pressable
      testID="communities-sort"
      accessibilityRole="button"
      accessibilityLabel={`Sort communities, ${label}`}
      onPress={onPress}
      className="-my-[9px] min-h-[44px] flex-row items-center gap-1 pl-2 active:opacity-60"
    >
      <Text className={cn(type.chip, "text-brand-deep")}>
        {label}
      </Text>
      <Svg width={16} height={16} viewBox="0 0 20 20" fill="none">
        <Path d="M5.5 8l4.5 4.5L14.5 8" stroke={colors.lowSelectedText} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

function resultsTitle(count: number): string {
  if (count === 0) return "No communities found";
  return count === 1 ? "1 community found" : `${count} communities found`;
}

/**
 * Everything above the community cards: title, search, active filters, quick topics and the list
 * heading. `results` is the number of matches while a search or filter is active, and undefined otherwise.
 * Search, topics and filters belong to Discover; My communities shows only the switch and its heading.
 */
export function CommunitiesHeader({
  results,
  view,
  onView,
  joined,
  onControlsEnd,
}: {
  results?: number;
  view: CommunitiesView;
  onView: (view: CommunitiesView) => void;
  joined: number;
  /** Reports where the quick topics end inside the header, which is where the sliding search bar may start to show. */
  onControlsEnd?: (y: number) => void;
}) {
  const colors = useThemeColors();
  const router = useRouter();
  const { query, filters, sort } = useCommunitySearch();
  // A chosen topic shows only as its quick button, never as a small button under the search box.
  const removable = removableFilters(filters, interestAreas);
  // Where the search box ends inside the header; the suggestions hang from there.
  const [searchBottom, setSearchBottom] = useState(0);
  const mine = view === "mine";
  const field = useSearchField(!mine);
  const bleed = { marginHorizontal: -COMMUNITIES_MARGIN };
  const bleedContent = { paddingHorizontal: COMMUNITIES_MARGIN };
  return (
    <View>
      <View className="flex-row items-center justify-between">
        <Text accessibilityRole="header" className={cn(type.pageTitle, "flex-1 text-ink")}>
          Communities
        </Text>
        <View className="flex-row items-center gap-3 pl-3">
          <View accessible accessibilityLabel="Saved communities" testID="header-saved-communities">
            <FigmaIcon name="savedCommunities" width={24} />
          </View>
          <View accessible accessibilityLabel="Create a community" testID="header-create-community">
            <CardIcon name="plus" size={24} />
          </View>
        </View>
      </View>
      {/* Under the title row, at full width, so it stays on one line beside nothing. */}
      <Text className={cn(type.supporting, "mt-1")} style={{ color: colors.lowMuted }}>{mine ? "Communities you belong to" : "Discover local communities near you"}</Text>

      <ViewToggle view={view} onChange={onView} joined={joined} />
      {mine ? (
        <View className="-mb-2 mt-6">
          <SectionHeading title={joined === 1 ? "You belong to 1 community" : `You belong to ${joined} communities`} />
        </View>
      ) : (
      <>
      <View className="mt-5">
        <SearchBox field={field} onLayout={({ nativeEvent: { layout } }) => setSearchBottom(layout.y + layout.height)} />
      </View>

      {removable.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          className="mt-3"
          style={bleed}
          contentContainerStyle={{ ...bleedContent, gap: 8 }}
        >
          {removable.map((filter) => (
            <Pressable
              key={filter.id}
              accessibilityRole="button"
              accessibilityLabel={`Remove filter: ${filter.label}`}
              onPress={() => communitySearch.setFilters(filter.without)}
              hitSlop={{ top: 4, bottom: 4 }}
              style={{ backgroundColor: colors.lowSelected, borderColor: colors.lowSelectedOutline }}
              className="min-h-[36px] flex-row items-center gap-1 rounded-full border-[1px] pl-3 pr-2 active:opacity-80"
            >
              <Text className={type.chip} style={{ color: colors.lowSelectedText }}>
                {filter.label}
              </Text>
              <Glyph name="close" size={16} color={colors.lowSelectedText} />
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <QuickTopics onLayout={onControlsEnd ? ({ nativeEvent: { layout } }) => onControlsEnd(layout.y + layout.height) : undefined} />

      {/* The list adds 20 below the header; -8 brings the first card to 12 under its heading. */}
      <View className="-mb-2 mt-6 flex-row items-center justify-between gap-2">
        <Text accessibilityRole="header" className={cn(type.sectionHeading, "flex-1 text-ink")}>
          {results === undefined ? "Communities in Aarhus" : resultsTitle(results)}
        </Text>
        {/* Nothing to put in order when a search finds no community. */}
        {results === 0 ? null : <SortControl label={sortLabel(sort)} onPress={() => router.push("/community-sort")} />}
      </View>
      </>
      )}

      <SearchDropdown field={field} top={searchBottom} />
    </View>
  );
}
