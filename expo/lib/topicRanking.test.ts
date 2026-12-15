import { describe, expect, test } from "bun:test";

import { addCounts, countPicks, newlyChosen, parseCounts, quickTopics, rankTopics, starterTopics, withChosen } from "./topicRanking";

describe("quick topics", () => {
  const starters = ["Social", "Music", "Volunteering", "Arts & Culture", "Outdoors", "Sports", "Food & Cooking", "Gaming", "Books"];

  test("before anything is chosen the row shows the nine starter topics", () => {
    expect(quickTopics({}, [])).toEqual(starters);
    expect(quickTopics({}, [])).toEqual([...starterTopics]);
  });

  test("the topics chosen most often lead the row, the most chosen first", () => {
    const counts = { Gaming: 5, Books: 3, Music: 2, Travel: 1 };
    expect(quickTopics(counts, []).slice(0, 4)).toEqual(["Gaming", "Books", "Music", "Travel"]);
    expect(quickTopics(counts, [])).toHaveLength(9);
  });

  test("a topic chosen more often than a starter topic replaces the last starter topic", () => {
    const row = quickTopics({ Travel: 1 }, []);
    expect(row).toEqual(["Travel", ...starters.slice(0, 8)]);
  });

  test("a chosen topic is always in the row, even when others were chosen more often", () => {
    const counts = { Social: 9, Music: 8, Volunteering: 7, Sports: 6, Travel: 1 };
    const row = quickTopics(counts, ["Wellness"]);
    expect(row[0]).toBe("Wellness");
    expect(row).toHaveLength(9);
  });

  test("the row grows rather than dropping a chosen topic", () => {
    const selected = ["Social", "Outdoors", "Sports", "Arts & Culture", "Music", "Food & Cooking", "Gaming", "Books", "Volunteering", "Technology"] as const;
    const row = quickTopics({}, selected);
    expect(row).toHaveLength(10);
    for (const area of selected) expect(row).toContain(area);
  });

  test("a row on screen keeps its order and gains a chosen topic it lacked", () => {
    expect(withChosen(["Social", "Music"], ["Music", "Gaming"])).toEqual(["Social", "Music", "Gaming"]);
  });
});

describe("counting choices", () => {
  test("choosing counts once per topic, and removing a topic counts nothing", () => {
    expect(newlyChosen(["Music", "Gaming"], ["Gaming", "Books"])).toEqual(["Books"]);
    expect(newlyChosen(["Music"], [])).toEqual([]);
    expect(countPicks({ Books: 2 }, ["Books", "Travel"])).toEqual({ Books: 3, Travel: 1 });
  });

  test("ranking lists every topic once", () => {
    expect(new Set(rankTopics({ Travel: 2 })).size).toBe(13);
    expect(rankTopics({ Travel: 2 })[0]).toBe("Travel");
  });

  test("stored counts are read back, and unreadable ones count as nothing", () => {
    expect(parseCounts(JSON.stringify({ Gaming: 3, Nonsense: 4, Music: "x" }))).toEqual({ Gaming: 3 });
    expect(parseCounts("not json")).toEqual({});
    expect(parseCounts(null)).toEqual({});
    expect(addCounts({ Gaming: 3 }, { Gaming: 1, Books: 2 })).toEqual({ Gaming: 4, Books: 2 });
  });
});
