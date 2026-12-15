/**
 * Demo content for CaféConnect while there is no backend. Pages read from here only;
 * replacing this module with real data later must not require changes to the pages' shapes.
 */

import { splitByMembership } from "@/lib/communityCards";
import type { FilterableCommunity } from "@/lib/communityFilters";

export type Interest =
  | "Coffee"
  | "Language exchange"
  | "Hiking"
  | "Board games"
  | "Live music"
  | "Football"
  | "Photography"
  | "Cooking"
  | "Sea swimming"
  | "Volunteering"
  | "Movies"
  | "Video games";

export interface Member {
  id: string;
  name: string;
  /** Where they are from, as they would say it. */
  from: string;
  kind: "newcomer" | "local";
  interests: Interest[];
  /** A bundled profile picture (a `require`d image); initials are shown without one. */
  photo?: number;
  /** A line of the person's own choosing, shown beside them in member lists. Many have none. */
  tagline?: string;
}

/** A community, including what it states about itself for search and filters (see `FilterableCommunity`). */
export interface Community extends FilterableCommunity {
  id: string;
  kind: "established" | "informal";
  interests: Interest[];
  organiserId: string;
  memberCount: number;
  /** Status labels shown over the community's photos, such as "Open to join". */
  badges: string[];
  /** Short labels and hashtags the community describes itself with. */
  tags: string[];
  /** A bundled demo photo (a `require`d image), when the community has one. */
  photo?: number;
  /** Extra bundled demo photographs and a non-playing video preview. */
  extraPhotos?: number[];
  videoThumbnail?: number;
  /** More bundled demo photographs, shown only in "Your host" on a plan so it always has six. */
  hostPhotos?: number[];
  /** Demo membership, separate from who attends a plan. */
  memberIds?: string[];
  /** Parts given by the host to members other than the host. */
  memberRoles?: Record<string, "Organiser" | "Welcomer">;
  /** ISO date-time each member joined. */
  joinedAt?: Record<string, string>;
  /** Who the organiser says the community is for, such as "For students". */
  audience?: string;
  /** The host's own closing words, shown at the very bottom of the community's page. */
  hostNote?: string;
  /** The host's short, informal welcome, shown when someone is about to ask to join. Hosts may leave it out. */
  joinNote?: string;
}

/** A community suggested to the current member, with the reason shown on its card. */
export interface CommunityPick {
  communityId: string;
  reason: string;
}

export interface Plan {
  id: string;
  title: string;
  about: string;
  /** ISO date-time, local to the city. */
  startsAt: string;
  place: string;
  neighbourhood: string;
  hostId: string;
  communityId?: string;
  spots: number;
  attendeeIds: string[];
  /** People who tapped Interested without joining; the plan page names the reader's friends among them. */
  interestedIds?: string[];
  interests: Interest[];
  /** The organiser repeats this plan on a regular rhythm. */
  recurring?: boolean;
  /** A bundled demo photo (a `require`d image). A plan without one gets the text-only card. */
  photo?: number;
  extraPhotos?: number[];
  /** Price per person in kroner, shown as information only; a plan without one is free. */
  price?: number;
  /** How people get in: straight away, or after the host approves. The host chooses when creating the plan. */
  joinMode: "open" | "approval";
  setting: "indoor" | "outdoor";
  /** Distance from the current member, for "Near me". */
  distanceKm: number;
}

/** Something shared in a community: an organiser's announcement, or a post for its members. */
export interface CommunityPost {
  id: string;
  communityId: string;
  authorId: string;
  kind: "announcement" | "memberPost";
  /** Public posts are shown to everyone; the rest only to members. */
  public: boolean;
  text: string;
  tag?: string;
  photo?: number;
  /** Kept at the top of the community's Activity page by its organisers. */
  pinned?: boolean;
  /** How many people had viewed the post before this visit; everyone can see the number. */
  views: number;
  /** ISO date-time. */
  postedAt: string;
}

export const city = "Aarhus";

