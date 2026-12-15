import { useState } from "react";
import { Text, View } from "react-native";

import { FigmaIcon } from "@/components/app/communities/FigmaIcon";
import { ChoicePill, ChoiceRow, FilterSection, MarkRow, SubLabel } from "@/components/app/communities/FilterControls";
import { FilterPanel } from "@/components/app/communities/FilterPanel";
import { city, plans } from "@/data/demo";
import { isUpcoming } from "@/lib/communityCards";
import { planContext } from "@/lib/planData";
import {
  clearPlanPanel, costChoices, dateOptions, filterPlans, joiningChoices, nearOptions, organiserChoices, type PlanFilters, planResultsLabel,
  setNearKm, settingChoices, sizeChoices, togglePlanChoice,
} from "@/lib/planFilters";
import { planSearch, usePlanSearch } from "@/lib/planSearch";

const unique = (values: string[]): string[] => [...new Set(values)].sort((a, b) => a.localeCompare(b));

/**
 * The panel behind the filter button on the Plans page. Choices are a draft until the confirm button is pressed;
 * closing any other way leaves the list as it was.
 */
export default function PlanFiltersScreen() {
  const { query, filters } = usePlanSearch();
  const [draft, setDraft] = useState<PlanFilters>(filters);
  const [ctx] = useState(() => planContext());
  const upcoming = plans.filter((plan) => isUpcoming(plan, ctx.now.getTime()));
  // Only what upcoming plans actually offer, so no choice is a dead end by itself.
  const activities = unique(upcoming.flatMap((plan) => plan.interests));
  const neighbourhoods = unique(upcoming.map((plan) => plan.neighbourhood));
  const count = filterPlans(plans, query, draft, ctx).length;
  const pills = <K extends "dates" | "joining" | "organiser" | "sizes" | "cost" | "settings">(key: K, options: readonly { value: PlanFilters[K][number]; label: string }[]) => (
    <ChoiceRow>
      {options.map((option) => (
        <ChoicePill key={option.value} kind="checkbox" label={option.label} selected={(draft[key] as readonly string[]).includes(option.value)}
          onPress={() => setDraft((current) => togglePlanChoice(current, key, option.value))} />
      ))}
    </ChoiceRow>
  );

  return (
    <FilterPanel title="Filter plans" name="filters" fraction={0.85} onClear={() => setDraft(clearPlanPanel)}
      confirmLabel={planResultsLabel(count)} onConfirm={() => planSearch.setFilters(draft)}>
      <FilterSection title="Activity type" first>
        <ChoiceRow>
          {activities.map((activity) => (
            <ChoicePill key={activity} kind="checkbox" label={activity} selected={draft.activities.includes(activity)}
              onPress={() => setDraft((current) => togglePlanChoice(current, "activities", activity))} />
          ))}
        </ChoiceRow>
      </FilterSection>

      <FilterSection title="Date">{pills("dates", dateOptions)}</FilterSection>

      <FilterSection title="Location">
        <View className="mb-1 flex-row items-center gap-2">
          <FigmaIcon name="location" width={20} height={19} />
          <Text className="font-jakarta-medium text-[14px] leading-[20px] text-ink">{city}</Text>
        </View>
        <MarkRow kind="checkbox" label="Near me" selected={draft.near} onPress={() => setDraft((current) => ({ ...current, near: !current.near }))} />
        <SubLabel title="How near" first />
        <ChoiceRow>
          {nearOptions.map((km) => (
            <ChoicePill key={km} kind="radio" label={`Within ${km} km`} selected={draft.near && draft.nearKm === km} onPress={() => setDraft((current) => setNearKm(current, km))} />
          ))}
        </ChoiceRow>
        <SubLabel title="Neighbourhood" />
        <ChoiceRow>
          {neighbourhoods.map((place) => (
            <ChoicePill key={place} kind="checkbox" label={place} selected={draft.neighbourhoods.includes(place)}
              onPress={() => setDraft((current) => togglePlanChoice(current, "neighbourhoods", place))} />
          ))}
        </ChoiceRow>
      </FilterSection>

      <FilterSection title="Joining">{pills("joining", joiningChoices)}</FilterSection>
      <FilterSection title="Organiser">{pills("organiser", organiserChoices)}</FilterSection>
      <FilterSection title="Group size">{pills("sizes", sizeChoices)}</FilterSection>
      <FilterSection title="Friends going">
        <MarkRow kind="checkbox" label="Only plans a friend is going to" selected={draft.friendsGoing}
          onPress={() => setDraft((current) => ({ ...current, friendsGoing: !current.friendsGoing }))} />
      </FilterSection>
      <FilterSection title="Cost">{pills("cost", costChoices)}</FilterSection>
      <FilterSection title="Setting">{pills("settings", settingChoices)}</FilterSection>
    </FilterPanel>
  );
}
