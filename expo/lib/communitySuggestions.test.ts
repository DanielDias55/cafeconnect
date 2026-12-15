import { describe, expect, test } from "bun:test";

import { findWordPrefix, suggestCommunities, type SuggestableCommunity } from "./communitySuggestions";

const all: SuggestableCommunity[] = [
  { id: "c3", name: "Student Hiking club", tags: ["Outdoor", "Social", "#introverts"], areas: ["Outdoors", "Social", "Sports"] },
  { id: "c6", name: "Indie Movie Club", tags: ["Social", "Creative", "#Indiemovierevolution"], areas: ["Arts & culture", "Social"] },
  { id: "c7", name: "Videogames Night", tags: ["Videogames", "Social"], areas: ["Games", "Social"] },
];
const labels = (typed: string) => suggestCommunities(all, typed).map((s) => `${s.kind}:${s.label}`);

describe("community search suggestions", () => {
  test("typing 'vi' suggests the Videogames community and topic, not words that only contain it", () => {
    expect(labels("vi")).toEqual(["community:Videogames Night", "topic:Videogames"]);
  });

  test("typing 'S' suggests communities and topics that start with S, communities first", () => {
    expect(labels("S")).toEqual(["community:Student Hiking club", "topic:Social", "topic:Sports"]);
  });

  test("a later word in the name counts, after names that begin with the text", () => {
    expect(labels("c")).toEqual(["topic:Creative", "community:Indie Movie Club", "community:Student Hiking club", "topic:Arts & culture"]);
    expect(labels("hik")).toEqual(["community:Student Hiking club"]);
  });

  test("the highlighted part is the typed text, whatever its case", () => {
    expect(suggestCommunities(all, "HIK")[0].match).toEqual([8, 11]);
    expect(findWordPrefix("Arts & culture", "cu")).toEqual([7, 9]);
    expect(findWordPrefix("Indie Movie Club", "vi")).toBeNull();
  });

  test("nothing is suggested for empty text, hashtags or text no word starts with", () => {
    expect(labels("")).toEqual([]);
    expect(labels("   ")).toEqual([]);
    expect(labels("intro")).toEqual([]);
    expect(labels("chess")).toEqual([]);
  });

  test("at most six suggestions are shown", () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ id: `x${i}`, name: `Sea club ${i}`, tags: [], areas: [] }));
    expect(suggestCommunities(many, "s")).toHaveLength(6);
  });
});
