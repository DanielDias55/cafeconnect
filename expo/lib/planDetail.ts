/** Pure rules for taking part in a plan: joining straight away or by the host's approval, leaving, Interested and Save. */
import { isUpcoming } from "./communityCards";
import type { JoinMode } from "./planFilters";

/** What the person has done with plans on this device. `left` holds plans they were on and stepped out of. */
export interface PlanParticipation {
  joined: readonly string[];
  left: readonly string[];
  requested: readonly string[];
  interested: readonly string[];
  saved: readonly string[];
}
export const noPlanParticipation: PlanParticipation = { joined: [], left: [], requested: [], interested: [], saved: [] };

export interface JoinablePlan {
  id: string;
  startsAt: string;
  spots: number;
  attendeeIds: readonly string[];
  /** Chosen by the host when creating the plan. */
  joinMode: JoinMode;
}

const without = (list: readonly string[], id: string): string[] => list.filter((other) => other !== id);
const withId = (list: readonly string[], id: string): string[] => (list.includes(id) ? [...list] : [...list, id]);

/** Who is going, counting what this person did: listed attendees minus them if they left, plus them if they joined. */
export function attendees(plan: JoinablePlan, memberId: string, state: PlanParticipation): string[] {
  const listed = state.left.includes(plan.id) ? without(plan.attendeeIds, memberId) : [...plan.attendeeIds];
  return state.joined.includes(plan.id) ? withId(listed, memberId) : listed;
}

/** How many faces the "Who's going" row shows before it counts the rest. */
export const ATTENDEE_ROW = 8;
export interface AttendeeFace { id: string; host: boolean; friend: boolean; me: boolean }
/**
 * The "Who's going" row: the host leads, then the reader's friends, then the reader, then everyone else in listed order.
 * Past `limit` faces the rest are only counted.
 */
export function attendeeRow(going: readonly string[], hostId: string, friendIds: readonly string[], memberId: string, limit = ATTENDEE_ROW): { shown: AttendeeFace[]; hidden: number } {
  const faces = [...new Set(going)].map((id) => ({ id, host: id === hostId, me: id === memberId, friend: id !== memberId && friendIds.includes(id) }));
  const rank = (face: AttendeeFace): number => (face.host ? 0 : face.friend ? 1 : face.me ? 2 : 3);
  const ordered = faces.map((face, index) => ({ face, index })).sort((a, b) => rank(a.face) - rank(b.face) || a.index - b.index).map(({ face }) => face);
  return { shown: ordered.slice(0, limit), hidden: Math.max(0, ordered.length - limit) };
}
/** The pill beside "Who's going": places taken out of the plan's room. */
export const capacityLabel = (going: number, spots: number): string => `${going} / ${spots} spots`;

export type PlanStatus = "none" | "requested" | "going" | "full" | "ended";
export function planStatus(plan: JoinablePlan, memberId: string, state: PlanParticipation, now: number): PlanStatus {
  if (!isUpcoming(plan, now)) return "ended";
  const going = attendees(plan, memberId, state);
  if (going.includes(memberId)) return "going";
  if (state.requested.includes(plan.id)) return "requested";
  return going.length >= plan.spots ? "full" : "none";
}

/** Each button names what a tap does. */
export function planJoinLabel(status: PlanStatus, mode: JoinMode): string {
  if (status === "going") return "Leave plan";
  if (status === "requested") return "Withdraw request";
  if (status === "full") return "Plan is full";
  if (status === "ended") return "Plan has ended";
  return mode === "approval" ? "Request to join" : "Join";
}

/** Confirming the pop-up: an open plan is joined at once, a host-approved plan only records a request. */
export function confirmJoin(plan: JoinablePlan, memberId: string, state: PlanParticipation, now: number): PlanParticipation {
  if (planStatus(plan, memberId, state, now) !== "none") return state;
  if (plan.joinMode === "approval") return { ...state, requested: withId(state.requested, plan.id) };
  // Someone who was listed and left comes back by no longer having left.
  if (plan.attendeeIds.includes(memberId)) return { ...state, left: without(state.left, plan.id) };
  return { ...state, joined: withId(state.joined, plan.id) };
}
export function leavePlan(plan: JoinablePlan, memberId: string, state: PlanParticipation): PlanParticipation {
  if (!attendees(plan, memberId, state).includes(memberId)) return state;
  return { ...state, joined: without(state.joined, plan.id), left: plan.attendeeIds.includes(memberId) ? withId(state.left, plan.id) : state.left };
}
export const withdrawPlanRequest = (planId: string, state: PlanParticipation): PlanParticipation =>
  state.requested.includes(planId) ? { ...state, requested: without(state.requested, planId) } : state;
/** Interested is a quick "maybe"; Save keeps a plan for later. They are separate. */
export const toggleInterested = (planId: string, state: PlanParticipation): PlanParticipation =>
  ({ ...state, interested: state.interested.includes(planId) ? without(state.interested, planId) : [...state.interested, planId] });
export const savePlan = (planId: string, state: PlanParticipation): PlanParticipation => ({ ...state, saved: withId(state.saved, planId) });
export const unsavePlan = (planId: string, state: PlanParticipation): PlanParticipation =>
  state.saved.includes(planId) ? { ...state, saved: without(state.saved, planId) } : state;

/** "My plans" holds plans the person is going to, asked to join or marked Interested. */
export function isMine(plan: JoinablePlan, memberId: string, state: PlanParticipation, now: number): boolean {
  const status = planStatus(plan, memberId, state, now);
  return status === "going" || status === "requested" || (status !== "ended" && state.interested.includes(plan.id));
}

