import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { ChoicePill, ChoiceRow, FilterSection } from "@/components/app/communities/FilterControls";
import { FilterPanel } from "@/components/app/communities/FilterPanel";
import { activityFor } from "@/components/app/community-activity/entries";
import { type ActivityFilters, authorChoices, defaultActivityFilters, filterPosts, postResultsLabel, timeChoices } from "@/lib/communityActivity";
import { activitySearch, useActivitySearch } from "@/lib/communityActivitySearch";
import { useCommunityMembership } from "@/lib/communityMembership";

/**
 * The panel behind the filter button on a community's Activity page: who shared a post and when. One choice per
 * section. Choices are a draft until the confirm button is pressed; closing any other way leaves the list as it was.
 */
export default function CommunityActivityFiltersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { query, filters } = useActivitySearch();
  const participation = useCommunityMembership();
  const [draft, setDraft] = useState<ActivityFilters>(filters);
  const count = filterPosts(activityFor(id, participation).entries, query, draft, new Date()).length;

  return (
    <FilterPanel
      title="Filter posts"
      name="filters"
      fraction={0.52}
      onClear={() => setDraft(defaultActivityFilters)}
      confirmLabel={postResultsLabel(count)}
      onConfirm={() => activitySearch.setFilters(draft)}
    >
      <FilterSection title="Shared by" first>
        <ChoiceRow>
          {authorChoices.map((choice) => (
            <ChoicePill key={choice.value} kind="radio" label={choice.label} selected={draft.author === choice.value}
              onPress={() => setDraft((current) => ({ ...current, author: choice.value }))} />
          ))}
        </ChoiceRow>
      </FilterSection>

      <FilterSection title="When">
        <ChoiceRow>
          {timeChoices.map((choice) => (
            <ChoicePill key={choice.value} kind="radio" label={choice.label} selected={draft.time === choice.value}
              onPress={() => setDraft((current) => ({ ...current, time: choice.value }))} />
          ))}
        </ChoiceRow>
      </FilterSection>
    </FilterPanel>
  );
}
