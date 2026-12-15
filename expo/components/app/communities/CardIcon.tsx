import Svg, { Circle, Path } from "react-native-svg";
import { useThemeColors } from "@/lib/theme";

export type CardIconName =
  | "members" | "calendar" | "play" | "share" | "back" | "flag" | "bell" | "plus" | "check" | "close" | "unsave" | "repeat" | "person" | "info" | "more" | "eye" | "pin" | "clock" | "history" | "star";

/** Small line icons, matching the rounded outlines of the card's topic marks. `tone` follows the text the icon sits beside. */
export function CardIcon({ name, onPhoto = false, onCharcoal = false, size = 18, tone = "ink" }: { name: CardIconName; onPhoto?: boolean; onCharcoal?: boolean; size?: number; tone?: "ink" | "muted" | "selected" | "inverse" | "brand" | "onAccent" }) {
  const colors = useThemeColors();
  const color = onCharcoal ? colors.iconOnCharcoal : onPhoto ? colors.iconOnPhoto : tone === "onAccent" ? colors.onAccent : tone === "brand" ? colors.iconBrand : tone === "selected" ? colors.lowSelectedText : tone === "inverse" ? colors.lowCard : tone === "muted" ? colors.lowMuted : colors.iconTint;
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    {name === "members" ? <><Circle cx={9} cy={7} r={3} /><Path d="M3 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 4v2" /></> : null}
    {name === "calendar" ? <><Path d="M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2" /></> : null}
    {name === "share" ? <Path d="M12 15V3m-4 4 4-4 4 4M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /> : null}
    {name === "play" ? <Path d="m9 5 10 7-10 7Z" /> : null}
    {name === "back" ? <Path d="m15 5-7 7 7 7" /> : null}
    {name === "flag" ? <Path d="M6 21V4m0 1h11l-2.5 4 2.5 4H6" /> : null}
    {name === "bell" ? <Path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Zm4 4.5a2 2 0 0 0 4 0" /> : null}
    {name === "plus" ? <Path d="M12 5v14M5 12h14" /> : null}
    {name === "check" ? <Path d="m5 12.5 4.5 4.5L19 7" /> : null}
    {/* A bookmark with a line through it: takes a save away. */}
    {name === "unsave" ? <Path d="M4 4l16 16M6.5 7.5V20l5.5-4 5.5 4v-2M10 4.5h6.5a1 1 0 0 1 1 1V13" /> : null}
    {name === "close" ? <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /> : null}
    {name === "repeat" ? <Path d="M4 11V9a3 3 0 0 1 3-3h12m-3-3 3 3-3 3m4 4v2a3 3 0 0 1-3 3H5m3 3-3-3 3-3" /> : null}
    {name === "person" ? <><Circle cx={12} cy={8} r={3.5} /><Path d="M5 20v-1a7 7 0 0 1 14 0v1" /></> : null}
    {name === "eye" ? <><Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><Circle cx={12} cy={12} r={3} /></> : null}
    {name === "pin" ? <Path d="M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6Zm3 11v6" /> : null}
    {name === "clock" ? <><Circle cx={12} cy={12} r={9} /><Path d="M12 7v5l3.5 2" /></> : null}
    {name === "history" ? <Path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5m0-4.5v4.5H8M12 7.5V12l3 2" /> : null}
    {name === "star" ? <Path d="m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8Z" /> : null}
    {name === "info" ? <><Circle cx={12} cy={12} r={9} /><Path d="M12 11v5m0-8.2v.2" /></> : null}
    {name === "more" ? <><Circle cx={12} cy={5} r={0.9} /><Circle cx={12} cy={12} r={0.9} /><Circle cx={12} cy={19} r={0.9} /></> : null}
  </Svg>;
}
