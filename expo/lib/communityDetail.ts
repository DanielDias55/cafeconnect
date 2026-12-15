/** Pure rules for the community detail page: joining by request, saved communities, plans, posts and names. */
import { isMember, isUpcoming, type Joinable, soonestFirst } from "./communityCards";

export type JoinStatus = "none" | "requested" | "member";

/** What the person has done on this device: requests sent, communities saved, new-plan notices switched on. */
export interface Participation {
  requested: readonly string[];
  saved: readonly string[];
  notified: readonly string[];
}
export const noParticipation: Participation = { requested: [], saved: [], notified: [] };

export const toggleId = (list: readonly string[], id: string): string[] =>
  list.includes(id) ? list.filter((other) => other !== id) : [...list, id];

type JoinableCommunity = Joinable & { id: string };

/** Membership comes only from the community accepting; a request never turns into membership by itself. */
export function joinStatus(community: JoinableCommunity, memberId: string, state: Participation): JoinStatus {
  if (isMember(community, memberId)) return "member";
  return state.requested.includes(community.id) ? "requested" : "none";
}

/** Sends a request to join, or withdraws the one already sent. Members have nothing to request. */
export function toggleRequest(community: JoinableCommunity, memberId: string, state: Participation): Participation {
  if (isMember(community, memberId)) return state;
  return { ...state, requested: toggleId(state.requested, community.id) };
}

export const joinLabel: Record<JoinStatus, string> = {
  none: "Request to join",
  // While a request is pending the button names what a tap does, the user's choice over a "Requested" status.
  requested: "Withdraw request",
  member: "You’re a member",
};

/** The save button names what a tap does: "Save" before, "Unsave" once the community is saved. */
export const saveLabel = (saved: boolean): string => (saved ? "Unsave" : "Save");

/** The host's optional welcome for people about to ask to join; nothing when they wrote none. */
export function joinWelcome(note: string | undefined): string | undefined {
  const own = note?.trim();
  return own ? own : undefined;
}

/** Wording of the pop-up that confirms a request to join. */
export const joinConfirm = {
  title: (community: string) => `Join ${community}`,
  reassurance: (hostFirstName: string | undefined) => `Your request is sent directly to ${hostFirstName?.trim() || "the host"} to review.`,
  slide: "Slide to request",
  done: "Request sent!",
} as const;

/** Takes back a request that was sent; never sends one, and members have nothing to withdraw. */
export function withdrawRequest(community: JoinableCommunity, memberId: string, state: Participation): Participation {
  if (isMember(community, memberId) || !state.requested.includes(community.id)) return state;
  return { ...state, requested: state.requested.filter((id) => id !== community.id) };
}
/** Removes a save. New-plan notices go with it unless the person is a member, who keeps them without a save. */
export function removeSaved(communityId: string, state: Participation, member: boolean): Participation {
  if (!state.saved.includes(communityId)) return state;
  return {
    ...state,
    saved: state.saved.filter((id) => id !== communityId),
    notified: member ? state.notified : state.notified.filter((id) => id !== communityId),
  };
}

/** The two things a pop-up asks about before undoing them: a sent request to join, and a saved community. */
export type UndoKind = "request" | "save";
export const isUndoKind = (value: unknown): value is UndoKind => value === "request" || value === "save";
/** Wording of the pop-ups that take a request back or remove a save */
export const undoConfirm = {
  request: {
    title: "Withdraw your request?",
    body: (community: string, hostFirstName: string | undefined) =>
      `${hostFirstName?.trim() || "The host"} will no longer see your request to join ${community}. You can ask again any time.`,
    confirm: "Withdraw request",
    keep: "Keep my request",
  },
  save: {
    title: "Remove from saved?",
    body: (community: string, losesNotices: boolean) =>
      `${community} will leave your saved communities. ${losesNotices ? "New-plan notices for it will switch off too." : "You can save it again any time."}`,
    confirm: "Remove from saved",
    keep: "Keep it saved",
  },
} as const;

export interface DetailPlan { communityId?: string; startsAt: string }
/** A community's plans: upcoming with the soonest first, past with the most recent first. */
export function splitPlans<T extends DetailPlan>(plans: readonly T[], communityId: string, now: number): { upcoming: T[]; past: T[] } {
  const own = plans.filter((plan) => plan.communityId === communityId);
  const at = (plan: T) => Date.parse(plan.startsAt);
  return {
    upcoming: soonestFirst(own.filter((plan) => isUpcoming(plan, now))),
    past: own.filter((plan) => !isUpcoming(plan, now)).sort((a, b) => at(b) - at(a)),
  };
}

