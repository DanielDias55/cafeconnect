import { router } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useThemeColors } from "@/lib/theme";
import { tabLabel } from "@/lib/typography";

import type { TabAction } from "./tab-action-shared";

const BAR_HEIGHT = 62;
/** The capsule floats this far above the bottom edge (or the home indicator). */
const BAR_GAP = 8;
/** Height of the soft edge above the capsule where the blur beneath it fades out. */
const BAR_FADE = 28;

/** Bottom space a tab screen's scroll content needs to clear the floating tab bar in Quick view. */
export function useTabBarClearance(): number {
  return BAR_HEIGHT + BAR_GAP + BAR_FADE + useSafeAreaInsets().bottom;
}

/**
 * Quick view's stand-in for the iOS 26 tab bar: a floating capsule over the content, the selected tab on a soft pill.
 *
 * Pass it to the web layout's `Tabs` as `tabBar={(props) => <FloatingTabBar {...props} action={tabAction} />}`; `action`
 * draws the app's main create action as a circle beside the bar, as iOS 26 does.
 */
export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  action,
}: BottomTabBarProps & { action?: TabAction }) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const glass = {
    backgroundColor: colors.tabBar,
    borderWidth: 1,
    borderColor: colors.tabOutline,
    ...(Platform.OS === "web"
      ? ({
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          boxShadow: colors.tabShadow,
        } as object)
      : null),
  };
  const routes = state.routes.filter((r) => {
    const o = descriptors[r.key].options as {
      href?: string | null;
      tabBarItemStyle?: { display?: string };
    };
    return o.href !== null && o.tabBarItemStyle?.display !== "none";
  });
  // Blurred, lightly tinted zone from the screen's bottom edge to just above the capsule; the mask dissolves its top edge.
  const mask = "linear-gradient(to top, #000 0%, #000 25%, transparent 100%)";
  const haze = {
    backgroundColor: colors.tabScrim,
    backdropFilter: "blur(4px)",
    WebkitBackdropFilter: "blur(4px)",
    maskImage: mask,
    WebkitMaskImage: mask,
  } as object;
  return (
    <>
    <View
      testID="tab-bar-haze"
      pointerEvents="none"
      style={[
        { position: "absolute", left: 0, right: 0, bottom: 0, height: BAR_HEIGHT + BAR_GAP + BAR_FADE + insets.bottom },
        haze,
      ]}
    />
    <View
      testID="tab-bar"
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: BAR_GAP + insets.bottom,
        alignItems: "center",
        paddingHorizontal: 16,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          maxWidth: "100%",
        }}
      >
        <View
          accessibilityRole="tablist"
          style={[
            glass,
            {
              flexDirection: "row",
              height: BAR_HEIGHT,
              padding: 4,
              gap: 2,
              flexShrink: 1,
              width: 400,
              maxWidth: "100%",
              borderRadius: BAR_HEIGHT / 2,
            },
          ]}
        >
          {routes.map((route) => {
            const { options } = descriptors[route.key];
            const focused = state.routes[state.index]?.key === route.key;
            const tint = focused
              ? (options.tabBarActiveTintColor ?? colors.tabActive)
              : colors.tabInactive;
            const label =
              typeof options.tabBarLabel === "string"
                ? options.tabBarLabel
                : (options.title ?? route.name);
            const badge = options.tabBarBadge;
            const onPress = () => {
              const event = emitter.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            };
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                aria-selected={focused}
                accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
                onPress={onPress}
                style={{
                  minWidth: 0,
                  flex: 1,
                  minHeight: 48,
                  paddingHorizontal: 2,
                  borderRadius: (BAR_HEIGHT - 8) / 2,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  backgroundColor: focused
                    ? colors.tabIndicator
                    : "transparent",
                }}
              >
                <View>
                  {options.tabBarIcon?.({ focused, color: tint, size: 24 })}
                  {badge != null ? (
                    <View
                      style={{
                        position: "absolute",
                        top: -4,
                        right: -10,
                        minWidth: 18,
                        height: 18,
                        borderRadius: 9,
                        paddingHorizontal: 5,
                        backgroundColor: colors.destructive,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontSize: 11,
                          fontWeight: "600",
                        }}
                      >
                        {String(badge)}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text
                  numberOfLines={1}
                  style={{
                    ...tabLabel,
                    color: tint,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {action ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={action.title}
            onPress={() => router.push(action.href)}
            style={[
              glass,
              {
                width: BAR_HEIGHT,
                height: BAR_HEIGHT,
                borderRadius: BAR_HEIGHT / 2,
                alignItems: "center",
                justifyContent: "center",
              },
            ]}
          >
            <SymbolView
              name={{ web: action.web } as never}
              tintColor={colors.tabActive}
              size={26}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
    </>
  );
}