/** Wording of the pop-up that confirms joining, by how the host lets people in. */
export const planJoinConfirm = {
  open: {
    title: "Join this plan",
    reassurance: (hostFirstName: string | undefined) => `You'll be on the list straight away, and ${hostFirstName?.trim() || "the host"} will see you're coming.`,
    slide: "Slide to join",
    done: "You're in!",
  },
  approval: {
    title: "Ask to join this plan",
    reassurance: (hostFirstName: string | undefined) => `Your request is sent directly to ${hostFirstName?.trim() || "the host"} to review.`,
    slide: "Slide to request",
    done: "Request sent!",
  },
} as const;

/** What the button-only pop-up asks about before undoing it. */
export type PlanUndoKind = "leave" | "request" | "save";
export const isPlanUndoKind = (value: unknown): value is PlanUndoKind => value === "leave" || value === "request" || value === "save";
export const planUndoConfirm = {
  leave: {
    title: "Leave this plan?",
    body: (plan: string) => `Your spot at ${plan} will open up for someone else. You can join again while there is room.`,
    confirm: "Leave plan",
    keep: "Stay in",
  },
  request: {
    title: "Withdraw your request?",
    body: (plan: string, hostFirstName?: string) => `${hostFirstName?.trim() || "The host"} will no longer see your request to join ${plan}. You can ask again any time.`,
    confirm: "Withdraw request",
    keep: "Keep my request",
  },
  save: {
    title: "Remove from saved?",
    body: (plan: string) => `${plan} will leave your saved plans. You can save it again any time.`,
    confirm: "Remove from saved",
    keep: "Keep it saved",
  },
} as const;

/** The line under the plan's title in the bar that follows the reader: its community, or its host when it has none, then when it is. */
export function pinnedPlanLine(communityName: string | undefined, hostName: string | undefined, when: string): string {
  const owner = communityName ?? (hostName ? `Hosted by ${hostName}` : undefined);
  return owner ? `${owner} · ${when}` : when;
}

/** The chat button's wording: individual plans go to their chat, community plans view the community's. */
export const chatLabel = (communityPlan: boolean): string => (communityPlan ? "View chat" : "Go to chat");
/** The line under the chat button: the chat is for people who are going, so everyone else is told to join first. */
export const chatNote = (status: PlanStatus): string | undefined =>
  status === "going" || status === "ended" ? undefined : "Join the plan to join the plan chat.";

/** The compact "Your host" numbers of a community: how many plans it has held, and how many places were taken in them. */
export function hostStats(plans: readonly { communityId?: string; attendeeIds: readonly string[] }[], communityId: string): { plans: number; attendees: number } {
  const own = plans.filter((plan) => plan.communityId === communityId);
  return { plans: own.length, attendees: own.reduce((sum, plan) => sum + plan.attendeeIds.length, 0) };
}

/** How long after the slide to join the share pop-up opens (the user's value). */
export const SHARE_PROMPT_MS = 2000;
/** The pop-up that follows joining: tell friends on CaféConnect, or send a link outside the app. */
export const planShareWords = {
  title: "Share this plan",
  body: "Going with others is always more fun. Invite your friends or send a link.",
  friends: "Share with friends",
  link: "Send link",
  skip: "Maybe later",
} as const;
/** The share pop-up is only offered while the person is still going or still waiting for the host. */
export const offersShare = (planId: string, state: PlanParticipation): boolean =>
  state.joined.includes(planId) || state.requested.includes(planId);

/**
 * The reader's friends who are interested in a plan without having joined it, in the order the plan lists them.
 * The reader and anyone already going are left out. An empty answer means no pop-up after Interested.
 */
export function interestedFriends(interestedIds: readonly string[] | undefined, going: readonly string[], friendIds: readonly string[], memberId: string): string[] {
  return [...new Set(interestedIds ?? [])].filter((id) => id !== memberId && friendIds.includes(id) && !going.includes(id));
}
/** "Sofia is", "Sofia and Aiko are", "Sofia, Aiko and Lena are": the names in the pop-up that follows Interested. */
export function interestedFriendsLine(firstNames: readonly string[]): string {
  if (firstNames.length === 0) return "";
  const names = firstNames.length === 1 ? firstNames[0] : `${firstNames.slice(0, -1).join(", ")} and ${firstNames[firstNames.length - 1]}`;
  return `${names} ${firstNames.length === 1 ? "is" : "are"} also interested in this plan.`;
}
export const interestedFriendsWords = { title: "You’re not the only one", done: "Got it" } as const;

/** Where a plan page was opened from; "community" is the plan list on that community's own page. */
export const PLAN_FROM_COMMUNITY = "community";
/** "Your host" introduces a community, so it shows for a community plan unless the reader just came from that community. */
export const showsHost = (communityPlan: boolean, from: string | undefined): boolean => communityPlan && from !== PLAN_FROM_COMMUNITY;
export const HOST_PHOTOS = 6;
export const HOST_PHOTO_ROW = 3;
/** The host's pictures in full rows of three, six at most, each picture once: a short last row is dropped. */
export function hostPhotoRows<T>(photos: readonly (T | undefined)[], limit = HOST_PHOTOS, perRow = HOST_PHOTO_ROW): T[][] {
  const unique = [...new Set(photos.filter((photo): photo is T => photo !== undefined))].slice(0, limit);
  const rows: T[][] = [];
  for (let i = 0; i + perRow <= unique.length; i += perRow) rows.push(unique.slice(i, i + perRow));
  return rows;
}