export const members: Member[] = [
  { id: "m1", name: "Lena Hoffmann", from: "Munich, Germany", kind: "newcomer", interests: ["Coffee", "Hiking", "Photography", "Movies"], photo: require("@/assets/communities/people/lena.jpg"), tagline: "Will trade hiking tips for coffee spots" },
  { id: "m2", name: "Mads Kjær", from: "Aarhus", kind: "local", interests: ["Sea swimming", "Live music", "Language exchange"], photo: require("@/assets/communities/people/mads.jpg"), tagline: "Cold water enthusiast, warm coffee after" },
  { id: "m3", name: "Aiko Tanaka", from: "Osaka, Japan", kind: "newcomer", interests: ["Cooking", "Board games", "Language exchange"], photo: require("@/assets/communities/people/aiko.jpg"), tagline: "I bring the snacks. Always." },
  { id: "m4", name: "Freja Nielsen", from: "Aarhus", kind: "local", interests: ["Volunteering", "Coffee", "Hiking"], photo: require("@/assets/communities/people/freja.jpg") },
  { id: "m5", name: "Mateo Ruiz", from: "Valencia, Spain", kind: "newcomer", interests: ["Football", "Live music", "Sea swimming"], photo: require("@/assets/communities/people/mateo.jpg") },
  { id: "m6", name: "Sofia Lindqvist", from: "Gothenburg, Sweden", kind: "newcomer", interests: ["Photography", "Coffee", "Cooking"], photo: require("@/assets/communities/people/sofia.jpg"), tagline: "Ask me about my favourite film (it changes weekly)" },
  { id: "m7", name: "Rasmus Holm", from: "Aalborg", kind: "local", interests: ["Board games", "Football", "Coffee"], photo: require("@/assets/communities/people/rasmus.jpg"), tagline: "Reads the rulebook so you don’t have to" },
  { id: "m8", name: "Inês Carvalho", from: "Porto, Portugal", kind: "newcomer", interests: ["Movies", "Coffee", "Photography"], photo: require("@/assets/communities/people/ines.jpg"), tagline: "Always down for a 3-hour movie debate" },
  { id: "m9", name: "Jonas Bak", from: "Aarhus", kind: "local", interests: ["Hiking", "Sea swimming", "Coffee"], photo: require("@/assets/communities/people/jonas.jpg"), tagline: "Will hike for cinnamon buns" },
  { id: "m10", name: "Priya Raman", from: "Chennai, India", kind: "newcomer", interests: ["Language exchange", "Cooking", "Board games"], photo: require("@/assets/communities/people/priya.jpg"), tagline: "Learning Danish one pastry order at a time" },
  { id: "m11", name: "Kofi Mensah", from: "Accra, Ghana", kind: "newcomer", interests: ["Football", "Live music", "Cooking"], photo: require("@/assets/communities/people/kofi.jpg") },
  { id: "m12", name: "Emma Østergaard", from: "Aarhus", kind: "local", interests: ["Hiking", "Photography", "Volunteering"], photo: require("@/assets/communities/people/emma.jpg"), tagline: "Probably petting a dog right now" },
  { id: "m13", name: "Luca Bianchi", from: "Bologna, Italy", kind: "newcomer", interests: ["Movies", "Cooking", "Coffee"], photo: require("@/assets/communities/people/luca.jpg"), tagline: "Looking for Aarhus’s best cortado" },
  { id: "m14", name: "Ji-woo Park", from: "Seoul, South Korea", kind: "newcomer", interests: ["Video games", "Movies", "Board games"], photo: require("@/assets/communities/people/jiwoo.jpg"), tagline: "I stay for the credits" },
  { id: "m15", name: "Oskar Lund", from: "Silkeborg", kind: "local", interests: ["Sea swimming", "Hiking", "Coffee"], photo: require("@/assets/communities/people/oskar.jpg") },
  { id: "m16", name: "Hanna Virtanen", from: "Tampere, Finland", kind: "newcomer", interests: ["Sea swimming", "Hiking"], tagline: "Cold water, warm socks" },
  { id: "m17", name: "Diego Morales", from: "Bogotá, Colombia", kind: "newcomer", interests: ["Football", "Live music"] },
  { id: "m18", name: "Signe Dahl", from: "Aarhus", kind: "local", interests: ["Board games", "Cooking", "Movies"], tagline: "Undefeated at Uno (self-declared)" },
  { id: "m19", name: "Amir Haddad", from: "Beirut, Lebanon", kind: "newcomer", interests: ["Cooking", "Language exchange", "Coffee"] },
  { id: "m20", name: "Clara Dubois", from: "Lyon, France", kind: "newcomer", interests: ["Photography", "Movies", "Live music"], tagline: "Takes 40 photos of the same sunset" },
  { id: "m21", name: "Mikkel Sørensen", from: "Odense", kind: "local", interests: ["Video games", "Football"], tagline: "Mario Kart is a serious sport" },
  { id: "m22", name: "Zofia Nowak", from: "Kraków, Poland", kind: "newcomer", interests: ["Volunteering", "Hiking", "Language exchange"] },
  { id: "m23", name: "Ben Carter", from: "Leeds, United Kingdom", kind: "newcomer", interests: ["Live music", "Coffee", "Board games"], tagline: "Still can’t pronounce rødgrød med fløde" },
  { id: "m24", name: "Astrid Møller", from: "Aarhus", kind: "local", interests: ["Movies", "Volunteering"], tagline: "Bring snacks and I’m your friend" },
  { id: "m25", name: "Noah Jensen", from: "Aarhus", kind: "local", interests: ["Hiking", "Video games"] },
];

/** The person using the app in demo mode. */
export const currentMemberId = "m1";

const DAY = 86_400_000;

/**
 * Who is in a community, in the order they are shown: "id:days since joining" or "id:days:role".
 * The host is the community's `organiserId` and is not given a role here.
 */
function roster(...entries: string[]): Pick<Community, "memberIds" | "memberRoles" | "joinedAt"> {
  const memberIds: string[] = [];
  const memberRoles: Record<string, "Organiser" | "Welcomer"> = {};
  const joinedAt: Record<string, string> = {};
  for (const entry of entries) {
    const [id, days, role] = entry.split(":");
    memberIds.push(id);
    joinedAt[id] = new Date(Date.now() - Number(days) * DAY).toISOString();
    if (role === "Organiser" || role === "Welcomer") memberRoles[id] = role;
  }
  return { memberIds, memberRoles, joinedAt };
}

