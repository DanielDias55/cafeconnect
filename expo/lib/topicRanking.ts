/**
 * Which topics the quick row under the search bar offers on the Communities page. Pure logic: no React or React
 * Native imports, so it can be tested with `bun test`.
 */
import { type InterestArea, interestAreas } from "./communityFilters";

/** How many times the member has chosen each topic. */
export type TopicCounts = Partial<Record<InterestArea, number>>;

/** How many topics the row offers when no more than that are chosen. */
export const QUICK_TOPIC_COUNT = 9;

/** The topics offered before the member has chosen anything, in the order shown. */
export const starterTopics: readonly InterestArea[] = [
  "Social", "Music", "Volunteering", "Arts & Culture", "Outdoors", "Sports", "Food & Cooking", "Gaming", "Books",
];

// Topics that were chosen equally often keep this order: the starter topics, then the rest as the filter panel lists them.
const baseOrder: readonly InterestArea[] = [...starterTopics, ...interestAreas.filter((area) => !starterTopics.includes(area))];

/** The topics in `after` that were not in `before`: the ones the member just chose. */
export function newlyChosen(before: readonly InterestArea[], after: readonly InterestArea[]): InterestArea[] {
  return after.filter((area) => !before.includes(area));
}

/** The counts with one more choice of each given topic. */
export function countPicks(counts: TopicCounts, areas: readonly InterestArea[]): TopicCounts {
  const next = { ...counts };
  for (const area of areas) next[area] = (next[area] ?? 0) + 1;
  return next;
}

/** Every topic, the most chosen first. */
export function rankTopics(counts: TopicCounts): InterestArea[] {
  return baseOrder
    .map((area, index) => ({ area, index, count: counts[area] ?? 0 }))
    .sort((a, b) => b.count - a.count || a.index - b.index)
    .map((entry) => entry.area);
}

/**
 * The row of quick topics: every chosen topic first, then the most chosen of the others until the row holds `size`.
 * A chosen topic is never left out, so the row grows when more than `size` are chosen.
 */
export function quickTopics(counts: TopicCounts, selected: readonly InterestArea[], size = QUICK_TOPIC_COUNT): InterestArea[] {
  const ranked = rankTopics(counts);
  const chosen = ranked.filter((area) => selected.includes(area));
  const others = ranked.filter((area) => !selected.includes(area)).slice(0, Math.max(0, size - chosen.length));
  return [...chosen, ...others];
}

/** A row that is already on screen, with any chosen topic it lacks added at the end; the buttons shown do not move. */
export function withChosen(row: readonly InterestArea[], selected: readonly InterestArea[]): InterestArea[] {
  return [...row, ...selected.filter((area) => !row.includes(area))];
}

/** The counts read back from the device; anything unreadable counts as nothing chosen yet. */
export function parseCounts(raw: string | null): TopicCounts {
  if (raw === null) return {};
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return {};
    const stored = value as Record<string, unknown>;
    const counts: TopicCounts = {};
    for (const area of interestAreas) {
      const count = stored[area];
      if (typeof count === "number" && Number.isFinite(count) && count > 0) counts[area] = Math.floor(count);
    }
    return counts;
  } catch {
    return {};
  }
}

/** Two sets of counts added together. */
export function addCounts(a: TopicCounts, b: TopicCounts): TopicCounts {
  const sum: TopicCounts = {};
  for (const area of interestAreas) {
    const count = (a[area] ?? 0) + (b[area] ?? 0);
    if (count > 0) sum[area] = count;
  }
  return sum;
}
