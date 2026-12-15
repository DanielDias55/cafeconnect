import type { MemberSort } from "@/lib/communityMembers";
import type { Atmosphere, CommunityType } from "@/lib/communityFilters";
import type { CommunitySort } from "@/lib/communitySort";

import type { CommunityIconName } from "./icons";

/** The icon of each Community type choice in the filter panel. */
export const communityTypeIcon: Record<CommunityType, CommunityIconName> = {
  Volunteering: "volunteer",
  Hobbies: "hobby",
  Students: "student",
  Internationals: "cultural",
  Creative: "creative",
  Languages: "language",
  Sports: "trophy",
  Wellbeing: "support",
  Networking: "networking",
  "Start-Up": "startup",
};

/** The icon of each Atmosphere choice in the filter panel. */
export const atmosphereIcon: Record<Atmosphere, CommunityIconName> = {
  "Small groups": "smallGroup",
  "Big groups": "bigGroup",
  "Relaxed & casual": "relaxed",
  "Lively & outgoing": "lively",
  "Quiet spaces": "quiet",
  Guided: "guided",
  Beginners: "beginner",
  "First-timer friendly": "firstTimer",
};

/** The icon of each order in the sort pop-up. */
export const sortIcon: Record<CommunitySort, CommunityIconName> = {
  picks: "bestMatch",
  nearest: "nearby",
  nextPlan: "soonest",
  members: "mostMembers",
};

/** The icon of each order in the Members sort pop-up. */
export const memberSortIcon: Record<MemberSort, CommunityIconName> = {
  match: "bestMatch",
  newest: "soonest",
  name: "books",
};
