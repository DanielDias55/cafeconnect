import { useRouter } from "expo-router";
import { type RefObject, useRef, useState } from "react";
import { type LayoutChangeEvent, Pressable, ScrollView, Text, TextInput, type TextInputInstance, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { type Community, discoverCommunities } from "@/data/demo";
import { countActiveFilters, toggleArea } from "@/lib/communityFilters";
import { communitySearch, useCommunitySearch } from "@/lib/communitySearch";
import { suggestCommunities, type Suggestion } from "@/lib/communitySuggestions";
import { useThemeColors } from "@/lib/theme";
import { withChosen } from "@/lib/topicRanking";
import { topicUsage, useTopicUsage } from "@/lib/topicUsage";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

import { FigmaIcon } from "./FigmaIcon";
import { Glyph } from "./FilterControls";
import { SearchSuggestions } from "./SearchSuggestions";
import { topicIcon } from "./topicIcons";

// The magnifier from the design's `vector.svg`, path unchanged.
export const SEARCH_PATH =
  "M0.724383 7.8383L1.22072 7.72187L0.724383 7.8383ZM0.724383 4.12884L1.22072 4.24526V4.24526L0.724383 4.12884ZM11.2426 4.12884L11.739 4.01242V4.01242L11.2426 4.12884ZM11.2426 7.83829L11.739 7.95472L11.2426 7.83829ZM7.83823 11.2427L7.7218 10.7463L7.83823 11.2427ZM4.12878 11.2427L4.01235 11.739L4.12878 11.2427ZM4.12878 0.724444L4.01235 0.228103L4.12878 0.724444ZM7.83823 0.724444L7.95466 0.228103L7.83823 0.724444ZM12.3849 13.1059C12.5839 13.305 12.9067 13.305 13.1058 13.1059C13.3049 12.9068 13.3049 12.584 13.1058 12.3849L12.7453 12.7454L12.3849 13.1059ZM0.724383 7.8383L1.22072 7.72187C0.95253 6.57852 0.95253 5.38862 1.22072 4.24526L0.724383 4.12884L0.228043 4.01241C-0.0760772 5.30892 -0.0760772 6.65821 0.228043 7.95472L0.724383 7.8383ZM11.2426 4.12884L10.7463 4.24527C11.0145 5.38862 11.0145 6.57852 10.7463 7.72187L11.2426 7.83829L11.739 7.95472C12.0431 6.65821 12.0431 5.30892 11.739 4.01242L11.2426 4.12884ZM7.83823 11.2427L7.7218 10.7463C6.57846 11.0145 5.38856 11.0145 4.24521 10.7463L4.12878 11.2427L4.01235 11.739C5.30886 12.0431 6.65815 12.0431 7.95466 11.739L7.83823 11.2427ZM4.12878 0.724444L4.2452 1.22078C5.38855 0.952591 6.57846 0.952591 7.72181 1.22078L7.83823 0.724444L7.95466 0.228103C6.65815 -0.0760161 5.30886 -0.0760158 4.01235 0.228103L4.12878 0.724444ZM4.12878 11.2427L4.24521 10.7463C2.7445 10.3943 1.57274 9.22257 1.22072 7.72187L0.724383 7.8383L0.228043 7.95472C0.668496 9.83244 2.13464 11.2986 4.01235 11.739L4.12878 11.2427ZM7.83823 11.2427L7.95466 11.739C9.83238 11.2986 11.2985 9.83244 11.739 7.95472L11.2426 7.83829L10.7463 7.72187C10.3943 9.22257 9.22251 10.3943 7.7218 10.7463L7.83823 11.2427ZM7.83823 0.724444L7.72181 1.22078C9.22251 1.5728 10.3943 2.74456 10.7463 4.24527L11.2426 4.12884L11.739 4.01242C11.2985 2.1347 9.83238 0.668556 7.95466 0.228103L7.83823 0.724444ZM4.12878 0.724444L4.01235 0.228103C2.13463 0.668556 0.668496 2.13469 0.228043 4.01241L0.724383 4.12884L1.22072 4.24526C1.57274 2.74456 2.7445 1.5728 4.2452 1.22078L4.12878 0.724444ZM10.2541 10.2542L9.89365 10.6147L12.3849 13.1059L12.7453 12.7454L13.1058 12.3849L10.6146 9.89371L10.2541 10.2542Z";

/** Side margin of the Communities page; the chip rows scroll out to the screen edge through it. */
export const COMMUNITIES_MARGIN = 18;

/**
 * One search box's own state: its input, whether it has the focus, and the suggestions that follow from the typed
 * text. The page header and the bar that slides down each hold one, so each box opens its own list.
 */
export interface SearchField {
  input: RefObject<TextInputInstance | null>;
  setFocused: (focused: boolean) => void;
  suggestions: Suggestion<Community>[];
  open: boolean;
  pick: (suggestion: Suggestion<Community>) => void;
}

export function useSearchField(enabled = true): SearchField {
  const { query } = useCommunitySearch();
  const input = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  const suggestions = focused && enabled ? suggestCommunities(discoverCommunities, query) : [];
  return {
    input,
    setFocused,
    suggestions,
    open: suggestions.length > 0,
    pick: (suggestion) => {
      communitySearch.setQuery(suggestion.label);
      input.current?.blur();
      setFocused(false);
    },
  };
}

/** The search box with the filter button. `prefix` keeps the test ids of the header's box and the sliding bar's apart. */
export function SearchBox({ field, prefix = "", onLayout }: { field: SearchField; prefix?: string; onLayout?: (event: LayoutChangeEvent) => void }) {
  const colors = useThemeColors();
  const router = useRouter();
  const { query, filters } = useCommunitySearch();
  // One panel holds every filter, the topics included, so the button counts them all.
  const activeCount = countActiveFilters(filters);
  return (
    <View
      onLayout={onLayout}
      className="min-h-[48px] flex-row rounded-[14px] border-[1px] bg-low-field"
      style={[{ borderColor: colors.lowOutline }, field.open ? { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 } : undefined]}
    >
      <View className="flex-1 flex-row items-center gap-3 pl-4">
        <Svg width={16} height={16} viewBox="0 0 14 14" fill="none">
          <Path d={SEARCH_PATH} fill={colors.iconTint} />
        </Svg>
        <TextInput
          ref={field.input}
          testID={`${prefix}communities-search`}
          onFocus={() => field.setFocused(true)}
          onBlur={() => field.setFocused(false)}
          accessibilityLabel="Search communities"
          value={query}
          onChangeText={communitySearch.setQuery}
          placeholder="Search communities..."
          placeholderTextColor={colors.lowMuted}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          className="min-h-[48px] flex-1 py-0 font-jakarta text-[16px] text-ink"
        />
        {query !== "" ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => communitySearch.setQuery("")}
            className="h-[44px] w-[44px] items-center justify-center active:opacity-60"
          >
            <Glyph name="close" size={18} color={colors.iconTint} />
          </Pressable>
        ) : null}
      </View>
      <View className="my-2 w-[1px]" style={{ backgroundColor: colors.lowOutline }} />
      <Pressable
        testID={`${prefix}communities-filter-button`}
        accessibilityRole="button"
        accessibilityLabel={activeCount > 0 ? `Filters, ${activeCount} active` : "Filters"}
        onPress={() => router.push("/community-filters")}
        className="min-h-[48px] w-[48px] items-center justify-center active:opacity-60"
      >
        <FigmaIcon name="sort" width={20} />
        {activeCount > 0 ? (
          <View className="absolute right-[4px] top-[4px] min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-ink px-1">
            <Text testID={`${prefix}communities-filter-count`} className="font-jakarta-semibold text-[12px] leading-[16px] text-low-card">{activeCount}</Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}

/** The suggestions hanging from a search box; `top` is where that box ends inside the view this is placed in. */
export function SearchDropdown({ field, top }: { field: SearchField; top: number }) {
  return field.open ? <SearchSuggestions top={top} suggestions={field.suggestions} onPick={field.pick} /> : null;
}

/** The row of quick topics: the ones the member chooses most, and always every chosen one. A tap switches the topic. */
export function QuickTopics({ prefix = "", onLayout }: { prefix?: string; onLayout?: (event: LayoutChangeEvent) => void }) {
  const colors = useThemeColors();
  const { filters } = useCommunitySearch();
  const { row } = useTopicUsage();
  const quick = withChosen(row, filters.areas);
  return (
    <ScrollView
      onLayout={onLayout}
      testID={`${prefix}quick-topics`}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      className="mt-3"
      style={{ marginHorizontal: -COMMUNITIES_MARGIN }}
      contentContainerStyle={{ paddingHorizontal: COMMUNITIES_MARGIN, gap: 8 }}
    >
      {quick.map((area) => {
        const selected = filters.areas.includes(area);
        return (
          <Pressable
            key={area}
            testID={`${prefix}topic-${area}`}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            aria-selected={selected}
            accessibilityLabel={selected ? `Remove ${area} filter` : `Show ${area} communities`}
            onPress={() => {
              if (!selected) topicUsage.pick(area);
              communitySearch.setFilters(toggleArea(filters, area));
            }}
            style={{
              backgroundColor: selected ? colors.lowSelected : colors.lowCard,
              borderColor: selected ? colors.lowSelectedOutline : colors.lowOutline,
            }}
            className={cn(
              "min-h-[44px] flex-row items-center gap-2 rounded-full border-[1px] pl-3 active:opacity-80",
              selected ? "pr-3" : "pr-4",
            )}
          >
            <FigmaIcon name={topicIcon[area]} width={20} tone={selected ? "selected" : "brand"} />
            <Text className={type.chip} style={{ color: selected ? colors.lowSelectedText : colors.iconTint }}>
              {area}
            </Text>
            {selected ? <Glyph name="close" size={16} color={colors.lowSelectedText} /> : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** The search box and quick topics again, for the bar that slides down on scrolling up. */
export function PinnedSearchControls({ field, onSearchLayout }: { field: SearchField; onSearchLayout?: (bottom: number) => void }) {
  return (
    <>
      <SearchBox field={field} prefix="pinned-" onLayout={onSearchLayout ? ({ nativeEvent: { layout } }) => onSearchLayout(layout.y + layout.height) : undefined} />
      <QuickTopics prefix="pinned-" />
    </>
  );
}
