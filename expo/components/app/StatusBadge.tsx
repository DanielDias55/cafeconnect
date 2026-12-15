import { Text, View } from "react-native";

import { CardIcon, type CardIconName } from "@/components/app/communities/CardIcon";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

/**
 * The reader's own relation to a card (Going, Requested, Interested, Member): an icon and a word in the card's top
 * corner, kept apart from the topic labels. Over a photo it uses the fixed paper and charcoal; on the card surface it
 * follows the theme. `strong` is for a place already held.
 */
export function StatusBadge({ label, icon, strong = false, onPhoto = false, testID }: { label: string; icon: CardIconName; strong?: boolean; onPhoto?: boolean; testID?: string }) {
  const colors = useThemeColors();
  const surface = onPhoto ? (strong ? "bg-charcoal" : "bg-paper") : strong ? "bg-ink" : "border-[1px]";
  const words = onPhoto ? (strong ? "text-paper" : "text-charcoal") : "";
  return <View testID={testID} accessible accessibilityLabel={`Your status: ${label}`}
    className={cn("min-h-[28px] flex-row items-center gap-1 rounded-[10px] px-2", surface)}
    style={!onPhoto && !strong ? { borderColor: colors.lowOutline } : undefined}>
    {onPhoto ? <CardIcon name={icon} size={14} onPhoto={!strong} onCharcoal={strong} /> : <CardIcon name={icon} size={14} tone={strong ? "inverse" : "ink"} />}
    <Text className={cn(type.badge, words)} style={onPhoto ? undefined : { color: strong ? colors.lowCard : colors.lowBody }}>{label}</Text>
  </View>;
}
