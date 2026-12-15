import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f2f2f7",
    foreground: "#000000",
    card: "#ffffff",
    cardForeground: "#000000",
    primary: "#0040dd",
    primaryForeground: "#ffffff",
    secondary: "#e5e5ea",
    secondaryForeground: "#000000",
    muted: "#e5e5ea",
    mutedForeground: "#5c5c61",
    destructive: "#d70015",
    destructiveForeground: "#ffffff",
    border: "#e7e7e8",
    input: "#e5e5ea",
    // Line icons: charcoal ink, the terracotta accent (3.2:1 on white), and the fixed ink for icons on a paper
    // button over a photo.
    iconTint: "#1c1c1e",
    iconBrand: "#e26d28",
    // White for the label and icon of a button filled with the accent; the same in both appearances.
    onAccent: "#ffffff",
    iconOnPhoto: "#1c1c1e",
    // Fixed paper, for an icon on a charcoal label over a photo.
    iconOnCharcoal: "#f3f4f5",
    // Soft lift under the white cards.
    cardShadow: "rgba(0, 0, 0, 0.07)",
    // Fixed colours for anything over a photo's top edge: light status text and the fade behind it.
    photoText: "#f3f4f5",
    photoScrim: "rgba(28, 28, 30, 0.5)",
    photoScrimClear: "rgba(28, 28, 30, 0)",
    // Page surface kept behind the status bar so scrolling content stays clear of the time and battery.
    statusSurface: "rgba(248, 249, 250, 0.86)",
    lowBackground: "#f8f9fa",
    lowCard: "#ffffff",
    lowMuted: "#484a50",
    lowBody: "#484a50",
    lowOutline: "#d5d8dd",
    // Solid grey behind suggestion chips and tags (no see-through tints).
    lowChip: "#eef0f3",
    // A chosen filter button: soft terracotta fill, accent outline, deep terracotta text (5.3:1 on the fill).
    lowSelected: "#fdf1eb",
    lowSelectedOutline: "#e26d28",
    lowSelectedText: "#a84810",
    // Dim laid over the blurred page behind a panel.
    scrim: "rgba(28, 28, 30, 0.32)",
    // Page tint laid under the bottom bar, fading out upwards with the blur.
    tabScrim: "rgba(248, 249, 250, 0.3)",
    tabOutline: "#d5d8dd",
    tabShadow: "0 8px 28px rgba(0,0,0,0.08)",
    // Bottom bar: white surface like the cards; the current page takes the chosen-filter colours (deep terracotta on a soft
    // terracotta backing, 5.3:1), the others strong secondary text.
    tabBar: "#ffffff",
    tabActive: "#a84810",
    tabInactive: "#484a50",
    tabIndicator: "#fdf1eb",
  },
  dark: {
    background: "#000000",
    foreground: "#ffffff",
    card: "#1c1c1e",
    cardForeground: "#ffffff",
    primary: "#409cff",
    primaryForeground: "#000000",
    secondary: "#2c2c2e",
    secondaryForeground: "#ffffff",
    muted: "#2c2c2e",
    mutedForeground: "#98989d",
    destructive: "#ff453a",
    destructiveForeground: "#000000",
    border: "#38383a",
    input: "#2c2c2e",
    iconTint: "#f5f5f2",
    iconBrand: "#f0935a",
    // White for the label and icon of a button filled with the accent; the same in both appearances.
    onAccent: "#ffffff",
    iconOnPhoto: "#1c1c1e",
    // Fixed paper, for an icon on a charcoal label over a photo.
    iconOnCharcoal: "#f3f4f5",
    cardShadow: "rgba(0, 0, 0, 0.5)",
    // Fixed colours for anything over a photo's top edge: light status text and the fade behind it.
    photoText: "#f3f4f5",
    photoScrim: "rgba(28, 28, 30, 0.5)",
    photoScrimClear: "rgba(28, 28, 30, 0)",
    statusSurface: "rgba(18, 18, 19, 0.86)",
    lowBackground: "#121213",
    lowCard: "#1c1c1e",
    lowMuted: "#c8c8cc",
    lowBody: "#c8c8cc",
    lowOutline: "#4c4c51",
    lowChip: "#2c2c2e",
    // Dark counterpart: deep brown fill with light terracotta text (6.2:1 on the fill).
    lowSelected: "#3a2418",
    lowSelectedOutline: "#f0935a",
    lowSelectedText: "#f0935a",
    scrim: "rgba(0, 0, 0, 0.6)",
    tabScrim: "rgba(18, 18, 19, 0.3)",
    tabOutline: "#4c4c51",
    tabShadow: "0 8px 28px rgba(0,0,0,0.45)",
    tabBar: "#1c1c1e",
    tabActive: "#f0935a",
    tabInactive: "#c8c8cc",
    tabIndicator: "#3a2418",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
