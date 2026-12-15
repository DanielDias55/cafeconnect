import { Image } from "expo-image";

// The mark's own proportions (269 x 256 in the Figma export).
export const LOGO_RATIO = 269 / 256;

/**
 * The CaféConnect mark: the orange speech bubble from the user's Figma logo, without the wordmark.
 * Its colour is fixed, so it looks the same in light and dark.
 */
/** `size` is the width; the height follows the mark's proportions. */
export function AppLogo({ size = 40 }: { size?: number }) {
  return <Image testID="app-logo" accessible={false} source={require("@/assets/brand/logo-mark.png")}
    contentFit="contain" style={{ width: size, height: size / LOGO_RATIO }} />;
}
