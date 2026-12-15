/** A notification shown at the top of the screen: a small title with one or two lines under it. */
export interface Banner {
  title: string;
  body: string;
}

export interface ShownBanner extends Banner {
  id: number;
}

/** How long a banner stays before it leaves by itself. */
export const BANNER_MS = 5000;

/** Shown after someone asks to join a community (the user's wording). */
export const requestSent: Banner = {
  title: "Request sent",
  body: "Your request to join the community has been sent and is now pending host approval.",
};

/** Shown after a sent request to join is taken back. */
export const requestWithdrawn: Banner = {
  title: "Request withdrawn",
  body: "Your request to join the community has been withdrawn. You can ask again any time.",
};
/** Shown after a community is saved: straight away, or once the notices pop-up has left. */
export const communitySaved: Banner = {
  title: "Community saved",
  body: "The community has been added to your saved list.",
};
/** Shown after a save is removed. */
export const communityUnsaved: Banner = {
  title: "Community unsaved",
  body: "The community has been removed from your saved list. You can save it again any time.",
};
/** Shown after a community is reported. */
export const reportSent: Banner = {
  title: "Report sent",
  body: "Thank you for telling us. We will take a look at this community.",
};
/** Shown where the phone's share sheet cannot open. */
export const sharingUnavailable: Banner = {
  title: "Sharing unavailable",
  body: "Sharing isn’t available here. Try again on your phone.",
};

/** Plans: joining an open plan, asking a host, taking either back, and saving. */
export const planJoined: Banner = {
  title: "You’re in",
  body: "You’ve joined the plan. See you there.",
};
export const planRequestSent: Banner = {
  title: "Request sent",
  body: "Your request to join the plan has been sent and is now pending host approval.",
};
export const planRequestWithdrawn: Banner = {
  title: "Request withdrawn",
  body: "Your request to join the plan has been withdrawn. You can ask again any time.",
};
export const planLeft: Banner = {
  title: "You’ve left the plan",
  body: "Your spot is open again. You can join back while there is room.",
};
export const planSaved: Banner = {
  title: "Plan saved",
  body: "The plan has been added to your saved list.",
};
export const planUnsaved: Banner = {
  title: "Plan unsaved",
  body: "The plan has been removed from your saved list.",
};
/** Shown to the person who taps Interested: their friends will see it. */
export const interestedMarked = (planTitle: string): Banner => ({
  title: "Marked as interested",
  body: `Your friends will see that you’re interested in ${planTitle}.`,
});
/** Shown after "Share with friends" in the pop-up that follows joining. */
export const planSharedWithFriends = (planTitle: string): Banner => ({
  title: "Shared with friends",
  body: `Your friends on CaféConnect have been told about ${planTitle}.`,
});
/** Shown by the chat button until plan chats exist (the user's wording). */
export const discussionSoon: Banner = {
  title: "Plan discussion coming soon",
  body: "Group chat for this plan will open closer to the meetup.",
};

/** Shown when a person is tapped in a members list, until profiles exist. */
export const profilesSoon: Banner = {
  title: "Profiles coming soon",
  body: "You’ll be able to open members’ profiles here once they’re ready.",
};

let current: ShownBanner | null = null;
let nextId = 1;
const listeners = new Set<() => void>();

function publish(next: ShownBanner | null) {
  current = next;
  for (const notify of listeners) notify();
}

/** One banner at a time: a new one replaces the one on screen. */
export const banner = {
  show(content: Banner): number {
    const id = nextId++;
    publish({ ...content, id });
    return id;
  },
  /** Removes the banner on screen, or only the one with `id` if it is still the one showing. */
  dismiss(id?: number) {
    if (current && (id === undefined || current.id === id)) publish(null);
  },
  get: () => current,
  subscribe(notify: () => void) {
    listeners.add(notify);
    return () => {
      listeners.delete(notify);
    };
  },
};
