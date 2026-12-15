/**
 * What the Communities search box offers while the member types: communities and topics with a word that starts with
 * the typed text. Pure logic: no React or React Native imports, so it can be tested with `bun test`.
 */

/** What a community must state about itself to be suggested. */
export interface SuggestableCommunity {
  id: string;
  name: string;
  tags: string[];
  areas: readonly string[];
}

interface SuggestionBase {
  id: string;
  /** The text shown, and the search text once the suggestion is picked. */
  label: string;
  /** Start and end of the typed text inside `label`, for highlighting. */
  match: [number, number];
}

export type Suggestion<T> =
  | (SuggestionBase & { kind: "community"; community: T })
  | (SuggestionBase & { kind: "topic" });

/** The most suggestions shown at once. */
export const MAX_SUGGESTIONS = 6;

// A word starts at the beginning of the label or after one of these.
const SEPARATOR = /[\s\-&/(#.,]/;

/** Where in `label` a word starts with the typed text, ignoring case; null when no word does. */
export function findWordPrefix(label: string, typed: string): [number, number] | null {
  const needle = typed.trim().toLowerCase();
  if (needle === "") return null;
  const hay = label.toLowerCase();
  let from = 0;
  for (;;) {
    const at = hay.indexOf(needle, from);
    if (at === -1) return null;
    if (at === 0 || SEPARATOR.test(hay[at - 1])) return [at, at + needle.length];
    from = at + 1;
  }
}

/** The topics communities describe themselves with: interest areas and plain tags (hashtags are left out). */
function topicsOf(communities: readonly SuggestableCommunity[]): string[] {
  const seen = new Set<string>();
  const topics: string[] = [];
  for (const community of communities) {
    for (const topic of [...community.areas, ...community.tags]) {
      const key = topic.toLowerCase();
      if (topic.startsWith("#") || seen.has(key)) continue;
      seen.add(key);
      topics.push(topic);
    }
  }
  return topics;
}

/**
 * Communities and topics that have a word starting with the typed text. Labels that begin with it come first, then
 * communities before topics, then alphabetical order. Nothing is suggested for empty text.
 */
export function suggestCommunities<T extends SuggestableCommunity>(
  communities: readonly T[],
  typed: string,
  limit = MAX_SUGGESTIONS,
): Suggestion<T>[] {
  const found: Suggestion<T>[] = [];
  for (const community of communities) {
    const match = findWordPrefix(community.name, typed);
    if (match) found.push({ kind: "community", id: `community:${community.id}`, label: community.name, match, community });
  }
  const names = new Set(communities.map((community) => community.name.toLowerCase()));
  for (const topic of topicsOf(communities)) {
    if (names.has(topic.toLowerCase())) continue;
    const match = findWordPrefix(topic, typed);
    if (match) found.push({ kind: "topic", id: `topic:${topic}`, label: topic, match });
  }
  const rank = (s: Suggestion<T>) => (s.match[0] === 0 ? 0 : 2) + (s.kind === "community" ? 0 : 1);
  return found.sort((a, b) => rank(a) - rank(b) || a.label.localeCompare(b.label)).slice(0, limit);
}
