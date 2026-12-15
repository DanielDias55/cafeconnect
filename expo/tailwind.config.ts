import type { Config } from "tailwindcss";

import { radius } from "./lib/radius";

const { hairlineWidth } = require("nativewind/theme");

const semantic = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}", "./lib/**/*.{js,jsx,ts,tsx}"],
  // Must stay "class": with the default "media", NativeWind's web startup colorScheme.set throws → blank screen.
  // Switch schemes with colorScheme.set from nativewind; never change this flag.
  darkMode: "class",
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: semantic("background"),
        foreground: semantic("foreground"),
        card: { DEFAULT: semantic("card"), foreground: semantic("card-foreground") },
        primary: { DEFAULT: semantic("primary"), foreground: semantic("primary-foreground") },
        secondary: { DEFAULT: semantic("secondary"), foreground: semantic("secondary-foreground") },
        muted: { DEFAULT: semantic("muted"), foreground: semantic("muted-foreground") },
        destructive: { DEFAULT: semantic("destructive"), foreground: semantic("destructive-foreground") },
        border: semantic("border"),
        input: semantic("input"),
        // Communities page tokens; see global.css.
        low: {
          background: semantic("low-background"),
          card: semantic("low-card"),
          muted: semantic("low-muted"),
          body: semantic("low-body"),
          ink: semantic("low-ink"),
          field: semantic("low-field"),
          media: semantic("low-media"),
          outline: semantic("low-outline"),
        },
        ink: semantic("ink"),
        // Accent and the two fixed colours. `paper` and `charcoal` never flip: they sit on photos.
        brand: { DEFAULT: "#E26D28", deep: semantic("brand-deep") },
        paper: "#F3F4F5",
        charcoal: "#1C1C1E",
      },
      // Spacing steps (Space and rhythm): gap-item, px-margin, mt-group, pt-pause, …; mirrored as `space` in lib/theme.ts.
      spacing: { inline: "4px", stack: "8px", item: "12px", inset: "16px", margin: "20px", group: "32px", pause: "48px", hero: "96px" },
      // Plus Jakarta Sans, the Figma typeface; loaded in app/_layout.tsx. One family per weight, as native needs.
      fontFamily: {
        jakarta: ["PlusJakartaSans_400Regular"],
        "jakarta-medium": ["PlusJakartaSans_500Medium"],
        "jakarta-semibold": ["PlusJakartaSans_600SemiBold"],
      },
      borderWidth: { hairline: hairlineWidth() },
      height: { hairline: hairlineWidth() },
      borderRadius: {
        control: `${radius.control}px`,
        card: `${radius.card}px`,
        hero: `${radius.hero}px`,
      },
    },
  },
  plugins: [],
} satisfies Config;
