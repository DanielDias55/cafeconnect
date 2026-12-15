import { Pressable, Text, View } from "react-native";

import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { type } from "@/lib/typography";

export type CommunitiesView = "discover" | "mine";

export interface ToggleOption<T extends string> { id: T; label: string; count?: number }

/** The switch under a page title: two or more views of the same page, each optionally with a number. */
export function SegmentToggle<T extends string>({ view, onChange, options }: { view: T; onChange: (view: T) => void; options: readonly ToggleOption<T>[] }) {
  const colors = useThemeColors();
  return (
    <View accessibilityRole="tablist" className="mt-4 flex-row gap-1 rounded-full p-1" style={{ backgroundColor: colors.lowChip }}>
      {options.map((option) => {
        const selected = option.id === view;
        const color = selected ? colors.lowSelectedText : colors.lowBody;
        return (
          <Pressable
            key={option.id}
            testID={`view-${option.id}`}
            aria-selected={selected}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={option.count === undefined ? option.label : `${option.label}, ${option.count}`}
            onPress={() => onChange(option.id)}
            style={{
              backgroundColor: selected ? colors.lowSelected : colors.lowChip,
              borderColor: selected ? colors.lowSelectedOutline : colors.lowChip,
            }}
            className="min-h-[44px] flex-1 flex-row items-center justify-center gap-2 rounded-full border-[1px] px-3 active:opacity-80"
          >
            <Text numberOfLines={1} className={type.chip} style={{ color }}>
              {option.label}
            </Text>
            {option.count === undefined ? null : (
              <Text testID={`view-${option.id}-count`} className={cn(type.badge, "text-brand-deep")}>
                {option.count}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

/** The Communities switch: communities to join, or the ones the member belongs to (with their number). */
export function ViewToggle({ view, onChange, joined }: { view: CommunitiesView; onChange: (view: CommunitiesView) => void; joined: number }) {
  return <SegmentToggle view={view} onChange={onChange} options={[{ id: "discover", label: "Discover" }, { id: "mine", label: "My communities", count: joined }]} />;
}
