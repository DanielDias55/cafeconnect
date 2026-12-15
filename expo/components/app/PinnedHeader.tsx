import { Pressable, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

const MARGIN = 18;
// The round Back button the page draws over this bar, and the space after it.
const BACK = 44;
const GAP = 12;

/**
 * The bar that takes over the top of a detail page once its photo has scrolled away: what the page is about, one line
 * of facts and Share. The page keeps drawing its own Back button above it, so Back never moves.
 */
export function PinnedHeader({ title, subtitle, minHeight, onShare, shareLabel, testID }: {
  title: string; subtitle?: string; minHeight: number; onShare: () => void; shareLabel: string; testID: string;
}) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  // Positioned inline: an animated view with an entering animation drops an absolute className.
  return <Animated.View testID={testID} entering={FadeIn.duration(150)} exiting={FadeOut.duration(150)}
    style={{
      position: "absolute", left: 0, right: 0, top: 0, minHeight: insets.top + minHeight, flexDirection: "row", alignItems: "center", gap: GAP,
      paddingTop: insets.top + 8, paddingBottom: 8, paddingLeft: MARGIN + BACK + GAP, paddingRight: MARGIN - 10,
      borderBottomWidth: 1, backgroundColor: colors.lowBackground, borderColor: colors.lowOutline,
    }}>
    <View className="flex-1">
      <Text testID={`${testID}-title`} numberOfLines={1} className={cn(type.cardTitle, "text-ink")}>{title}</Text>
      {subtitle ? <Text testID={`${testID}-facts`} numberOfLines={1} className={type.meta} style={{ color: colors.lowMuted }}>{subtitle}</Text> : null}
    </View>
    <Pressable testID={`${testID}-share`} accessibilityRole="button" accessibilityLabel={shareLabel} onPress={onShare}
      className="h-[44px] w-[44px] items-center justify-center rounded-full active:opacity-60">
      <CardIcon name="share" size={24} />
    </Pressable>
  </Animated.View>;
}
