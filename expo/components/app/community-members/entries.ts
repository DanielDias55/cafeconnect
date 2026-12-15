import { communities, currentMemberId, type Member, members } from "@/data/demo";
import { type MemberEntry, memberEntries } from "@/lib/communityMembers";

/** Everyone listed in a community as the Members page shows them, for the page and its filter panel alike. */
export function entriesFor(communityId: string | undefined): MemberEntry<Member>[] {
  const community = communities.find((c) => c.id === communityId);
  return community ? memberEntries(community, members, currentMemberId, Date.now()) : [];
}
