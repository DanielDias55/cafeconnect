import { expect, test } from "bun:test";
import {
  countMemberFilters, defaultMemberFilters, filterMembers, interestLine, memberEntries, memberLabels, memberResultsLabel,
  memberSections, membersSummary, NEW_MEMBER_DAYS, rowDensity, SMALL_COMMUNITY, sortMembers,
} from "./communityMembers";

const DAY = 86_400_000;
const now = Date.parse("2026-12-12T12:00:00Z");
const ago = (days: number) => new Date(now - days * DAY).toISOString();
const people = [
  { id: "me", name: "Lena Hoffmann", kind: "newcomer" as const, interests: ["Coffee", "Hiking"] },
  { id: "host", name: "Sofia Lindqvist", kind: "newcomer" as const, interests: ["Photography", "Coffee"], tagline: "Hi" },
  { id: "w", name: "Aiko Tanaka", kind: "newcomer" as const, interests: ["Cooking"] },
  { id: "o", name: "Mads Kjær", kind: "local" as const, interests: ["Hiking", "Coffee"] },
  { id: "n", name: "Østen Berg", kind: "local" as const, interests: ["Movies"] },
];
const roster = {
  organiserId: "host",
  memberIds: ["host", "w", "o", "n", "me", "ghost"],
  memberRoles: { w: "Welcomer" as const, o: "Organiser" as const },
  joinedAt: { host: ago(300), w: ago(100), o: ago(50), n: ago(NEW_MEMBER_DAYS), me: ago(NEW_MEMBER_DAYS + 1) },
};
const entries = memberEntries(roster, people, "me", now);
const by = (id: string) => entries.find((e) => e.person.id === id)!;
const ids = (list: { person: { id: string } }[]) => list.map((e) => e.person.id);

test("lists known people in the community's order and skips unknown ids", () => {
  expect(ids(entries)).toEqual(["host", "w", "o", "n", "me"]);
});

test("the organiser is the Host; other roles come from the community; most people have none", () => {
  expect(by("host").role).toBe("Host");
  expect(by("w").role).toBe("Welcomer");
  expect(by("n").role).toBeUndefined();
});

test("a role shows before a state, and someone with neither gets no label", () => {
  expect(memberLabels(by("host"))).toEqual(["Host"]);
  expect(memberLabels(by("n"))).toEqual(["New member"]);
  expect(memberLabels(by("me"))).toEqual(["You"]);
  expect(memberLabels({ role: "Welcomer", isNew: true, isYou: false })).toEqual(["Welcomer", "New member"]);
  expect(memberLabels({ isNew: false, isYou: false })).toEqual([]);
});

test("new member lasts through day 14 and not beyond", () => {
  expect(by("n").isNew).toBe(true);
  expect(by("me").isNew).toBe(false);
});

test("the interest line prefers a shared interest", () => {
  expect(interestLine(by("host"))).toEqual({ text: "Also into coffee", shared: true });
  expect(interestLine(by("w"))).toEqual({ text: "Into cooking", shared: false });
  expect(by("me").shared).toEqual([]);
});

test("search matches name or interest, ignoring case and accents", () => {
  expect(ids(filterMembers(entries, "kjaer", defaultMemberFilters))).toEqual(["o"]);
  expect(ids(filterMembers(entries, "osten", defaultMemberFilters))).toEqual(["n"]);
  expect(ids(filterMembers(entries, "HIKING", defaultMemberFilters))).toEqual(["o", "me"]);
});

test("filters: any-of inside a section, every section must hold", () => {
  expect(ids(filterMembers(entries, "", { ...defaultMemberFilters, roles: ["Host", "Welcomer"] }))).toEqual(["host", "w"]);
  expect(ids(filterMembers(entries, "", { ...defaultMemberFilters, roles: ["Host", "Organiser"], kinds: ["local"] }))).toEqual(["o"]);
  expect(ids(filterMembers(entries, "", { ...defaultMemberFilters, newOnly: true }))).toEqual(["n"]);
  expect(ids(filterMembers(entries, "", { ...defaultMemberFilters, sharedOnly: true }))).toEqual(["host", "o"]);
  expect(countMemberFilters({ roles: ["Host"], kinds: ["local"], newOnly: true, sharedOnly: false })).toBe(3);
});

test("orders: best match by shared interests, newest by joining, A to Z by name; input untouched", () => {
  const before = ids(entries);
  expect(ids(sortMembers(entries, "match"))).toEqual(["o", "host", "w", "n", "me"]);
  expect(ids(sortMembers(entries, "newest"))).toEqual(["n", "me", "o", "w", "host"]);
  expect(ids(sortMembers(entries, "name"))).toEqual(["w", "me", "o", "host", "n"]);
  expect(ids(entries)).toEqual(before);
});

test("sections: host, organisers, welcomers lead; the rest follow", () => {
  const { team, members } = memberSections(entries);
  expect(ids(team)).toEqual(["host", "o", "w"]);
  expect(ids(members)).toEqual(["n", "me"]);
});

test("the page adapts at the size threshold and never claims more than it lists", () => {
  expect(rowDensity(SMALL_COMMUNITY)).toBe("personal");
  expect(rowDensity(SMALL_COMMUNITY + 1)).toBe("compact");
  expect(membersSummary(12)).toBe("12 members");
  expect(membersSummary(412)).toBe("412 members");
  expect(membersSummary(1)).toBe("1 member");
  expect(memberResultsLabel(1)).toBe("Show 1 member");
});
