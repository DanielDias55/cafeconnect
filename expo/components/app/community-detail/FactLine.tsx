import { Text, View } from "react-native";

import { CardIcon } from "@/components/app/communities/CardIcon";
import { FigmaIcon } from "@/components/app/communities/FigmaIcon";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

export interface FactItem { icon: "members" | "location" | "person"; label: string; describe?: string }

/** A community's facts under its name, one per line in the order given: accent icon and words, no box. Every icon sits in the same slot so the words line up. */
export function FactLine({ facts }: { facts: readonly FactItem[] }) {
  const colors = useThemeColors();
  return <View testID="detail-facts" className="gap-1">
    {facts.map((fact) => <View key={fact.icon} accessible accessibilityLabel={fact.describe ?? fact.label} className="min-h-[22px] flex-row items-center gap-[6px]">
      <View className="w-[18px] items-center">{fact.icon === "location" ? <FigmaIcon name="location" width={16} tone="brand" /> : <CardIcon name={fact.icon} size={16} tone="brand" />}</View>
      <Text className={cn(type.meta, "flex-1")} style={{ color: colors.lowBody }}>{fact.label}</Text>
    </View>)}
  </View>;
}