export const communities: Community[] = [
  {
    id: "c1",
    audience: "For students",
    ...roster("m4:420", "m2:300:Welcomer", "m3:200", "m5:150", "m6:120", "m10:90:Organiser", "m11:60", "m17:45", "m19:30", "m22:20", "m23:12", "m20:9", "m8:6", "m13:3", "m14:2", "m16:1"),
    name: "Erasmus Aarhus",
    kind: "established",
    about: "Weekly meet-ups for exchange students arriving this semester, run by returning students.",
    neighbourhood: "Universitetsparken",
    memberCount: 412,
    interests: ["Language exchange", "Live music", "Coffee"],
    organiserId: "m4",
    badges: ["Recurring plans", "Open to join"],
    tags: ["Students", "Social", "#erasmus"],
    areas: ["Social", "Music", "Travel"],
    types: ["Students", "Internationals", "Networking"],
    atmosphere: ["Big groups", "Lively & outgoing", "First-timer friendly"],
    distanceKm: 2.4,
    openToJoin: true,
    exchangeFriendly: true,
    commitment: "dropIn",
    rhythm: "weekly",
    languages: ["English"],
    stepFree: true,
    lowSensory: false,
    accessibleToilets: true,
    wheelchairFriendly: true,
    seating: true,
    photo: require("@/assets/communities/photos/erasmus-aarhus.jpg"),
    extraPhotos: [require("@/assets/communities/photos/c1-extra.jpg")],
    videoThumbnail: require("@/assets/communities/photos/video/c1.jpg"),
  },
  {
    id: "c2",
    audience: "For language learners",
    ...roster("m2:500", "m3:260:Welcomer", "m6:200", "m5:100", "m10:80", "m19:40", "m23:10", "m13:5", "m22:3"),
    name: "Language Swap Café",
    kind: "informal",
    about: "Swap Danish for your own language over a coffee. Every Tuesday evening we take over a few tables at a café in the Latin Quarter, pair up locals with newcomers and split the time: half in Danish, half in your language. Any level is welcome, from your first “hej” to nearly fluent, and there is no sign-up. Just turn up, grab a drink and we’ll find you a partner.",
    neighbourhood: "Latin Quarter",
    memberCount: 86,
    interests: ["Language exchange", "Coffee"],
    organiserId: "m2",
    badges: ["Recurring plans", "Open to join"],
    tags: ["Languages", "Coffee", "#alllevels"],
    areas: ["Social", "Food & Cooking"],
    types: ["Languages", "Internationals"],
    atmosphere: ["Small groups", "Relaxed & casual", "Beginners", "First-timer friendly"],
    distanceKm: 0.9,
    openToJoin: true,
    exchangeFriendly: true,
    commitment: "dropIn",
    rhythm: "weekly",
    languages: ["English", "Danish"],
    stepFree: true,
    lowSensory: true,
    accessibleToilets: true,
    wheelchairFriendly: true,
    seating: true,
    photo: require("@/assets/communities/photos/tandem-tuesdays.jpg"),
    extraPhotos: [require("@/assets/communities/photos/c2-extra.jpg")],
    videoThumbnail: require("@/assets/communities/photos/video/c2.jpg"),
    hostPhotos: [require("@/assets/communities/photos/host/c2-host.jpg")],
  },
  {
    id: "c3",
    audience: "For students",
    ...roster(`${currentMemberId}:60`, "m4:400", "m6:150", "m2:300:Welcomer", "m7:90", "m9:200:Organiser", "m12:120", "m15:75", "m16:30", "m22:11", "m25:5", "m20:2"),
    name: "Student Hiking club",
    hostNote: "We always finish with hot coffee and a pastry. Hope to see you on the trails!",
    kind: "informal",
    about: "Weekend hikes and outdoors trips through the hills of Mols Bjerge. It’s super fun, so you’re very welcome to join :))",
    neighbourhood: "Marselisborg",
    memberCount: 12,
    interests: ["Hiking", "Photography"],
    organiserId: "m4",
    badges: ["Recurring plans", "Open to join"],
    tags: ["Outdoor", "Social", "#introverts"],
    areas: ["Outdoors", "Sports", "Social"],
    types: ["Students", "Hobbies"],
    atmosphere: ["Small groups", "Relaxed & casual", "Beginners"],
    distanceKm: 4.6,
    openToJoin: true,
    exchangeFriendly: true,
    commitment: "signUp",
    rhythm: "biweekly",
    languages: ["English"],
    stepFree: false,
    lowSensory: true,
    accessibleToilets: false,
    wheelchairFriendly: false,
    seating: false,
    photo: require("@/assets/communities/photos/student-hiking-club.jpg"),
    extraPhotos: [require("@/assets/communities/photos/c3-extra.jpg")],
    videoThumbnail: require("@/assets/communities/photos/video/c3.jpg"),
  },
  {
    id: "c4",
    audience: "For beginners",
    ...roster("m7:300", "m3:200", "m5:120", "m6:90", "m18:150:Welcomer", "m23:20", "m14:8", "m10:4"),
    name: "Dice & Kanelsnegle",
    kind: "informal",
    about: "Board games and cinnamon rolls on Thursday evenings. Beginners get a teacher.",
    neighbourhood: "Midtbyen",
    memberCount: 38,
    interests: ["Board games", "Coffee"],
    organiserId: "m7",
    badges: ["Recurring plans", "Open to join"],
    tags: ["Games", "Social", "#beginners"],
    areas: ["Gaming", "Social", "Food & Cooking"],
    types: ["Hobbies"],
    atmosphere: ["Guided", "Beginners", "First-timer friendly"],
    distanceKm: 1.2,
    openToJoin: true,
    exchangeFriendly: true,
    commitment: "dropIn",
    rhythm: "weekly",
    languages: ["English", "Danish"],
    stepFree: true,
    lowSensory: false,
    accessibleToilets: false,
    wheelchairFriendly: true,
    seating: true,
    photo: require("@/assets/communities/photos/dice-kanelsnegle.jpg"),
    extraPhotos: [require("@/assets/communities/photos/c4-extra.jpg")],
    videoThumbnail: require("@/assets/communities/photos/video/c4.jpg"),
    hostPhotos: [require("@/assets/communities/photos/host/c4-host.jpg")],
  },
  {
    id: "c5",
    audience: "For early risers",
    ...roster("m2:600", "m5:200", "m4:350", "m15:500:Organiser", "m9:100", "m16:40", "m12:7"),
    name: "Risskov Morning Dip",
    kind: "established",
    about: "We cycle out together for an early swim at Den Permanente, all year round.",
    neighbourhood: "Risskov",
    memberCount: 124,
    interests: ["Sea swimming"],
    organiserId: "m2",
    badges: ["Recurring plans", "Open to join"],
    tags: ["Outdoor", "Wellbeing", "#earlybirds"],
    areas: ["Outdoors", "Wellness", "Sports"],
    types: ["Sports", "Wellbeing"],
    atmosphere: ["Big groups", "Guided"],
    distanceKm: 5.8,
    openToJoin: true,
    exchangeFriendly: false,
    commitment: "regular",
    rhythm: "weekly",
    languages: ["Danish", "English"],
    stepFree: false,
    lowSensory: true,
    accessibleToilets: false,
    wheelchairFriendly: false,
    seating: false,
    photo: require("@/assets/communities/photos/risskov-morning-dip.jpg"),
    extraPhotos: [require("@/assets/communities/photos/c5-extra.jpg")],
    videoThumbnail: require("@/assets/communities/photos/video/c5.jpg"),
  },
  {
    id: "c6",
    audience: "For film lovers",
    ...roster("m6:70", "m3:60:Welcomer", "m7:55", "m8:50:Organiser", "m13:40", "m14:30", "m20:25", "m24:20", "m18:16", "m11:12", "m23:9", "m19:6", "m21:3", "m10:1"),
    name: "Indie Movie Club",
    joinNote: "If you are thinking of joining us, then don’t hold back! We welcome everyone. Also, we hold a small 10min meeting for newcomers before the actual session :)",
    kind: "informal",
    about: "Hey everyone, we’ve created an indie movie club here in downtown Aarhus for everyone that enjoys the indie scene and want to hang out with us!!",
    neighbourhood: "Midtbyen",
    memberCount: 14,
    interests: ["Movies"],
    organiserId: "m6",
    badges: ["New!", "Private community"],
    tags: ["Social", "Creative", "#Indiemovierevolution"],
    areas: ["Arts & Culture", "Social"],
    types: ["Creative"],
    atmosphere: ["Small groups", "Relaxed & casual", "Beginners"],
    distanceKm: 0.7,
    openToJoin: false,
    exchangeFriendly: true,
    commitment: "signUp",
    rhythm: "monthly",
    languages: ["English"],
    stepFree: true,
    lowSensory: false,
    accessibleToilets: true,
    wheelchairFriendly: true,
    seating: true,
    photo: require("@/assets/communities/photos/indie-movie-club.jpg"),
    extraPhotos: [require("@/assets/communities/photos/c6-extra.jpg")],
    videoThumbnail: require("@/assets/communities/photos/video/c6.jpg"),
    hostPhotos: [require("@/assets/communities/photos/host/c6-host-1.jpg"), require("@/assets/communities/photos/host/c6-host-2.jpg")],
  },
  {
    id: "c7",
    audience: "For gamers",
    ...roster("m7:200", "m5:100", "m3:90", "m21:150:Welcomer", "m14:30", "m25:10", "m17:4"),
    name: "Videogames Night",
    kind: "informal",
    about: "Couch co-op, Mario Kart tournaments and retro consoles every other Friday. Bring a controller if you have one.",
    neighbourhood: "Trøjborg",
    memberCount: 27,
    interests: ["Video games", "Board games"],
    organiserId: "m7",
    badges: ["Recurring plans", "Open to join"],
    tags: ["Videogames", "Social", "#couchcoop"],
    areas: ["Gaming", "Technology", "Social"],
    types: ["Hobbies"],
    atmosphere: ["Big groups", "Lively & outgoing", "Beginners", "First-timer friendly"],
    distanceKm: 1.9,
    openToJoin: true,
    exchangeFriendly: true,
    commitment: "dropIn",
    rhythm: "biweekly",
    languages: ["English"],
    stepFree: false,
    lowSensory: false,
    accessibleToilets: false,
    wheelchairFriendly: false,
    seating: true,
    photo: require("@/assets/communities/photos/videogames-night.jpg"),
    extraPhotos: [require("@/assets/communities/photos/c7-extra.jpg")],
    videoThumbnail: require("@/assets/communities/photos/video/c7.jpg"),
  },
  {
    id: "c8",
    audience: "For everyone",
    ...roster("m4:300", "m7:120", "m2:100", "m22:80:Welcomer", "m12:60", "m24:13", "m19:2"),
    name: "Repair Café Trøjborg",
    kind: "established",
    about: "Bring something broken and mend it together with volunteer fixers. Tools, coffee and patience provided.",
    neighbourhood: "Trøjborg",
    memberCount: 54,
    interests: ["Volunteering", "Coffee"],
    organiserId: "m4",
    badges: ["Recurring plans", "Open to join"],
    tags: ["Repair", "Zero waste", "#fixitfirst"],
    areas: ["Volunteering", "Sustainability", "Technology"],
    types: ["Volunteering"],
    atmosphere: ["Relaxed & casual", "Beginners", "First-timer friendly"],
    distanceKm: 2.1,
    openToJoin: true,
    exchangeFriendly: true,
    commitment: "dropIn",
    rhythm: "monthly",
    languages: ["Danish", "English"],
    stepFree: true,
    lowSensory: false,
    accessibleToilets: true,
    wheelchairFriendly: true,
    seating: true,
    photo: require("@/assets/communities/photos/repair-cafe-trojborg.jpg"),
    extraPhotos: [require("@/assets/communities/photos/c8-extra.jpg")],
    videoThumbnail: require("@/assets/communities/photos/video/c8.jpg"),
  },
  {
    id: "c9",
    audience: "For readers",
    ...roster("m6:40", "m3:35", "m4:30", "m20:20:Welcomer", "m8:15", "m13:10", "m24:6", "m12:4", "m10:2"),
    name: "Quiet Pages Book Club",
    kind: "informal",
    about: "One novel a month, read in English and talked through over tea at Dokk1. Listening without speaking is fine.",
    neighbourhood: "Midtbyen",
    memberCount: 9,
    interests: ["Coffee"],
    organiserId: "m6",
    badges: ["Recurring plans", "Open to join"],
    tags: ["Reading", "Tea", "#slowreading"],
    areas: ["Books", "Arts & Culture"],
    types: ["Hobbies", "Wellbeing"],
    atmosphere: ["Small groups", "Quiet spaces", "Guided", "First-timer friendly"],
    distanceKm: 1.1,
    openToJoin: true,
    exchangeFriendly: true,
    commitment: "regular",
    rhythm: "monthly",
    languages: ["English"],
    stepFree: true,
    lowSensory: true,
    accessibleToilets: true,
    wheelchairFriendly: true,
    seating: true,
    photo: require("@/assets/communities/photos/quiet-pages-book-club.jpg"),
    extraPhotos: [require("@/assets/communities/photos/c9-extra.jpg")],
    videoThumbnail: require("@/assets/communities/photos/video/c9.jpg"),
  },
];

