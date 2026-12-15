import { Text, View } from "react-native";

import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

const surface = {
  // Solid quiet grey from the theme: the tags under a card's photo.
  tag: "",
  // Paper label over a photo; fixed colours, because the photo under it stays bright in dark appearance too.
  badge: "bg-paper",
  // What is new: the page's strongest label, paper on charcoal (17:1).
  accent: "bg-charcoal",
  // A state rather than a role or a topic: an outline with no fill.
  outline: "border-[1px]",
};

const ink = {
  tag: "",
  badge: "text-charcoal",
  accent: "text-paper",
  outline: "",
};

/** The small rounded label used on community cards: status badges over the photo and tags under it. `small` is the size that sits beside a person's name. */
export function Pill({ label, tone = "tag", small = false }: { label: string; tone?: keyof typeof surface; small?: boolean }) {
  const colors = useThemeColors();
  return (
    <View
      className={cn("items-center justify-center", small ? "min-h-[22px] rounded-[8px] px-2" : "min-h-[28px] rounded-[10px] px-3", surface[tone])}
      style={tone === "tag" ? { backgroundColor: colors.lowChip } : tone === "outline" ? { borderColor: colors.lowOutline } : undefined}
    >
      <Text className={cn(type.badge, ink[tone])} style={tone === "tag" || tone === "outline" ? { color: colors.lowBody } : undefined}>{label}</Text>
    </View>
  );
}
