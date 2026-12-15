import { useState } from "react";
import { Text } from "react-native";

import { atmosphereIcon, communityTypeIcon } from "@/components/app/communities/filterIcons";
import { topicIcon } from "@/components/app/communities/topicIcons";
import { ChoicePill, ChoiceRow, FilterSection, MarkRow, SubLabel } from "@/components/app/communities/FilterControls";
import { FilterPanel, resultsLabel } from "@/components/app/communities/FilterPanel";
import { discoverCommunities } from "@/data/demo";
import {
  accessibilityOptions,
  atmosphereChoices,
  commitmentOptions,
  type CommunityFilters,
  communityTypes,
  distanceOptions,
  defaultFilters,
  filterCommunities,
  interestAreas,
  joiningOptions,
  languageOptions,
  rhythmOptions,
  toggleChoice,
} from "@/lib/communityFilters";
import { communitySearch, useCommunitySearch } from "@/lib/communitySearch";
import { useThemeColors } from "@/lib/theme";
import { topicUsage } from "@/lib/topicUsage";

/**
 * The panel behind the filter button on the Communities page: every filter, with the topics as the first section.
 * Choices are a draft until the confirm button is pressed.
 */
export default function CommunityFiltersScreen() {
  const colors = useThemeColors();
  const { query, filters } = useCommunitySearch();
  const [draft, setDraft] = useState<CommunityFilters>(filters);
  const count = filterCommunities(discoverCommunities, query, draft).length;

  return (
    <FilterPanel
      title="Filter communities"
      name="filters"
      fraction={0.85}
      onClear={() => setDraft(defaultFilters)}
      confirmLabel={resultsLabel(count)}
      onConfirm={() => {
        // The quick row under the search bar follows the topics chosen here.
        topicUsage.apply(filters.areas, draft.areas);
        communitySearch.setFilters(draft);
      }}
    >
      <FilterSection title="Topics" first>
        <ChoiceRow columns>
          {interestAreas.map((area) => (
            <ChoicePill
              key={area}
              kind="checkbox"
              tile
              label={area}
              icon={topicIcon[area]}
              selected={draft.areas.includes(area)}
              onPress={() => setDraft((current) => toggleChoice(current, "areas", area))}
            />
          ))}
        </ChoiceRow>
      </FilterSection>

      <FilterSection title="Community type">
        <ChoiceRow columns>
          {communityTypes.map((type) => (
            <ChoicePill
              key={type}
              kind="checkbox"
              tile
              label={type}
              icon={communityTypeIcon[type]}
              selected={draft.types.includes(type)}
              onPress={() => setDraft((current) => toggleChoice(current, "types", type))}
            />
          ))}
        </ChoiceRow>
      </FilterSection>

      <FilterSection title="Atmosphere">
        <ChoiceRow columns>
          {atmosphereChoices.map((mood) => (
            <ChoicePill
              key={mood}
              kind="checkbox"
              tile
              label={mood}
              icon={atmosphereIcon[mood]}
              selected={draft.atmosphere.includes(mood)}
              onPress={() => setDraft((current) => toggleChoice(current, "atmosphere", mood))}
            />
          ))}
        </ChoiceRow>
      </FilterSection>

      <FilterSection title="Practical preferences">
        <SubLabel title="Location" first />
        {distanceOptions.map((option) => (
          <MarkRow
            key={option.value}
            kind="radio"
            label={option.label}
            selected={draft.distance === option.value}
            onPress={() => setDraft((current) => ({ ...current, distance: option.value }))}
          />
        ))}

        <SubLabel title="Language" />
        <ChoiceRow>
          {languageOptions.map((option) => (
            <ChoicePill
              key={option.value}
              kind="checkbox"
              label={option.label}
              selected={draft.languages.includes(option.value)}
              onPress={() => setDraft((current) => toggleChoice(current, "languages", option.value))}
            />
          ))}
        </ChoiceRow>

        <SubLabel title="Joining" />
        {joiningOptions.map((option) => (
          <MarkRow
            key={option.value}
            kind="checkbox"
            label={option.label}
            selected={draft[option.value]}
            onPress={() => setDraft((current) => ({ ...current, [option.value]: !current[option.value] }))}
          />
        ))}

        <SubLabel title="Commitment level" />
        <ChoiceRow>
          {commitmentOptions.map((option) => (
            <ChoicePill
              key={option.value}
              kind="checkbox"
              label={option.label}
              selected={draft.commitment.includes(option.value)}
              onPress={() => setDraft((current) => toggleChoice(current, "commitment", option.value))}
            />
          ))}
        </ChoiceRow>

        <SubLabel title="Meeting frequency" />
        <ChoiceRow>
          {rhythmOptions.map((option) => (
            <ChoicePill
              key={option.value}
              kind="checkbox"
              label={option.label}
              selected={draft.rhythm.includes(option.value)}
              onPress={() => setDraft((current) => toggleChoice(current, "rhythm", option.value))}
            />
          ))}
        </ChoiceRow>

        <SubLabel title="Accessibility" />
        <ChoiceRow>
          {accessibilityOptions.map((option) => (
            <ChoicePill
              key={option.value}
              kind="checkbox"
              label={option.label}
              selected={draft[option.value]}
              onPress={() => setDraft((current) => ({ ...current, [option.value]: !current[option.value] }))}
            />
          ))}
        </ChoiceRow>
        <Text className="mt-3 font-jakarta text-[12px] leading-[16px]" style={{ color: colors.lowMuted }}>
          Accessibility details are provided by each community’s organiser.
        </Text>
      </FilterSection>
    </FilterPanel>
  );
}
