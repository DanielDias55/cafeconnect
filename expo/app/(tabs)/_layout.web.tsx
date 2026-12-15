import { Tabs } from "expo-router/js-tabs";

import { TabIcon } from "@/components/app/TabIcon";
import { FloatingTabBar } from "@/components/floating-tab-bar";
import { tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const colors = useThemeColors();
  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.tabActive }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size, focused }) => <TabIcon name={tab.icon} color={color} size={size} focused={focused} />,
          }}
        />
      ))}
    </Tabs>
  );
}
