import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import type { InterestArea } from "./communityFilters";
import { addCounts, countPicks, newlyChosen, parseCounts, quickTopics, type TopicCounts } from "./topicRanking";

/**
 * How often the member has chosen each topic on the Communities page, and the row of quick topics that follows from
 * it. The counts are kept on the device so the row is the same the next time the app opens.
 *
 * The row is only rebuilt when the member is not touching it (the filter panel is confirmed, or the page comes back
 * into view); tapping a quick button never moves the buttons.
 */
interface TopicUsage {
  counts: TopicCounts;
  row: InterestArea[];
}

const STORAGE_KEY = "communities.topicCounts";

let state: TopicUsage = { counts: {}, row: quickTopics({}, []) };
// What was chosen before the stored counts arrived, to add to them.
let session: TopicCounts = {};
let loaded = false;
const listeners = new Set<() => void>();

function set(next: TopicUsage) {
  state = next;
  for (const listener of listeners) listener();
}

function save() {
  if (!loaded) return;
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state.counts)).catch(() => {});
}

function count(areas: readonly InterestArea[]): TopicCounts {
  if (!loaded) session = countPicks(session, areas);
  return countPicks(state.counts, areas);
}

const sameRow = (a: readonly InterestArea[], b: readonly InterestArea[]) => a.length === b.length && a.every((area, i) => area === b[i]);

export const topicUsage = {
  /** A quick topic button was switched on. The buttons stay where they are. */
  pick(area: InterestArea) {
    set({ counts: count([area]), row: state.row });
    save();
  },
  /** The filter panel was confirmed: count what was added there and rebuild the row around the chosen topics. */
  apply(before: readonly InterestArea[], after: readonly InterestArea[]) {
    const counts = count(newlyChosen(before, after));
    set({ counts, row: quickTopics(counts, after) });
    save();
  },
  /** Rebuild the row from the counts, keeping every chosen topic in it. */
  refresh(selected: readonly InterestArea[]) {
    const row = quickTopics(state.counts, selected);
    if (!sameRow(row, state.row)) set({ counts: state.counts, row });
  },
};

function hydrate(raw: string | null) {
  const untouched = Object.keys(session).length === 0;
  const counts = addCounts(parseCounts(raw), session);
  loaded = true;
  // Someone already tapping the row keeps the buttons where they are until the next rebuild.
  set({ counts, row: untouched ? quickTopics(counts, []) : state.row });
  if (!untouched) save();
}

try {
  AsyncStorage.getItem(STORAGE_KEY).then(hydrate, () => hydrate(null));
} catch {
  hydrate(null);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const get = () => state;

export function useTopicUsage(): TopicUsage {
  return useSyncExternalStore(subscribe, get, get);
}
