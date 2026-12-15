import { type ReactNode, useEffect, useMemo, useState } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";

import { useCurrentStatusBarTone } from "@/lib/statusBarTone";
import { useThemeColors } from "@/lib/theme";

// The height a phone keeps for its status bar when the preview frame reports none.
const MIN_HEIGHT = 44;
const BATTERY_LEVEL = 0.8;

// Softens whatever scrolls underneath, on any page colour. A browser-only style, so it is typed here.
const frosted = { backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" } as ViewStyle;

function clock() {
  const now = new Date();
  return `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
}

/**
 * Quick view has no phone around it, so this draws the status bar a phone shows (time, signal, Wi-Fi, battery)
 * over every screen and reserves its height as the top safe area. The signal and battery are illustrative.
 */
export function PreviewStatusBar({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const tone = useCurrentStatusBarTone();
  const [time, setTime] = useState(clock);
  useEffect(() => {
    const timer = setInterval(() => setTime(clock()), 10_000);
    return () => clearInterval(timer);
  }, []);
  const top = Math.max(insets.top, MIN_HEIGHT);
  const value = useMemo(() => ({ top, bottom: insets.bottom, left: insets.left, right: insets.right }), [top, insets.bottom, insets.left, insets.right]);
  const color = tone === "onPhoto" ? colors.photoText : colors.iconTint;

  return <SafeAreaInsetsContext value={value}>
    <View style={{ flex: 1 }}>
      {children}
      <View testID="status-bar" pointerEvents="none" accessible accessibilityLabel={`Status bar, ${time}`}
        className="absolute left-0 right-0 top-0 flex-row items-center justify-between px-[28px]"
        style={[{ height: top, zIndex: 1000 }, tone === "auto" ? [frosted, { backgroundColor: colors.statusSurface }] : undefined]}>
        <Text testID="status-time" allowFontScaling={false} className="font-jakarta-semibold text-[16px] leading-[20px]" style={{ color }}>{time}</Text>
        <View className="flex-row items-center gap-[6px]">
          {/* Signal strength */}
          <Svg width={18} height={12} viewBox="0 0 18 12">
            <Rect x={0} y={8} width={3} height={4} rx={1} fill={color} />
            <Rect x={5} y={5.5} width={3} height={6.5} rx={1} fill={color} />
            <Rect x={10} y={3} width={3} height={9} rx={1} fill={color} />
            <Rect x={15} y={0} width={3} height={12} rx={1} fill={color} />
          </Svg>
          {/* Wi-Fi */}
          <Svg width={17} height={12} viewBox="0 0 17 12" fill="none">
            <Path d="M1.2 4.3a10.4 10.4 0 0 1 14.6 0M3.9 7a6.6 6.6 0 0 1 9.2 0" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
            <Path d="M8.5 11.6 6.3 9.3a3.1 3.1 0 0 1 4.4 0L8.5 11.6Z" fill={color} />
          </Svg>
          {/* Battery */}
          <Svg width={27} height={13} viewBox="0 0 27 13" fill="none">
            <Rect x={0.6} y={0.6} width={22.8} height={11.8} rx={3.4} stroke={color} strokeOpacity={0.45} strokeWidth={1.2} />
            <Rect x={2.4} y={2.4} width={19.2 * BATTERY_LEVEL} height={8.2} rx={2} fill={color} />
            <Path d="M25 4.4v4.2c.9-.3 1.5-1.1 1.5-2.1s-.6-1.8-1.5-2.1Z" fill={color} fillOpacity={0.45} />
          </Svg>
        </View>
      </View>
    </View>
  </SafeAreaInsetsContext>;
}
