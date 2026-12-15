/**
 * Search and filter rules for the Communities page. Pure logic: no React or React Native imports, so it can be tested
 * with `bun test`.
 */

export const interestAreas = [
  "Social",
  "Outdoors",
  "Sports",
  "Arts & Culture",
  "Music",
  "Food & Cooking",
  "Gaming",
  "Books",
  "Volunteering",
  "Technology",
  "Wellness",
  "Sustainability",
  "Travel",
] as const;
export type InterestArea = (typeof interestAreas)[number];

/** How a community is organised and who runs it. */
export const communityTypes = [
  "Volunteering",
  "Hobbies",
  "Students",
  "Internationals",
  "Creative",
  "Languages",
  "Sports",
  "Wellbeing",
  "Networking",
  "Start-Up",
] as const;
export type CommunityType = (typeof communityTypes)[number];

/** What a meetup feels like, as the organiser describes it. */
export const atmospheres = [
  "Small groups",
  "Big groups",
  "Relaxed & casual",
  "Lively & outgoing",
  "Quiet spaces",
  "Guided",
  "Beginners",
  "First-timer friendly",
] as const;
export type Atmosphere = (typeof atmospheres)[number];
/** The atmospheres offered as filter choices. "First-timer friendly" stays a card label only, not a filter. */
export const atmosphereChoices = atmospheres.filter((mood) => mood !== "First-timer friendly");

export type MeetingRhythm = "weekly" | "biweekly" | "monthly" | "flexible";
export type CommunityLanguage = "English" | "Danish";
/** How much a community expects of its members. */
export type Commitment = "dropIn" | "regular" | "signUp";

/** What a community must state about itself to be searched and filtered. */
/** What search and filters read. There is no cost: every community is free to join, only plans may cost. */
export interface FilterableCommunity {
  name: string;
  about: string;
  neighbourhood: string;
  tags: string[];
  areas: InterestArea[];
  types: CommunityType[];
  atmosphere: Atmosphere[];
  /** Distance from the current member, in kilometres. */
  distanceKm: number;
  openToJoin: boolean;
  exchangeFriendly: boolean;
  commitment: Commitment;
  rhythm: MeetingRhythm;
  languages: CommunityLanguage[];
  stepFree: boolean;
  lowSensory: boolean;
  accessibleToilets: boolean;
  wheelchairFriendly: boolean;
  seating: boolean;
}

export type DistanceChoice = "anywhere" | "within5" | "walking";

export interface CommunityFilters {
  areas: InterestArea[];
  types: CommunityType[];
  atmosphere: Atmosphere[];
  distance: DistanceChoice;
  languages: CommunityLanguage[];
  openToJoin: boolean;
  exchangeFriendly: boolean;
  commitment: Commitment[];
  rhythm: MeetingRhythm[];
  stepFree: boolean;
  lowSensory: boolean;
  accessibleToilets: boolean;
  wheelchairFriendly: boolean;
  seating: boolean;
}

export const defaultFilters: CommunityFilters = {
  areas: [],
  types: [],
  atmosphere: [],
  distance: "anywhere",
  languages: [],
  openToJoin: false,
  exchangeFriendly: false,
  commitment: [],
  rhythm: [],
  stepFree: false,
  lowSensory: false,
  accessibleToilets: false,
  wheelchairFriendly: false,
  seating: false,
};

/** The furthest a community can be and still count as "Walking distance". */
export const WALKING_KM = 1.5;
const NEARBY_KM = 5;

interface Option<T> {
  value: T;
  label: string;
}

export const distanceOptions: Option<DistanceChoice>[] = [
  { value: "anywhere", label: "Anywhere in the city" },
  { value: "within5", label: "Within 5 km" },
  { value: "walking", label: "Walking distance" },
];

export const languageOptions: Option<CommunityLanguage>[] = [
  { value: "English", label: "English" },
  { value: "Danish", label: "Danish" },
];

export const commitmentOptions: Option<Commitment>[] = [
  { value: "dropIn", label: "Drop in anytime" },
  { value: "regular", label: "Come regularly" },
  { value: "signUp", label: "Sign-up required" },
];

export const rhythmOptions: Option<MeetingRhythm>[] = [
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Every two weeks" },
  { value: "monthly", label: "Monthly" },
  { value: "flexible", label: "Flexible" },
];

export type ToggleKey =
  | "openToJoin"
  | "exchangeFriendly"
  | "stepFree"
  | "lowSensory"
  | "accessibleToilets"
  | "wheelchairFriendly"
  | "seating";

export const joiningOptions: Option<ToggleKey>[] = [
  { value: "openToJoin", label: "Open to join" },
  { value: "exchangeFriendly", label: "Exchange-friendly" },
];

export const accessibilityOptions: Option<ToggleKey>[] = [
  { value: "stepFree", label: "Step-free access" },
  { value: "lowSensory", label: "Low sensory" },
  { value: "accessibleToilets", label: "Accessible toilets" },
  { value: "wheelchairFriendly", label: "Wheelchair-friendly" },
  { value: "seating", label: "Seating available" },
];

/** The filter sections where several choices can be made and any one of them is enough. */
export type ListKey = "areas" | "types" | "atmosphere" | "languages" | "commitment" | "rhythm";

/** The filters with one choice of a multi-choice section switched: added when it was not chosen, removed when it was. */
export function toggleChoice<K extends ListKey>(filters: CommunityFilters, key: K, value: CommunityFilters[K][number]): CommunityFilters {
  const list = filters[key] as readonly string[];
  const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  return { ...filters, [key]: next };
}

