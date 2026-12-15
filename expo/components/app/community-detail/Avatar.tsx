import { Image } from "expo-image";
import { Text, View } from "react-native";

import { initials } from "@/lib/communityDetail";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";

/** How far the friend ring stands off the picture: a 2px gap and a 2px line on every side. */
export const RING_ROOM = 8;

/**
 * A person shown by their profile picture, or by their initials on the soft chip tone when they have none.
 * `ring` draws the thin accent circle, with a little air around the picture, that marks the reader's friends.
 */
export function Avatar({ name, photo, size = 44, ring = false }: { name: string; photo?: number; size?: number; ring?: boolean }) {
  const colors = useThemeColors();
  const face = <View accessible accessibilityLabel={name} className="items-center justify-center overflow-hidden rounded-full border-[1px]"
    style={{ width: size, height: size, backgroundColor: colors.lowChip, borderColor: colors.lowOutline }}>
    {photo ? <Image source={photo} contentFit="cover" style={{ width: size, height: size }} /> : size >= 32 ? <Text className={type.badge} style={{ color: colors.lowBody }}>{initials(name)}</Text> : null}
  </View>;
  if (!ring) return face;
  return <View testID="friend-ring" className="items-center justify-center rounded-full border-[2px] border-brand" style={{ width: size + RING_ROOM, height: size + RING_ROOM }}>{face}</View>;
}
