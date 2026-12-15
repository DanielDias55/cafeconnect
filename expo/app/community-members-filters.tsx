import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { ChoicePill, ChoiceRow, FilterSection, MarkRow } from "@/components/app/communities/FilterControls";
import { FilterPanel } from "@/components/app/communities/FilterPanel";
import { entriesFor } from "@/components/app/community-members/entries";
import { communityRoles, defaultMemberFilters, filterMembers, kindChoices, type MemberFilters, memberResultsLabel, toggle } from "@/lib/communityMembers";
import { membersSearch, useMembersSearch } from "@/lib/communityMembersSearch";

/**
 * The panel behind the filter button on a community's Members page. Choices are a draft until the confirm button
 * is pressed; closing any other way leaves the list as it was.
 */
export default function CommunityMembersFiltersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { query, filters } = useMembersSearch();
  const [draft, setDraft] = useState<MemberFilters>(filters);
  const count = filterMembers(entriesFor(id), query, draft).length;

  return (
    <FilterPanel
      title="Filter members"
      name="filters"
      fraction={0.62}
      onClear={() => setDraft(defaultMemberFilters)}
      confirmLabel={memberResultsLabel(count)}
      onConfirm={() => membersSearch.setFilters(draft)}
    >
      <FilterSection title="Role" first>
        <ChoiceRow>
          {communityRoles.map((role) => (
            <ChoicePill key={role} kind="checkbox" label={role} selected={draft.roles.includes(role)}
              onPress={() => setDraft((current) => ({ ...current, roles: toggle(current.roles, role) }))} />
          ))}
        </ChoiceRow>
      </FilterSection>

      <FilterSection title="From">
        <ChoiceRow>
          {kindChoices.map((choice) => (
            <ChoicePill key={choice.value} kind="checkbox" label={choice.label} selected={draft.kinds.includes(choice.value)}
              onPress={() => setDraft((current) => ({ ...current, kinds: toggle(current.kinds, choice.value) }))} />
          ))}
        </ChoiceRow>
      </FilterSection>

      <FilterSection title="Show only">
        <MarkRow kind="checkbox" label="New members" selected={draft.newOnly} onPress={() => setDraft((current) => ({ ...current, newOnly: !current.newOnly }))} />
        <MarkRow kind="checkbox" label="People who share an interest with you" selected={draft.sharedOnly}
          onPress={() => setDraft((current) => ({ ...current, sharedOnly: !current.sharedOnly }))} />
      </FilterSection>
    </FilterPanel>
  );
}