/** Communities the current member belongs to, and the ones they can still join; Discover reads only the second. */
export const { joined: myCommunities, discover: discoverCommunities } = splitByMembership(communities, currentMemberId);

/** The current member's picks, in the order shown; they lead the Communities list with their reason. */
export const communityPicks: CommunityPick[] = [
  { communityId: "c2", reason: "Matches your interest in Coffee" },
  { communityId: "c6", reason: "Matches your interest in Movies" },
];

/** A date-time `days` from today at the given hour, so demo plans are always upcoming. */
function inDays(days: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/** Later today, so the Plans page always has something under "Today": 19:00, or about an hour and a half from now in the evening. */
function tonight(): string {
  const d = new Date();
  if (d.getHours() < 18) d.setHours(19, 0, 0, 0);
  else if (d.getHours() < 22) d.setHours(d.getHours() + 2, 0, 0, 0);
  else d.setHours(23, 59, 0, 0);
  return d.toISOString();
}

export const plans: Plan[] = [
  {
    id: "p7",
    joinMode: "open",
    setting: "indoor",
    distanceKm: 1.2,
    price: 60,
    photo: require("@/assets/communities/photos/plans/p7.jpg"),
    title: "Indie film & café chat",
    about: "A relaxed screening followed by coffee and a conversation about the film.",
    startsAt: inDays(4, 18, 30),
    place: "Øst for Paradis",
    neighbourhood: "Midtbyen",
    hostId: "m6",
    communityId: "c6",
    spots: 12,
    attendeeIds: ["m3", "m6"],
    interests: ["Movies", "Coffee"],
  },
  {
    id: "p1",
    joinMode: "open",
    setting: "indoor",
    distanceKm: 0.8,
    photo: require("@/assets/communities/photos/plans/p1.jpg"),
    recurring: true,
    title: "Coffee and Danish basics",
    about: "An hour of everyday phrases with two locals. Bring a question you could not ask this week.",
    startsAt: inDays(1, 18, 30),
    place: "La Cabra, Graven",
    neighbourhood: "Latin Quarter",
    hostId: "m2",
    communityId: "c2",
    spots: 10,
    attendeeIds: ["m3", "m6", "m5"],
    interests: ["Language exchange", "Coffee"],
  },
  {
    id: "p2",
    joinMode: "open",
    setting: "outdoor",
    distanceKm: 1.0,
    title: "Sunset on Salling Rooftop",
    about: "Meet by the Skywalk about half an hour before sunset, so we catch the light going over the harbour and the rooftops turning orange. Bring a camera or just your phone, and a jacket, because it gets windy up there. Afterwards, whoever is hungry walks down to Aarhus Street Food for dinner together.",
    startsAt: inDays(2, 17, 0),
    place: "Salling Rooftop",
    neighbourhood: "Midtbyen",
    hostId: "m4",
    spots: 15,
    attendeeIds: ["m1", "m6"],
    interestedIds: ["m3", "m5"],
    interests: ["Photography"],
  },
  {
    id: "p3",
    joinMode: "approval",
    setting: "indoor",
    distanceKm: 1.4,
    photo: require("@/assets/communities/photos/plans/p3.jpg"),
    recurring: true,
    title: "Catan night for beginners",
    about: "Three tables, one teacher each, and a full practice round before anything counts. We explain trading, building and why everyone suddenly wants sheep, so you can play your first real game the same evening. Cinnamon rolls come from the bakery next door, and the café sells tea and coffee all night.",
    startsAt: inDays(3, 19, 30),
    place: "Aarhus Brætspilscafé",
    neighbourhood: "Midtbyen",
    hostId: "m7",
    communityId: "c4",
    spots: 12,
    attendeeIds: ["m3", "m1", "m5", "m6"],
    interests: ["Board games"],
  },
  {
    id: "p4",
    joinMode: "open",
    setting: "outdoor",
    distanceKm: 2.6,
    photo: require("@/assets/communities/photos/plans/p4.jpg"),
    recurring: true,
    title: "Forest walk to Moesgaard, 9 km",
    about: "Along the coast through Marselisborg forest. Easy pace, bring water and a rain jacket.",
    startsAt: inDays(5, 9, 0),
    place: "Tangkrogen, by the marina",
    neighbourhood: "Marselisborg",
    hostId: "m4",
    communityId: "c3",
    spots: 14,
    attendeeIds: ["m1", "m6", "m2"],
    interests: ["Hiking", "Photography"],
  },
  {
    id: "p5",
    joinMode: "open",
    setting: "indoor",
    distanceKm: 1.9,
    price: 25,
    title: "Five-a-side at Frederiksbjerg",
    about: "Mixed teams, all levels. We split the hall fee between whoever plays.",
    startsAt: inDays(6, 20, 0),
    place: "Frederiksbjerg Idrætscenter",
    neighbourhood: "Frederiksbjerg",
    hostId: "m5",
    spots: 10,
    attendeeIds: ["m7", "m2"],
    interestedIds: ["m6", "m3"],
    interests: ["Football"],
  },
  {
    id: "p6",
    joinMode: "approval",
    setting: "indoor",
    distanceKm: 7.5,
    photo: require("@/assets/communities/photos/plans/p6.jpg"),
    title: "Cook a dish from home",
    about: "Everyone brings one dish and its story. Shared kitchen, shared table.",
    startsAt: inDays(8, 19, 0),
    place: "Skjoldhøjkollegiet, common kitchen",
    neighbourhood: "Brabrand",
    hostId: "m3",
    communityId: "c1",
    spots: 8,
    attendeeIds: ["m1", "m6", "m5"],
    interests: ["Cooking"],
  },
  {
    id: "p8",
    joinMode: "approval",
    setting: "outdoor",
    distanceKm: 9.5,
    photo: require("@/assets/communities/photos/plans/p8.jpg"),
    title: "Mols Bjerge day hike",
    about: "A full day on the Mols Bjerge trail. We share cars from the city and bring our own lunch.",
    startsAt: inDays(12, 8, 0),
    place: "Mols Bjerge visitor centre",
    neighbourhood: "Marselisborg",
    hostId: "m4",
    communityId: "c3",
    spots: 12,
    attendeeIds: ["m6", "m2", "m7", "m4"],
    interests: ["Hiking"],
  },
  {
    id: "p11",
    joinMode: "open",
    setting: "outdoor",
    distanceKm: 6.8,
    photo: require("@/assets/communities/photos/plans/p11.jpg"),
    title: "Evening loop around Brabrand Lake",
    about: "A flat 10 km around the lake after lectures. We finish with hot chocolate at the rowing club.",
    startsAt: inDays(15, 17, 0),
    place: "Brabrand Rostadion",
    neighbourhood: "Brabrand",
    hostId: "m2",
    communityId: "c3",
    spots: 14,
    attendeeIds: ["m4", "m7"],
    interestedIds: ["m3"],
    interests: ["Hiking"],
  },
  {
    id: "p12",
    joinMode: "open",
    setting: "outdoor",
    distanceKm: 4.2,
    photo: require("@/assets/communities/photos/plans/p12.jpg"),
    title: "Photo walk in Riis Skov",
    about: "A slow walk through the beech forest down to the bay, stopping wherever the light is good.",
    startsAt: inDays(19, 10, 0),
    place: "Riis Skov, main entrance",
    neighbourhood: "Risskov",
    hostId: "m6",
    communityId: "c3",
    spots: 10,
    attendeeIds: ["m6", "m1", "m3"],
    interests: ["Photography", "Hiking"],
  },
  {
    id: "p9",
    joinMode: "open",
    setting: "outdoor",
    distanceKm: 3.1,
    photo: require("@/assets/communities/photos/plans/p9.jpg"),
    title: "Sunrise walk at Ballehage",
    about: "An early loop along the beach before lectures.",
    startsAt: inDays(-9, 6, 30),
    place: "Ballehage Strand",
    neighbourhood: "Marselisborg",
    hostId: "m4",
    communityId: "c3",
    spots: 10,
    attendeeIds: ["m1", "m4", "m6", "m2", "m7"],
    interests: ["Hiking", "Photography"],
    recurring: true,
  },
  {
    id: "p10",
    joinMode: "open",
    setting: "indoor",
    distanceKm: 2.2,
    photo: require("@/assets/communities/photos/plans/p10.jpg"),
    title: "Welcome dinner",
    about: "A long table for everyone who arrived this month.",
    startsAt: inDays(-6, 18, 0),
    place: "Stakladen",
    neighbourhood: "Universitetsparken",
    hostId: "m4",
    communityId: "c1",
    spots: 40,
    attendeeIds: ["m3", "m5", "m6", "m2"],
    interests: ["Cooking"],
  },
  {
    id: "p13",
    joinMode: "open",
    setting: "indoor",
    distanceKm: 0.6,
    photo: require("@/assets/plans/p13.jpg"),
    title: "Card games & hot chocolate",
    about: "A few easy card games and something warm to drink at the big table in the back. We warm up with Uno and Hearts, then play whatever the table votes for, and I bring spare decks so you don’t have to. You don’t need to know any rules: we explain every game before the first round, and nobody keeps score for long. Come alone, leave knowing the table. Fair warning: whoever loses the last round wears the marshmallow crown until closing. Newcomers are always welcome :)",
    startsAt: tonight(),
    place: "Løve’s Bog- og VinCafé",
    neighbourhood: "Latin Quarter",
    hostId: "m7",
    spots: 6,
    attendeeIds: ["m7", "m3", "m6"],
    interests: ["Board games", "Coffee"],
  },
  {
    id: "p14",
    joinMode: "approval",
    setting: "indoor",
    distanceKm: 3.4,
    photo: require("@/assets/plans/p14.jpg"),
    title: "Sourdough starter swap",
    about: "Bring a jar, take a jar. I’ll show how I feed my starter, what it should smell like and how to rescue one you forgot in the fridge. Then we shape and bake one loaf together and eat it warm with butter. If you don’t have a starter yet, bring an empty jar and you’ll go home with some of mine.",
    startsAt: inDays(1, 16, 0),
    place: "Aiko’s kitchen",
    neighbourhood: "Trøjborg",
    hostId: "m3",
    spots: 4,
    attendeeIds: ["m3", "m6", "m2", "m5"],
    interests: ["Cooking"],
  },
  {
    id: "p16",
    joinMode: "open",
    setting: "outdoor",
    distanceKm: 3.8,
    price: 40,
    photo: require("@/assets/plans/p16.jpg"),
    title: "Sea dip & sauna at Den Permanente",
    about: "A quick dip off the old bathing pier, then the sauna until we can feel our toes again. Two or three rounds is the usual, with tea from a flask in between. Bring a towel, swimwear and something warm for afterwards; first-timers go in at their own pace and nobody counts seconds. The fee is for the sauna.",
    startsAt: inDays(2, 7, 0),
    place: "Den Permanente",
    neighbourhood: "Risskov",
    hostId: "m2",
    spots: 6,
    attendeeIds: ["m2", "m4", "m6"],
    interests: ["Sea swimming"],
  },
  {
    id: "p15",
    joinMode: "approval",
    setting: "indoor",
    distanceKm: 1.3,
    price: 90,
    title: "Live jazz at Atlas",
    about: "A small group for this week’s concert at Atlas, with seats close enough to see the hands on the double bass. We meet in the foyer twenty minutes before for a drink and stay for a chat after the last set. I book the tickets once I know who is coming, so the price is simply your ticket.",
    startsAt: inDays(3, 20, 0),
    place: "Atlas",
    neighbourhood: "Midtbyen",
    hostId: "m2",
    spots: 6,
    attendeeIds: ["m2", "m5"],
    interestedIds: ["m6", "m9"],
    interests: ["Live music"],
  },
];

/** The current member's friends in demo mode, for "friends going". */
export const friendIds: string[] = ["m6", "m3"];

/** Demo activity. People who are not members of a community see its public announcements only. */
export const posts: CommunityPost[] = [
  {
    id: "po1",
    communityId: "c3",
    authorId: "m4",
    kind: "announcement",
    public: true,
    text: "Today was something else! I’m so proud of you all.",
    tag: "#summitday",
    photo: require("@/assets/communities/photos/posts/po1.jpg"),
    views: 128,
    postedAt: inDays(-1, 19),
  },
  {
    id: "po2",
    communityId: "c1",
    authorId: "m4",
    kind: "announcement",
    public: true,
    text: "Welcome week starts Monday. Come and say hi at the info desk in Stakladen.",
    tag: "#welcomeweek",
    pinned: true,
    photo: require("@/assets/communities/photos/posts/po2.jpg"),
    views: 342,
    postedAt: inDays(-2, 12),
  },
  {
    id: "po3",
    communityId: "c2",
    authorId: "m2",
    kind: "announcement",
    public: true,
    text: "From next week we meet at La Cabra on Graven. Same time, better coffee.",
    tag: "#newplace",
    photo: require("@/assets/communities/photos/posts/po3.jpg"),
    views: 57,
    postedAt: inDays(-3, 9),
  },
  {
    id: "po4",
    communityId: "c2",
    authorId: "m3",
    kind: "memberPost",
    public: false,
    text: "Does anyone want to practise Japanese before Tuesday?",
    views: 23,
    postedAt: inDays(-1, 16),
  },
  {
    id: "po5",
    communityId: "c4",
    authorId: "m7",
    kind: "announcement",
    public: true,
    text: "The Catan tables filled up fast, so we’ve added a fourth for Thursday.",
    tag: "#gamenight",
    photo: require("@/assets/communities/photos/posts/po5.jpg"),
    views: 41,
    postedAt: inDays(-1, 10),
  },
  {
    id: "po6",
    communityId: "c6",
    authorId: "m6",
    kind: "memberPost",
    public: false,
    text: "Vote for next month’s film in the chat.",
    views: 18,
    postedAt: inDays(-2, 20),
  },
  {
    id: "po7",
    communityId: "c1",
    authorId: "m2",
    kind: "announcement",
    public: true,
    text: "New in town? Join Saturday’s city walk for new exchange students. We start at the Cathedral, wander through the Latin Quarter and finish by the harbour with a hot chocolate.",
    tag: "#citywalk",
    photo: require("@/assets/communities/photos/posts/po7.jpg"),
    views: 96,
    postedAt: inDays(-1, 17),
  },
  {
    id: "po8",
    communityId: "c1",
    authorId: "m10",
    kind: "announcement",
    public: true,
    text: "Thirty dishes from nineteen countries at Thursday’s international dinner. Thank you for cooking, sharing and doing the washing-up.",
    tag: "#potluck",
    photo: require("@/assets/communities/photos/posts/po8.jpg"),
    views: 214,
    postedAt: inDays(-4, 21),
  },
  {
    id: "po9",
    communityId: "c1",
    authorId: "m4",
    kind: "announcement",
    public: true,
    text: "Buddy sign-up is open until Friday. We pair every new student with someone who has already done a semester here.",
    tag: "#buddy",
    photo: require("@/assets/communities/photos/posts/po9.jpg"),
    views: 187,
    postedAt: inDays(-6, 10),
  },
  {
    id: "po10",
    communityId: "c1",
    authorId: "m2",
    kind: "announcement",
    public: true,
    text: "Still without a bike? We’re going to the second-hand bike market at Godsbanen on Sunday morning. Come along and we’ll help you pick one.",
    tag: "#bikes",
    photo: require("@/assets/communities/photos/posts/po10.jpg"),
    views: 156,
    postedAt: inDays(-8, 15),
  },
  {
    id: "po11",
    communityId: "c1",
    authorId: "m4",
    kind: "announcement",
    public: true,
    text: "Bonfire at Den Permanente last night: guitars, snobrød and a brave few in the sea. Same again next month?",
    tag: "#bonfire",
    photo: require("@/assets/communities/photos/posts/po11.jpg"),
    views: 203,
    postedAt: inDays(-10, 11),
  },
  {
    id: "po12",
    communityId: "c1",
    authorId: "m4",
    kind: "announcement",
    public: true,
    pinned: true,
    text: "How we do things here: come as you are, speak whichever language you can, and say hello to anyone standing on their own.",
    tag: "#housekeeping",
    views: 388,
    postedAt: inDays(-45, 18),
  },
  {
    id: "po13",
    communityId: "c1",
    authorId: "m3",
    kind: "memberPost",
    public: false,
    text: "Is anyone else taking the Danish evening class at Lærdansk? I’d love someone to walk there with.",
    views: 64,
    postedAt: inDays(-5, 19),
  },
  {
    id: "po14",
    communityId: "c1",
    authorId: "m11",
    kind: "memberPost",
    public: false,
    text: "I have a spare desk lamp and a duvet to give away before I move rooms. Message me if you need either.",
    views: 47,
    postedAt: inDays(-38, 14),
  },
];
