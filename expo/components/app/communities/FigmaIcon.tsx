import Svg, { G, Path } from "react-native-svg";

import { useThemeColors } from "@/lib/theme";

import { communityIcons, type CommunityIconName, type TracedIcon } from "./icons";

type IconTone = "ink" | "brand" | "onPhoto" | "selected";

/** One of the Figma line icons at its design size. `tone` picks charcoal ink, the terracotta accent, the fixed ink used over photos or the text colour of a chosen filter button. */
export function FigmaIcon({
  name,
  width,
  height = width,
  tone = "ink",
}: {
  name: CommunityIconName;
  width: number;
  height?: number;
  tone?: IconTone;
}) {
  const colors = useThemeColors();
  const fill =
    tone === "brand" ? colors.iconBrand : tone === "onPhoto" ? colors.iconOnPhoto : tone === "selected" ? colors.lowSelectedText : colors.iconTint;
  const icon: TracedIcon = communityIcons[name];
  const [w, h] = icon.size;
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${w} ${h}`} opacity={icon.opacity}>
      {/* The tracer's coordinates are tenths of a unit with the y axis pointing up. */}
      <G transform={`translate(0 ${h}) scale(0.1 -0.1)`} fill={fill}>
        {icon.paths.map((d, i) => (
          <Path key={i} d={d} />
        ))}
      </G>
    </Svg>
  );
}
