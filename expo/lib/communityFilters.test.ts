import { describe, expect, test } from "bun:test";

import {
  accessibilityOptions,
  activeFilters,
  atmosphereChoices,
  communityTypes,
  countActiveFilters,
  defaultFilters,
  filterCommunities,
  relaxations,
  removableFilters,
  type FilterableCommunity,
  toggleArea,
  joiningOptions,
  toggleChoice,
} from "./communityFilters";

const base: FilterableCommunity = {
  name: "Base",
  about: "",
  neighbourhood: "Midtbyen",
  tags: [],
  areas: ["Social"],
  types: ["Hobbies"],
  atmosphere: ["Relaxed & casual"],
  distanceKm: 1,
  openToJoin: true,
  exchangeFriendly: true,
  commitment: "dropIn",
  rhythm: "weekly",
  languages: ["English"],
  stepFree: true,
  lowSensory: true,
  accessibleToilets: true,
  wheelchairFriendly: true,
  seating: true,
};

const hiking: FilterableCommunity = {
  ...base,
  name: "Student Hiking club",
  about: "Weekend hikes",
  tags: ["Outdoor", "#introverts"],
  areas: ["Outdoors", "Sports"],
  types: ["Students", "Hobbies"],
  atmosphere: ["Small groups", "Beginners"],
  distanceKm: 4.6,
  commitment: "signUp",
  rhythm: "biweekly",
  stepFree: false,
};
const movies: FilterableCommunity = {
  ...base,
  name: "Indie Movie Club",
  about: "Indie scene downtown",
  areas: ["Arts & Culture"],
  types: ["Creative"],
  atmosphere: ["Small groups", "Relaxed & casual"],
  distanceKm: 0.7,
  openToJoin: false,
  exchangeFriendly: false,
  commitment: "signUp",
  rhythm: "monthly",
  lowSensory: false,
};
const dip: FilterableCommunity = {
  ...base,
  name: "Risskov Morning Dip",
  neighbourhood: "Risskov",
  areas: ["Outdoors", "Wellness"],
  types: ["Sports", "Wellbeing"],
  atmosphere: ["Guided"],
  distanceKm: 5.8,
  commitment: "regular",
  languages: ["Danish", "English"],
};
const all = [hiking, movies, dip];
const names = (query: string, filters = defaultFilters) => filterCommunities(all, query, filters).map((c) => c.name);

