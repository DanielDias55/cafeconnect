import type { InterestArea } from "@/lib/communityFilters";

import type { CommunityIconName } from "./icons";

/** The icon of each topic, shared by the quick buttons on the page and the "Explore topics" panel. */
export const topicIcon: Record<InterestArea, CommunityIconName> = {
  Social: "cup",
  Outdoors: "outdoors",
  Sports: "sports",
  "Arts & Culture": "edit",
  Music: "headphone",
  "Food & Cooking": "food",
  Gaming: "gaming",
  Books: "books",
  Volunteering: "star",
  Technology: "technology",
  Wellness: "wellness",
  Sustainability: "sustainability",
  Travel: "travel",
};