/** The filters with one interest switched: added when it was not chosen, removed when it was. Nothing else changes. */
export function toggleArea(filters: CommunityFilters, area: InterestArea): CommunityFilters {
  return toggleChoice(filters, "areas", area);
}

function matchesQuery(community: FilterableCommunity, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = [community.name, community.about, community.neighbourhood, ...community.tags, ...community.areas, ...community.types]
    .join(" ")
    .toLowerCase();
  return words.every((word) => text.includes(word));
}

/** True when nothing is chosen, or the community has at least one of the chosen values. */
function anyOf<T>(chosen: readonly T[], has: readonly T[]): boolean {
  return chosen.length === 0 || chosen.some((value) => has.includes(value));
}

/**
 * True when the community fits the search text and every filter section. Inside a section any one chosen value is
 * enough. The yes/no requirements (open to join, exchange-friendly and every accessibility need) must each hold:
 * someone who needs step-free access and low sensory needs both.
 */
export function matchesCommunity(community: FilterableCommunity, query: string, filters: CommunityFilters): boolean {
  if (!matchesQuery(community, query)) return false;
  if (!anyOf(filters.areas, community.areas)) return false;
  if (!anyOf(filters.types, community.types)) return false;
  if (!anyOf(filters.atmosphere, community.atmosphere)) return false;
  if (filters.distance === "within5" && community.distanceKm > NEARBY_KM) return false;
  if (filters.distance === "walking" && community.distanceKm > WALKING_KM) return false;
  if (!anyOf(filters.languages, community.languages)) return false;
  if (filters.openToJoin && !community.openToJoin) return false;
  if (filters.exchangeFriendly && !community.exchangeFriendly) return false;
  if (!anyOf(filters.commitment, [community.commitment])) return false;
  if (!anyOf(filters.rhythm, [community.rhythm])) return false;
  for (const { value } of accessibilityOptions) {
    if (filters[value] && !community[value]) return false;
  }
  return true;
}

export function filterCommunities<T extends FilterableCommunity>(all: readonly T[], query: string, filters: CommunityFilters): T[] {
  return all.filter((community) => matchesCommunity(community, query, filters));
}

export interface ActiveFilter {
  id: string;
  label: string;
  /** The filters as they are once this one is removed. */
  without: CommunityFilters;
}

function labelOf<T>(options: Option<T>[], value: T): string {
  return options.find((option) => option.value === value)?.label ?? "";
}

/** Every choice that narrows the list, in the order the filter panel shows them. */
export function activeFilters(filters: CommunityFilters): ActiveFilter[] {
  const active: ActiveFilter[] = [];
  const list = <K extends ListKey>(key: K, prefix: string, label: (value: CommunityFilters[K][number]) => string) => {
    for (const value of filters[key] as CommunityFilters[K][number][]) {
      active.push({ id: `${prefix}:${value}`, label: label(value), without: toggleChoice(filters, key, value) });
    }
  };
  const toggles = (options: Option<ToggleKey>[]) => {
    for (const { value, label } of options) {
      if (filters[value]) active.push({ id: value, label, without: { ...filters, [value]: false } });
    }
  };
  list("areas", "area", (value) => value);
  list("types", "type", (value) => value);
  list("atmosphere", "atmosphere", (value) => value);
  if (filters.distance !== "anywhere") {
    active.push({ id: "distance", label: labelOf(distanceOptions, filters.distance), without: { ...filters, distance: "anywhere" } });
  }
  list("languages", "language", (value) => value);
  toggles(joiningOptions);
  list("commitment", "commitment", (value) => labelOf(commitmentOptions, value));
  list("rhythm", "rhythm", (value) => labelOf(rhythmOptions, value));
  toggles(accessibilityOptions);
  return active;
}

/**
 * The active choices to list as small removable buttons: every one except the topics, which show in the
 * quick row under the search bar with their own selected state and remove cross.
 */
export function removableFilters(filters: CommunityFilters, quickAreas: readonly InterestArea[]): ActiveFilter[] {
  const hidden = new Set(quickAreas.map((area) => `area:${area}`));
  return activeFilters(filters).filter((filter) => !hidden.has(filter.id));
}

export function countActiveFilters(filters: CommunityFilters): number {
  return activeFilters(filters).length;
}

/** One change that would bring results back when nothing matches. */
export interface Relaxation {
  id: string;
  label: string;
  /** How many communities match once the change is made. */
  count: number;
  query: string;
  filters: CommunityFilters;
}

/** The most ways out offered on the "no results" card. */
export const MAX_RELAXATIONS = 3;

/**
 * Single changes that give at least one result: clearing the search text, or removing one filter. The change that
 * brings back the most communities comes first.
 */
export function relaxations<T extends FilterableCommunity>(
  all: readonly T[],
  query: string,
  filters: CommunityFilters,
  limit = MAX_RELAXATIONS,
): Relaxation[] {
  const options: Relaxation[] = [];
  if (query.trim() !== "") {
    options.push({ id: "query", label: "Clear the search text", count: filterCommunities(all, "", filters).length, query: "", filters });
  }
  for (const filter of activeFilters(filters)) {
    options.push({
      id: filter.id,
      label: `Remove “${filter.label}”`,
      count: filterCommunities(all, query, filter.without).length,
      query,
      filters: filter.without,
    });
  }
  return options
    .filter((option) => option.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