describe("community search and filters", () => {
  test("no search and no filters keeps every community", () => {
    expect(names("")).toEqual(["Student Hiking club", "Indie Movie Club", "Risskov Morning Dip"]);
  });

  test("search looks in names, descriptions, tags and places, ignoring case", () => {
    expect(names("HIKING")).toEqual(["Student Hiking club"]);
    expect(names("downtown")).toEqual(["Indie Movie Club"]);
    expect(names("#introverts")).toEqual(["Student Hiking club"]);
    expect(names("risskov")).toEqual(["Risskov Morning Dip"]);
    expect(names("chess")).toEqual([]);
  });

  test("selections inside one category are OR: any one of them is enough", () => {
    expect(names("", { ...defaultFilters, areas: ["Arts & Culture", "Wellness"] })).toEqual(["Indie Movie Club", "Risskov Morning Dip"]);
    expect(names("", { ...defaultFilters, types: ["Students", "Sports"] })).toEqual(["Student Hiking club", "Risskov Morning Dip"]);
    expect(names("", { ...defaultFilters, atmosphere: ["Beginners", "Guided"] })).toEqual(["Student Hiking club", "Risskov Morning Dip"]);
    expect(names("", { ...defaultFilters, commitment: ["regular", "dropIn"] })).toEqual(["Risskov Morning Dip"]);
    expect(names("", { ...defaultFilters, rhythm: ["biweekly", "monthly"] })).toEqual(["Student Hiking club", "Indie Movie Club"]);
    expect(names("", { ...defaultFilters, languages: ["Danish"] })).toEqual(["Risskov Morning Dip"]);
    expect(names("", { ...defaultFilters, languages: ["Danish", "English"] })).toHaveLength(3);
  });

  test("categories are AND: a community must fit every category that has a selection", () => {
    expect(names("", { ...defaultFilters, areas: ["Outdoors"], types: ["Students"] })).toEqual(["Student Hiking club"]);
    expect(names("", { ...defaultFilters, areas: ["Outdoors"], atmosphere: ["Small groups"] })).toEqual(["Student Hiking club"]);
    expect(names("", { ...defaultFilters, areas: ["Outdoors"], types: ["Creative"] })).toEqual([]);
    expect(names("", { ...defaultFilters, atmosphere: ["Small groups"], rhythm: ["monthly"] })).toEqual(["Indie Movie Club"]);
  });

  test("filters work together with the search text", () => {
    expect(names("club", { ...defaultFilters, atmosphere: ["Small groups"] })).toEqual(["Student Hiking club", "Indie Movie Club"]);
    expect(names("club", { ...defaultFilters, atmosphere: ["Small groups"], areas: ["Outdoors"] })).toEqual(["Student Hiking club"]);
    expect(names("morning", { ...defaultFilters, distance: "walking" })).toEqual([]);
  });

  test("distance: within 5 km and walking distance (1.5 km)", () => {
    expect(names("", { ...defaultFilters, distance: "within5" })).toEqual(["Student Hiking club", "Indie Movie Club"]);
    expect(names("", { ...defaultFilters, distance: "walking" })).toEqual(["Indie Movie Club"]);
  });

  test("open to join and exchange-friendly each have to hold", () => {
    expect(names("", { ...defaultFilters, openToJoin: true })).toEqual(["Student Hiking club", "Risskov Morning Dip"]);
    expect(names("", { ...defaultFilters, exchangeFriendly: true })).toEqual(["Student Hiking club", "Risskov Morning Dip"]);
    expect(names("", { ...defaultFilters, exchangeFriendly: true, openToJoin: true, distance: "within5" })).toEqual(["Student Hiking club"]);
  });

  test("accessibility needs must all be met, not just one", () => {
    expect(names("", { ...defaultFilters, stepFree: true })).toEqual(["Indie Movie Club", "Risskov Morning Dip"]);
    expect(names("", { ...defaultFilters, lowSensory: true })).toEqual(["Student Hiking club", "Risskov Morning Dip"]);
    expect(names("", { ...defaultFilters, stepFree: true, lowSensory: true })).toEqual(["Risskov Morning Dip"]);
  });

  test("accessible toilets, wheelchair-friendly and seating are each a need that must be met", () => {
    const venues = [
      { ...base, name: "All three" },
      { ...base, name: "No toilets", accessibleToilets: false },
      { ...base, name: "No wheelchair", wheelchairFriendly: false },
      { ...base, name: "No seating", seating: false },
    ];
    const found = (filters: typeof defaultFilters) => filterCommunities(venues, "", filters).map((c) => c.name);
    expect(found({ ...defaultFilters, accessibleToilets: true })).toEqual(["All three", "No wheelchair", "No seating"]);
    expect(found({ ...defaultFilters, wheelchairFriendly: true })).toEqual(["All three", "No toilets", "No seating"]);
    expect(found({ ...defaultFilters, seating: true })).toEqual(["All three", "No toilets", "No wheelchair"]);
    expect(found({ ...defaultFilters, accessibleToilets: true, wheelchairFriendly: true, seating: true })).toEqual(["All three"]);
    expect(accessibilityOptions.map((option) => option.label)).toEqual([
      "Step-free access",
      "Low sensory",
      "Accessible toilets",
      "Wheelchair-friendly",
      "Seating available",
    ]);
    expect(activeFilters({ ...defaultFilters, seating: true }).map((f) => f.label)).toEqual(["Seating available"]);
  });

  test("the filter panel offers the approved community types and atmospheres", () => {
    expect([...communityTypes]).toEqual(["Volunteering", "Hobbies", "Students", "Internationals", "Creative", "Languages", "Sports", "Wellbeing", "Networking", "Start-Up"]);
    expect(atmosphereChoices).toEqual(["Small groups", "Big groups", "Relaxed & casual", "Lively & outgoing", "Quiet spaces", "Guided", "Beginners"]);
  });

  test("there is no cost filter: every community is free to join", () => {
    expect("free" in defaultFilters).toBe(false);
    expect(joiningOptions.map((option) => option.label)).toEqual(["Open to join", "Exchange-friendly"]);
  });

  test("each active choice is counted once and can be removed on its own", () => {
    const chosen = {
      ...defaultFilters,
      areas: ["Outdoors" as const, "Music" as const],
      types: ["Hobbies" as const],
      atmosphere: ["Quiet spaces" as const],
      languages: ["English" as const],
      commitment: ["dropIn" as const],
      rhythm: ["weekly" as const],
      openToJoin: true,
    };
    expect(countActiveFilters(defaultFilters)).toBe(0);
    expect(activeFilters(chosen).map((f) => f.label)).toEqual([
      "Outdoors",
      "Music",
      "Hobbies",
      "Quiet spaces",
      "English",
      "Open to join",
      "Drop in anytime",
      "Weekly",
    ]);
    expect(activeFilters(chosen)[0].without).toEqual({ ...chosen, areas: ["Music"] });
    expect(activeFilters(chosen)[2].without).toEqual({ ...chosen, types: [] });
    expect(activeFilters(chosen)[5].without).toEqual({ ...chosen, openToJoin: false });
  });

  test("switching one choice leaves every other choice as it was", () => {
    const chosen = { ...defaultFilters, areas: ["Music" as const], types: ["Hobbies" as const] };
    expect(toggleChoice(chosen, "types", "Sports")).toEqual({ ...chosen, types: ["Hobbies", "Sports"] });
    expect(toggleChoice(chosen, "types", "Hobbies")).toEqual({ ...chosen, types: [] });
  });
});

