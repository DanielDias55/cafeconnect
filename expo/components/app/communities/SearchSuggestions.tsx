import { Image } from "expo-image";
import { Platform, Pressable, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import type { Community } from "@/data/demo";
import type { Suggestion } from "@/lib/communitySuggestions";
import { useThemeColors } from "@/lib/theme";

import { SEARCH_PATH } from "./SearchControls";
import { Pill } from "./Pill";

// In Quick view a press would take the focus from the search box and close the list before the press lands.
const keepFocus = Platform.OS === "web" ? { onMouseDown: (event: { preventDefault(): void }) => event.preventDefault() } : {};

/**
 * The list that drops down from the search box while the member types: communities and topics, with the typed text
 * highlighted. It hangs from `top` inside the header, over the content below, and joins the search box's outline.
 */
export function SearchSuggestions({
  top,
  suggestions,
  onPick,
}: {
  top: number;
  suggestions: Suggestion<Community>[];
  onPick: (suggestion: Suggestion<Community>) => void;
}) {
  const colors = useThemeColors();
  return (
    <View
      {...keepFocus}
      accessibilityLabel="Search suggestions"
      className="absolute left-0 right-0 overflow-hidden rounded-b-[14px] border-[1px] bg-low-card py-1"
      style={{ top: top - 1, zIndex: 20, borderColor: colors.lowOutline, boxShadow: `0 10px 20px ${colors.cardShadow}` }}
    >
      {suggestions.map((suggestion) => {
        const [start, end] = suggestion.match;
        const isCommunity = suggestion.kind === "community";
        return (
          <Pressable
            key={suggestion.id}
            accessibilityRole="button"
            accessibilityLabel={`${suggestion.label}, ${isCommunity ? "community" : "topic"}`}
            onPress={() => onPick(suggestion)}
            className="min-h-[52px] flex-row items-center gap-3 px-4 active:bg-low-background"
          >
            {isCommunity && suggestion.community.photo !== undefined ? (
              <Image source={suggestion.community.photo} style={{ width: 28, height: 28, borderRadius: 8 }} contentFit="cover" />
            ) : (
              <View className="h-[28px] w-[28px] items-center justify-center rounded-full" style={{ backgroundColor: colors.lowChip }}>
                <Svg width={12} height={12} viewBox="0 0 14 14" fill="none">
                  <Path d={SEARCH_PATH} fill={colors.iconTint} />
                </Svg>
              </View>
            )}
            <Text numberOfLines={1} className="flex-1 font-jakarta text-[16px] leading-[24px]" style={{ color: colors.lowBody }}>
              {suggestion.label.slice(0, start)}
              <Text className="bg-brand/20 font-jakarta-semibold text-ink">{suggestion.label.slice(start, end)}</Text>
              {suggestion.label.slice(end)}
            </Text>
            <Pill label={isCommunity ? "Community" : "Topic"} />
          </Pressable>
        );
      })}
    </View>
  );
}
