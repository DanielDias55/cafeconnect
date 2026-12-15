import { Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PageEnding } from "@/components/app/PageEnding";
import type { CommunityIconName } from "@/components/app/communities/icons";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import type { PageEnding as Ending } from "@/lib/pageEndings";
import { tabByName } from "@/lib/tabs";
import { space } from "@/lib/theme";

/**
 * The empty frame of a main page: its name and purpose, with the safe areas and tab bar handled.
 * Each page replaces this with its imported design.
 */
export function PageShell({ tab, ending }: { tab: string; ending?: { icon: CommunityIconName; text: Ending } }) {
  const { title, purpose } = tabByName(tab);
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  // iOS native tabs inset the scroll view themselves.
  const top = Platform.OS === "ios" ? 0 : insets.top;
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        ...readable,
        paddingTop: top + space.margin,
        paddingBottom: clearance + space.margin,
        paddingHorizontal: space.margin,
        gap: space.stack,
      }}
    >
      <Text accessibilityRole="header" className="text-[34px] font-bold leading-[41px] text-foreground">
        {title}
      </Text>
      <Text className="text-[17px] leading-[22px] text-muted-foreground">{purpose}</Text>
      {ending ? <PageEnding icon={ending.icon} ending={ending.text} /> : null}
    </ScrollView>
  );
}
