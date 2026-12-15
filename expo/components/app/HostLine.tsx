import { Text, View } from "react-native";

import { Avatar } from "@/components/app/community-detail/Avatar";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

/** Who is behind a card: a small picture and one quiet line, placed right under the card's title on plan and community cards alike. */
export function HostLine({ name, photo, label, testID }: { name: string; photo?: number; label: string; testID?: string }) {
  const colors = useThemeColors();
  return <View testID={testID} className="flex-row items-center gap-2">
    <Avatar name={name} photo={photo} size={28} />
    <Text numberOfLines={1} className={cn(type.meta, "flex-1")} style={{ color: colors.lowMuted }}>{label}</Text>
  </View>;
}
