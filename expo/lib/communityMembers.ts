/**
 * The rules of a community's Members page: who is listed, the labels beside a name, search, filters, order
 * and how the page adapts to the community's size. Pure, so they can be tested without React Native.
 */

/** A part someone plays in a community. The host is the community's organiser; the others are given by the host. */
export type CommunityRole = "Host" | "Organiser" | "Welcomer";
export const communityRoles: readonly CommunityRole[] = ["Host", "Organiser", "Welcomer"];

/** Someone counts as a new member for this many days after joining. */
export const NEW_MEMBER_DAYS = 14;
/** Up to this many members a community gets the roomier, more personal rows; above it the rows are compact. */
export const SMALL_COMMUNITY = 25;

const DAY = 86_400_000;

export interface Person {
  id: string;
  name: string;
  kind: "newcomer" | "local";
  interests: readonly string[];
  /** A line of the person's own choosing; many have none. */
  tagline?: string;
}

export interface Roster {
  organiserId: string;
  memberIds?: readonly string[];
  memberRoles?: Readonly<Record<string, Exclude<CommunityRole, "Host">>>;
  /** ISO date-time each member joined. */
  joinedAt?: Readonly<Record<string, string>>;
}

export interface MemberEntry<P extends Person = Person> {
  person: P;
  role?: CommunityRole;
  isNew: boolean;
  isYou: boolean;
  /** When they joined, in milliseconds; 0 when unknown, which sorts as the longest-standing. */
  joined: number;
  /** The interests they share with the person looking, in their own order. */
  shared: string[];
}

/** Everyone listed in a community, in the community's own order, with what the page shows about each. */
export function memberEntries<P extends Person>(roster: Roster, people: readonly P[], viewerId: string, now: number): MemberEntry<P>[] {
  const viewer = people.find((p) => p.id === viewerId);
  return (roster.memberIds ?? []).flatMap((id) => {
    const person = people.find((p) => p.id === id);
    if (!person) return [];
    const isYou = id === viewerId;
    const stamp = Date.parse(roster.joinedAt?.[id] ?? "");
    const joined = Number.isNaN(stamp) ? 0 : stamp;
    return [{
      person,
      role: id === roster.organiserId ? "Host" : roster.memberRoles?.[id],
      isNew: joined > 0 && now - joined <= NEW_MEMBER_DAYS * DAY,
      isYou,
      joined,
      shared: isYou || !viewer ? [] : person.interests.filter((interest) => viewer.interests.includes(interest)),
    }];
  });
}

/** The labels beside a name: the role first, then a state. Someone with neither gets none. */
export function memberLabels(entry: Pick<MemberEntry, "role" | "isNew" | "isYou">): string[] {
  return [...(entry.role ? [entry.role] : []), ...(entry.isYou ? ["You"] : entry.isNew ? ["New member"] : [])];
}

/** The one interest shown under a name: one they share with the person looking when there is one, otherwise their first. */
export function interestLine(entry: Pick<MemberEntry, "person" | "shared">): { text: string; shared: boolean } | undefined {
  if (entry.shared.length > 0) return { text: `Also into ${entry.shared[0].toLowerCase()}`, shared: true };
  const main = entry.person.interests[0];
  return main ? { text: `Into ${main.toLowerCase()}`, shared: false } : undefined;
}

export interface MemberFilters {
  roles: CommunityRole[];
  kinds: Person["kind"][];
  newOnly: boolean;
  sharedOnly: boolean;
}
export const defaultMemberFilters: MemberFilters = { roles: [], kinds: [], newOnly: false, sharedOnly: false };

export const kindChoices: readonly { value: Person["kind"]; label: string }[] = [
  { value: "newcomer", label: "New to Aarhus" },
  { value: "local", label: "Locals" },
];

export const countMemberFilters = (filters: MemberFilters): number =>
  filters.roles.length + filters.kinds.length + (filters.newOnly ? 1 : 0) + (filters.sharedOnly ? 1 : 0);

export function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

/** Lower-cased, without accents, with Danish letters as people type them on other keyboards. */
export const fold = (text: string): string => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ø/g, "o").replace(/æ/g, "ae").trim();

/** Search looks at the name and interests. Choices inside one filter section are any-of; every section must hold. */
export function matchesMember(entry: MemberEntry, query: string, filters: MemberFilters): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const text = fold([entry.person.name, ...entry.person.interests].join(" "));
  if (!words.every((word) => text.includes(word))) return false;
  if (filters.roles.length > 0 && !(entry.role && filters.roles.includes(entry.role))) return false;
  if (filters.kinds.length > 0 && !filters.kinds.includes(entry.person.kind)) return false;
  if (filters.newOnly && !entry.isNew) return false;
  if (filters.sharedOnly && entry.shared.length === 0) return false;
  return true;
}

export const filterMembers = <E extends MemberEntry>(entries: readonly E[], query: string, filters: MemberFilters): E[] =>
  entries.filter((entry) => matchesMember(entry, query, filters));

/** The orders the list can be put in. The first is the default. */
export const memberSorts = [
  { value: "match", label: "Best match", hint: "People who share the most interests with you." },
  { value: "newest", label: "Newest first", hint: "People who joined most recently." },
  { value: "name", label: "A to Z", hint: "By first name, alphabetically." },
] as const;
export type MemberSort = (typeof memberSorts)[number]["value"];
export const defaultMemberSort: MemberSort = "match";
export const memberSortLabel = (sort: MemberSort): string => memberSorts.find((choice) => choice.value === sort)?.label ?? memberSorts[0].label;

/** Puts people in the chosen order without changing the list it was given; people who tie keep the order they came in. */
export function sortMembers<E extends MemberEntry>(entries: readonly E[], sort: MemberSort): E[] {
  if (sort === "name") return [...entries].sort((a, b) => a.person.name.localeCompare(b.person.name, "da"));
  if (sort === "newest") return [...entries].sort((a, b) => b.joined - a.joined);
  return [...entries].sort((a, b) => b.shared.length - a.shared.length);
}

/** The page's two groups: the people who run and welcome (host first, then organisers, then welcomers), and everyone else. */
export function memberSections<E extends MemberEntry>(entries: readonly E[]): { team: E[]; members: E[] } {
  const rank = (entry: E): number => communityRoles.indexOf(entry.role as CommunityRole);
  return {
    team: entries.filter((entry) => entry.role).sort((a, b) => rank(a) - rank(b)),
    members: entries.filter((entry) => !entry.role),
  };
}

/** Small communities get roomier rows with the whole personal line; large ones get compact rows. */
export const rowDensity = (memberCount: number): "personal" | "compact" => (memberCount <= SMALL_COMMUNITY ? "personal" : "compact");

/** The line under the page title: the community's member count and nothing else. */
export function membersSummary(total: number): string {
  return total === 1 ? "1 member" : `${total} members`;
}

/** The heading over the list while a search or filter is active. */
export function memberResultsTitle(count: number): string {
  if (count === 0) return "No members found";
  return count === 1 ? "1 member found" : `${count} members found`;
}

/** The confirm button of the filter panel, for the number of people its draft would show. */
export function memberResultsLabel(count: number): string {
  if (count === 0) return "No matching members";
  return count === 1 ? "Show 1 member" : `Show ${count} members`;
}
