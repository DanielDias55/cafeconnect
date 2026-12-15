/**
 * What each page says at its very bottom: one short line, and sometimes a next step.
 * Pure rules, so the wording can be tested without React Native.
 */
export interface PageEnding {
  /** The line itself. */
  note: string;
  /** Who signed it, when the line is a host's own. */
  signature?: string;
  /** A short question leading into the next step. */
  ask?: string;
  /** The next step, drawn as a link inside the sentence. */
  link?: string;
  /** The main next step, drawn as a button on its own row. */
  button?: string;
  /** A second, quieter next step on the row under the button, introduced with "or". */
  altLink?: string;
  /** Plain words that finish the sentence after the second next step. */
  tail?: string;
}

/** Two ways on when nothing fits: start a community, or try a plan first. */
const NEXT = { button: "Make your own", altLink: "check upcoming plans", tail: "to get a feel for the crowd." } as const;
const SUGGEST = { ask: "Don't see your crowd?", ...NEXT } as const;

/** The Communities list: the line names what was actually listed, so it never claims more than the page showed. */
export function communitiesEnding(view: { mine: boolean; searching: boolean }): PageEnding {
  if (view.mine) return { note: "Those are all the communities you belong to.", ask: "Room for one more?", ...NEXT };
  if (view.searching) return { note: "You've seen every community in Aarhus that matches.", ...SUGGEST };
  return { note: "You've seen every community in Aarhus.", ...SUGGEST };
}

/** A community page: the host's own words when they wrote some, otherwise a line naming the host. */
export function communityEnding(hostNote: string | undefined, hostFirstName: string | undefined): PageEnding {
  const contact = { ask: "Got questions?", link: "Send a message" };
  const own = hostNote?.trim();
  if (own) return { note: own, signature: hostFirstName, ...contact };
  return { note: hostFirstName ? `Organised with care by ${hostFirstName} in Aarhus.` : "Organised with care in Aarhus.", ...contact };
}

export const plansEnding: PageEnding = { note: "That's what's on the calendar this time.", ask: "Got an idea of your own?", link: "Host a plan" };

export const exploreEnding: PageEnding = { note: "Coming on your own is welcome everywhere on CaféConnect." };

/** A community's Members page: the line names how many people were actually listed; people who can still ask to join get the step. */
export function membersEnding(view: { name: string; listed: number; total: number; searching: boolean; canJoin: boolean }): PageEnding {
  const note = view.searching
    ? "Those are all the members that match."
    : view.listed < view.total
      ? `You've seen ${view.listed} of the ${view.total} members of ${view.name}.`
      : `That's everyone in ${view.name}.`;
  return view.canJoin ? { note, ask: "Like the look of this crowd?", button: "Request to join" } : { note };
}

/** A community's Activity page: the line names what was listed; people who see public posts only are told so and offered the step. */
export function activityEnding(view: { name: string; searching: boolean; publicOnly: boolean; canJoin: boolean }): PageEnding {
  const note = view.searching
    ? "Those are all the posts that match."
    : view.publicOnly
      ? `That's every public post from ${view.name}.`
      : `That's everything shared in ${view.name} so far.`;
  return view.canJoin ? { note, ask: "Want to see what members share?", button: "Request to join" } : { note };
}
