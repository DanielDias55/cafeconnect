import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PageEnding } from "@/components/app/PageEnding";
import { RevealBar, useScrollReveal } from "@/components/app/RevealBar";
import { PlanFeedCard } from "@/components/app/plans/PlanFeedCard";
import { PLANS_MARGIN, PlanSearchControls, PlansHeader, type PlansView } from "@/components/app/plans/PlansHeader";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { currentMemberId, type Plan, plans } from "@/data/demo";
import { soonestFirst } from "@/lib/communityCards";
import { readable } from "@/lib/layout";
import { plansEnding } from "@/lib/pageEndings";
import { type FeedRow, groupByDay } from "@/lib/planCards";
import { planContext } from "@/lib/planData";
import { isMine } from "@/lib/planDetail";
import { filterPlans, isSearching } from "@/lib/planFilters";
import { usePlanParticipation } from "@/lib/planParticipation";
import { planSearch, usePlanSearch } from "@/lib/planSearch";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";

function Empty({ title, text, action, onAction, testID }: { title: string; text: string; action: string; onAction: () => void; testID: string }) {
  const colors = useThemeColors();
  return (
    <View testID={testID} className="mt-2 items-center rounded-[20px] border-[1px] bg-low-card px-5 py-8" style={{ borderColor: colors.lowOutline }}>
      <Text className={cn(type.cardTitle, "text-center text-ink")}>{title}</Text>
      <Text className={cn(type.supporting, "mt-1 text-center")} style={{ color: colors.lowMuted }}>{text}</Text>
      <Pressable accessibilityRole="button" onPress={onAction} className="mt-5 min-h-[48px] items-center justify-center rounded-[14px] bg-ink px-5 active:opacity-80">
        <Text className={cn(type.action, "text-low-card")}>{action}</Text>
      </Pressable>
    </View>
  );
}

/** The day leads each group of plans: the calendar is what sets this page apart. */
function DayHeading({ label, date, first }: { label: string; date?: string; first: boolean }) {
  const colors = useThemeColors();
  return (
    <View className={cn("flex-row items-baseline gap-2", first ? "mt-2" : "mt-4")}>
      <Text accessibilityRole="header" className={cn(type.sectionHeading, "text-ink")}>{label}</Text>
      {date ? <Text className={type.meta} style={{ color: colors.lowMuted }}>{date}</Text> : null}
    </View>
  );
}

// Space between the top of the feed and the header.
const TOP_GAP = 13;

export default function PlansScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const clearance = useTabBarClearance();
  const { query, filters } = usePlanSearch();
  const participation = usePlanParticipation();
  const [view, setView] = useState<PlansView>("upcoming");
  const own = view === "mine";
  const ctx = planContext();
  const searching = isSearching(query, filters);
  const upcoming = filterPlans(plans, query, filters, ctx);
  const mine = soonestFirst(plans.filter((plan) => isMine(plan, currentMemberId, participation, ctx.now.getTime())));
  const rows: FeedRow<Plan>[] = groupByDay(own ? mine : upcoming, ctx.now);
  // iOS native tabs inset the scroll view themselves.
  const top = Platform.OS === "ios" ? 0 : insets.top;

  // The search bar that slides down on scrolling up.
  const { shown, height: barHeight, hideUntil, onScroll } = useScrollReveal();
  // The bar belongs to Upcoming; leaving it puts the bar away.
  useEffect(() => {
    if (own) shown.value = 0;
  }, [own, shown]);
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Animated.FlatList
        testID="plans-list"
        style={{ flex: 1, backgroundColor: colors.lowBackground }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        data={rows}
        keyExtractor={(row) => row.key}
        ListHeaderComponent={<PlansHeader view={view} onView={setView} mine={mine.length} results={searching && !own ? upcoming.length : undefined}
          onLayout={(height) => { hideUntil.value = TOP_GAP + height; }} />}
        ListEmptyComponent={own
          ? <Empty testID="plans-none-mine" title="No plans yet" text="Plans you join, ask to join or mark Interested are kept here." action="Browse upcoming plans" onAction={() => setView("upcoming")} />
          : searching
          ? <Empty testID="plans-no-results" title={query.trim() === "" ? "No plans match" : `No plans match “${query.trim()}”`} text="Try a different search or remove some filters." action="Clear search and filters" onAction={planSearch.clear} />
          : <Empty testID="plans-none" title="Nothing on the calendar yet" text="New plans will appear here as hosts add them." action="See my plans" onAction={() => setView("mine")} />}
        // The sign-off follows the last card; an empty list has its own message instead.
        ListFooterComponent={rows.length > 0 ? <PageEnding icon="cup" ending={plansEnding} /> : undefined}
        renderItem={({ item, index }) => item.kind === "day" ? <DayHeading label={item.label} date={item.date} first={index === 0} /> : <PlanFeedCard plan={item.plan} />}
        contentContainerStyle={{ ...readable, paddingTop: top + TOP_GAP, paddingBottom: clearance + 20, paddingHorizontal: PLANS_MARGIN, gap: 12 }}
      />
      {own ? null : (
        <RevealBar shown={shown} height={barHeight} margin={PLANS_MARGIN} testID="plans-reveal-bar">
          <PlanSearchControls prefix="pinned-" />
        </RevealBar>
      )}
    </KeyboardAvoidingView>
  );
}