/** A community page lists at most this many plans; the rest are behind "View all". */
export const PLAN_PREVIEW = 3;
export function planPreview<T>(plans: readonly T[]): { shown: T[]; more: number } {
  return { shown: plans.slice(0, PLAN_PREVIEW), more: Math.max(0, plans.length - PLAN_PREVIEW) };
}
/** A lone plan fills the space between the page margins; several leave a strip of the next one showing. */
export const planCardWidth = (count: number, available: number): number =>
  count <= 1 ? available : Math.round(available * 0.86);
/** The profile stack on a plan shows four people at most; `more` says a plus follows because others are coming too. */
export const PLAN_STACK = 4;
export function attendeeStack<T>(attendees: readonly T[]): { shown: T[]; more: boolean } {
  return { shown: attendees.slice(0, PLAN_STACK), more: attendees.length > PLAN_STACK };
}
/** Why a plan suits the reader: the first of the plan's topics that is also one of theirs. */
export const planMatch = (planInterests: readonly string[], mine: readonly string[]): string | undefined =>
  planInterests.find((interest) => mine.includes(interest));

export interface DetailPost { communityId: string; postedAt: string; public: boolean }
/** The posts the person may see, newest first: people who are not members see public announcements only. */
export function visiblePosts<T extends DetailPost>(posts: readonly T[], communityId: string, member: boolean): T[] {
  return posts
    .filter((post) => post.communityId === communityId && (member || post.public))
    .sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt));
}
/** The newest post the person may see. */
export const latestPost = <T extends DetailPost>(posts: readonly T[], communityId: string, member: boolean): T | undefined =>
  visiblePosts(posts, communityId, member)[0];
/** Activity opens with the newest three posts; the rest are on the community's Activity page. */
export const POST_PREVIEW = 3;
export function postPreview<T>(posts: readonly T[]): { shown: T[]; hidden: number } {
  const shown = posts.slice(0, POST_PREVIEW);
  return { shown, hidden: posts.length - shown.length };
}
/** The button under the preview, which opens the Activity page. */
export const allPostsLabel = (total: number): string => `View all ${total} posts`;
/** Whether the community has posts this person cannot see yet. */
export function hasMemberOnlyPosts(posts: readonly DetailPost[], communityId: string, member: boolean): boolean {
  return !member && posts.some((post) => post.communityId === communityId && !post.public);
}

/** "Today", "Yesterday" or "N days ago", by calendar day. */
export function relativeDay(iso: string, now: Date): string {
  const day = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((day(now) - day(new Date(iso))) / 86_400_000);
  return days <= 0 ? "Today" : days === 1 ? "Yesterday" : `${days} days ago`;
}

/** The line under the community's name in the bar that follows the reader: its size, and the area once it may be shown. */
export function pinnedFacts(memberCount: number, neighbourhood: string, member: boolean): string {
  const size = memberCount === 1 ? "1 member" : `${memberCount.toLocaleString("en-GB")} members`;
  return member && neighbourhood ? `${size} · ${neighbourhood}` : size;
}

export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? "";
export const initials = (name: string): string =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");

/** New-plan notices are offered to members and to people who saved the community, not to passers-by. */
export const offersNotices = (status: JoinStatus, saved: boolean): boolean => status === "member" || saved;

/** The silly, stretched name of the new-plan notices, the same on the page card and the pop-up after saving. */
export const noticesTitle = "Stay in the looooop";
/** Saving a community invites the person to switch notices on, unless they already are; removing a save never asks. */
export const invitesNotices = (communityId: string, before: Participation): boolean =>
  !before.saved.includes(communityId) && !before.notified.includes(communityId);

/** A view of a post counts once the whole post has stayed in frame this long, so scrolling past does not count. */
export const VIEW_DWELL_MS = 500;
/** A vertical stretch of the screen, from its top edge to its bottom edge. */
export interface Span { top: number; bottom: number }
/** Whether the whole post is in frame. A post taller than the frame can never fit, so it counts once it fills the frame. */
export function fullyInFrame(post: Span, frame: Span): boolean {
  const height = post.bottom - post.top;
  if (height <= 0) return false;
  if (height > frame.bottom - frame.top) return post.top <= frame.top && post.bottom >= frame.bottom;
  return post.top >= frame.top && post.bottom <= frame.bottom;
}
/** Views are the only number a post shows, and everyone sees it: earlier views plus this person's own, counted once. */
export const viewCount = (before: number, seen: boolean): number => before + (seen ? 1 : 0);
export const viewsLabel = (views: number): string => (views === 1 ? "1 view" : `${views.toLocaleString("en-GB")} views`);