describe("ways out when nothing matches", () => {
  test("offers the single removals that bring results back, the most results first", () => {
    const filters = { ...defaultFilters, areas: ["Outdoors" as const], types: ["Creative" as const], distance: "within5" as const };
    expect(names("", filters)).toEqual([]);
    expect(relaxations(all, "", filters).map((r) => [r.label, r.count])).toEqual([
      ["Remove “Outdoors”", 1],
      ["Remove “Creative”", 1],
    ]);
    expect(names("", relaxations(all, "", filters)[0].filters)).toEqual(["Indie Movie Club"]);
  });

  test("offers clearing the search text when the text is what blocks the results", () => {
    const filters = { ...defaultFilters, areas: ["Outdoors" as const] };
    const options = relaxations(all, "chess", filters);
    expect(options.map((r) => [r.label, r.count])).toEqual([["Clear the search text", 2]]);
    expect(options[0].query).toBe("");
    expect(options[0].filters).toEqual(filters);
  });

  test("offers nothing when no single change helps", () => {
    expect(relaxations(all, "chess", { ...defaultFilters, areas: ["Music" as const], openToJoin: true })).toEqual([]);
  });
});

describe("quick category filters", () => {
  test("tapping a category switches its interest on, tapping it again switches it off", () => {
    const on = toggleArea(defaultFilters, "Music");
    expect(on.areas).toEqual(["Music"]);
    expect(toggleArea(on, "Music")).toEqual(defaultFilters);
  });

  test("switching a category leaves the other filters and interests as they were", () => {
    const chosen = { ...defaultFilters, openToJoin: true, areas: ["Social" as const] };
    expect(toggleArea(chosen, "Arts & Culture")).toEqual({ ...chosen, areas: ["Social", "Arts & Culture"] });
    expect(toggleArea(toggleArea(chosen, "Arts & Culture"), "Social")).toEqual({ ...chosen, areas: ["Arts & Culture"] });
  });

  test("an interest with its own category button is not repeated as a small removable button, but still counts", () => {
    const chosen = { ...defaultFilters, openToJoin: true, areas: ["Social" as const, "Outdoors" as const] };
    expect(removableFilters(chosen, ["Social", "Music"]).map((f) => f.label)).toEqual(["Outdoors", "Open to join"]);
    expect(removableFilters({ ...defaultFilters, areas: ["Social" as const] }, ["Social", "Music"])).toEqual([]);
    expect(countActiveFilters(chosen)).toBe(3);
  });
});

test("the filter button counts topics with every other filter, since one panel holds them all", () => {
  const filters = { ...defaultFilters, areas: ["Music" as const, "Books" as const], types: ["Hobbies" as const], openToJoin: true, distance: "walking" as const };
  expect(countActiveFilters(filters)).toBe(5);
  expect(countActiveFilters({ ...defaultFilters, areas: ["Music" as const] })).toBe(1);
});
