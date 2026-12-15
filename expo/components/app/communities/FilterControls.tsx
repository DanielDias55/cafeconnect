import { Children, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { FigmaIcon } from "./FigmaIcon";
import type { CommunityIconName } from "./icons";

/** A small line glyph for the filter controls: the close cross and the tick. */
export function Glyph({ name, size, color }: { name: "close" | "check"; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path
        d={name === "close" ? "M5 5l10 10M15 5L5 15" : "M4.5 10.5l3.5 3.5 7.5-8"}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** One titled group of choices in the filter sheet, with a divider above it. */
export function FilterSection({ title, first, children }: { title: string; first?: boolean; children: ReactNode }) {
  const colors = useThemeColors();
  return (
    <View>
      {first ? null : <View className="mb-4 mt-5 h-[1px]" style={{ backgroundColor: colors.lowOutline }} />}
      <Text accessibilityRole="header" className="mb-3 font-jakarta-medium text-[14px] leading-[20px] text-ink">
        {title}
      </Text>
      {children}
    </View>
  );
}

/** A wrapping row of choices. With `columns`, the choices sit in two equal columns instead of wrapping by their own width. */
export function ChoiceRow({ children, columns }: { children: ReactNode; columns?: boolean }) {
  if (!columns) return <View className="flex-row flex-wrap gap-2">{children}</View>;
  return (
    <View className="flex-row flex-wrap" style={{ margin: -4 }}>
      {Children.map(children, (child) => (child == null ? null : <View style={{ width: "50%", padding: 4 }}>{child}</View>))}
    </View>
  );
}

/** A smaller label for one group of choices inside a section. */
export function SubLabel({ title, first }: { title: string; first?: boolean }) {
  const colors = useThemeColors();
  return (
    <Text
      accessibilityRole="header"
      className={cn("mb-2 font-jakarta-medium text-[12px] leading-[16px]", first ? "" : "mt-5")}
      style={{ color: colors.lowMuted }}
    >
      {title}
    </Text>
  );
}

/** A pill that is either chosen (terracotta tint) or not (card with an outline). `kind` only changes how it is announced. */
export function ChoicePill({
  label,
  selected,
  onPress,
  kind,
  icon,
  tile,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  kind: "radio" | "checkbox";
  /** Fills its column in a `<ChoiceRow columns>`: the content starts at the left and a long label runs onto a second line. */
  tile?: boolean;
  /** A line icon in front of the label: the accent when not chosen, the text colour when chosen. */
  icon?: CommunityIconName;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole={kind}
      accessibilityLabel={label}
      accessibilityState={kind === "radio" ? { selected } : { checked: selected }}
      onPress={onPress}
      className={cn(
        "min-h-[44px] flex-row items-center border-[1px] active:opacity-80",
        tile ? "flex-1 justify-start gap-[6px] rounded-[22px] py-[6px] pl-3 pr-3" : "justify-center gap-2 rounded-full pr-4",
        tile ? "" : icon === undefined ? "pl-4" : "pl-3",
      )}
      style={{
        backgroundColor: selected ? colors.lowSelected : colors.lowCard,
        borderColor: selected ? colors.lowSelectedOutline : colors.lowOutline,
      }}
    >
      {/* In a tile the icon and label share an inner row, so the icon stays level with the first line of a label that wraps. */}
      <View className={cn("flex-row", tile ? "flex-1 items-start gap-[6px]" : "items-center gap-2")}>
        {icon === undefined ? null : (
          <View testID={tile ? "choice-icon" : undefined} style={{ flexShrink: 0 }}>
            <FigmaIcon name={icon} width={20} tone={selected ? "selected" : "brand"} />
          </View>
        )}
        <Text className={cn("font-jakarta-medium text-[14px] leading-[20px]", tile ? "flex-1" : "")} style={{ color: selected ? colors.lowSelectedText : colors.iconTint }}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/** A full-width row with a round (one of several) or square (on or off) mark in front of its label. */
export function MarkRow({
  label,
  selected,
  onPress,
  kind,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  kind: "radio" | "checkbox";
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole={kind}
      accessibilityLabel={label}
      accessibilityState={kind === "radio" ? { selected } : { checked: selected }}
      onPress={onPress}
      className="min-h-[44px] flex-row items-center gap-3 active:opacity-70"
    >
      <View
        className={cn(
          "h-[22px] w-[22px] items-center justify-center border-[1.5px]",
          kind === "radio" ? "rounded-full" : "rounded-[6px]",
        )}
        style={{
          backgroundColor: selected && kind === "checkbox" ? colors.lowSelectedText : colors.lowCard,
          borderColor: selected ? colors.lowSelectedText : colors.lowMuted,
        }}
      >
        {selected && kind === "radio" ? (
          <View className="h-[10px] w-[10px] rounded-full" style={{ backgroundColor: colors.lowSelectedText }} />
        ) : null}
        {selected && kind === "checkbox" ? <Glyph name="check" size={16} color={colors.lowCard} /> : null}
      </View>
      <Text className="flex-1 font-jakarta text-[14px] leading-[20px] text-ink">{label}</Text>
    </Pressable>
  );
}
