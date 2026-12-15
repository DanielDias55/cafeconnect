import { Pressable, Text, View } from "react-native";

import { CardIcon, type CardIconName } from "@/components/app/communities/CardIcon";
import { Glyph } from "@/components/app/communities/FilterControls";
import { PopUp } from "@/components/app/plans/PopUp";
import { type ActivitySort, activitySorts } from "@/lib/communityActivity";
import { activitySearch, useActivitySearch } from "@/lib/communityActivitySearch";
import { tick } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

const sortIcon: Record<ActivitySort, CardIconName> = { newest: "clock", views: "eye", oldest: "history" };

/**
 * The order of a community's Activity page, opened from beside its "Posts" heading. One choice at a time: a tap applies it
 * at once and closes the pop-up; a tap outside leaves the order as it was.
 */
export default function CommunityActivitySortScreen() {
  const colors = useThemeColors();
  const { sort } = useActivitySearch();
  return (
    <PopUp testID="activity-sort-pop" fallback="/communities">
      {(close) => (
        <View className="self-stretch pb-2" accessibilityRole="radiogroup">
          <View className="mb-3 flex-row items-center justify-between">
            <Text testID="sort-title" accessibilityRole="header" className={cn(type.sectionHeading, "flex-1 text-ink")}>
              Sort by
            </Text>
            <Pressable
              testID="sort-close"
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={close}
              className="-mr-[10px] h-[44px] w-[44px] items-center justify-center active:opacity-60"
            >
              <CardIcon name="close" size={24} />
            </Pressable>
          </View>
          <View className="gap-2">
            {activitySorts.map((choice) => {
              const chosen = choice.value === sort;
              return (
                <Pressable
                  key={choice.value}
                  testID={`sort-${choice.value}`}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: chosen }}
                  aria-checked={chosen}
                  accessibilityLabel={`${choice.label}. ${choice.hint}`}
                  onPress={() => {
                    if (!chosen) tick();
                    activitySearch.setSort(choice.value);
                    close();
                  }}
                  className="min-h-[60px] flex-row items-center gap-3 rounded-[16px] border-[1px] px-4 py-2 active:opacity-80"
                  style={{
                    backgroundColor: chosen ? colors.lowSelected : colors.lowCard,
                    borderColor: chosen ? colors.lowSelectedOutline : colors.lowOutline,
                  }}
                >
                  {/* Level with the name, so it stays at the top when the description runs onto a second line. */}
                  <View testID={`sort-icon-${choice.value}`} className="-mt-[1px] self-start">
                    <CardIcon name={sortIcon[choice.value]} size={24} tone={chosen ? "selected" : "brand"} />
                  </View>
                  <View className="flex-1">
                    <Text className={cn(type.supportingStrong, chosen ? undefined : "text-ink")} style={chosen ? { color: colors.lowSelectedText } : undefined}>
                      {choice.label}
                    </Text>
                    <Text className={type.meta} style={{ color: chosen ? colors.lowSelectedText : colors.lowMuted }}>
                      {choice.hint}
                    </Text>
                  </View>
                  {chosen ? <Glyph name="check" size={20} color={colors.lowSelectedText} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </PopUp>
  );
}
