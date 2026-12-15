import { useRouter } from "expo-router";
import { Pressable, Share, Text, View } from "react-native";

import { type Community, currentMemberId } from "@/data/demo";
import { banner, communitySaved, sharingUnavailable } from "@/lib/banner";
import { invitesNotices, joinLabel, joinStatus, saveLabel } from "@/lib/communityDetail";
import { communityMembership, useCommunityMembership } from "@/lib/communityMembership";
import { tick } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { CardIcon } from "./CardIcon";
import { FigmaIcon } from "./FigmaIcon";

const shape = "min-h-[44px] flex-row items-center justify-center gap-2 rounded-[12px] border-[1px] px-3 active:opacity-70";

/** Opens the phone's share sheet for a community; says so where sharing is not available. */
export async function shareCommunity(community: Community) {
  try {
    await Share.share({ message: `${community.name}, a community in Aarhus on CaféConnect` });
  } catch {
    banner.show(sharingUnavailable);
  }
}

/** The Share button beside Join and Save. */
export function ShareButton({ community, testID }: { community: Community; testID?: string }) {
  const colors = useThemeColors();
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={`Share ${community.name}`} onPress={() => shareCommunity(community)}
    className={cn(shape, "flex-1")} style={{ backgroundColor: colors.lowChip, borderColor: colors.lowChip }}>
    <CardIcon name="share" size={20} />
    <Text className={type.chip} style={{ color: colors.lowBody }}>Share</Text>
  </Pressable>;
}

/** Saves a community for later, or removes it again; `compact` shows the icon alone. A new save opens the notices pop-up, then the "saved" notification; removing one opens the pop-up that asks first. */
export function SaveButton({ community, compact = false, testID }: { community: Community; compact?: boolean; testID?: string }) {
  const colors = useThemeColors();
  const router = useRouter();
  const saved = useCommunityMembership().saved.includes(community.id);
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ selected: saved }}
    accessibilityLabel={`${saveLabel(saved)} ${community.name}`}
    onPress={() => {
      tick();
      // Removing a save is asked about first: the pop-up's button removes it, not this one.
      if (saved) {
        router.push({ pathname: "/community-undo", params: { id: community.id, kind: "save" } });
        return;
      }
      const invite = invitesNotices(community.id, communityMembership.get());
      communityMembership.toggleSaved(community.id);
      // The pop-up shows the "saved" notification itself once it has left; with no pop-up it shows now.
      if (invite) router.push({ pathname: "/community-notices", params: { id: community.id } });
      else banner.show(communitySaved);
    }}
    className={cn(shape, compact ? "min-h-[48px] w-[48px] px-0" : "flex-1")}
    style={{ backgroundColor: saved ? colors.lowCard : colors.lowChip, borderColor: saved ? colors.lowOutline : colors.lowChip }}>
    {saved ? <CardIcon name="unsave" size={20} tone="ink" /> : <FigmaIcon name="saved" width={18} tone="ink" />}
    {compact ? null : <Text className={cn(type.chip, saved ? "text-ink" : undefined)} style={saved ? undefined : { color: colors.lowBody }}>{saveLabel(saved)}</Text>}
  </Pressable>;
}

/** Joining is always a request the community accepts; the button opens the pop-up that sends it, or the one that withdraws a sent request. */
export function JoinButton({ community, testID }: { community: Community; testID?: string }) {
  const colors = useThemeColors();
  const router = useRouter();
  const status = joinStatus(community, currentMemberId, useCommunityMembership());
  const tint = { backgroundColor: colors.lowSelected, borderColor: colors.lowSelectedOutline };
  if (status === "member") {
    return <View testID={testID} accessible accessibilityLabel={joinLabel.member} className="min-h-[48px] flex-1 flex-row items-center justify-center gap-2 rounded-[14px] border-[1px] px-4" style={tint}>
      <CardIcon name="check" size={20} tone="selected" />
      <Text className={type.action} style={{ color: colors.lowSelectedText }}>{joinLabel.member}</Text>
    </View>;
  }
  const requested = status === "requested";
  return <Pressable testID={testID} accessibilityRole="button"
    accessibilityLabel={requested ? `Withdraw request to join ${community.name}` : `Request to join ${community.name}`}
    onPress={() => {
      tick();
      // Nothing changes here: each pop-up asks first, and only its own control sends or withdraws the request.
      if (requested) router.push({ pathname: "/community-undo", params: { id: community.id, kind: "request" } });
      else router.push({ pathname: "/community-join", params: { id: community.id } });
    }}
    // Asking to join is the page's main step, so it takes the accent fill with a white label (the user's choice, 3.3:1); taking a request back is a quiet outlined button.
    className={cn("min-h-[48px] flex-1 flex-row items-center justify-center gap-2 rounded-[14px] border-[1px] px-4 active:opacity-80", requested ? "border-low-outline bg-low-card" : "border-brand bg-brand")}>
    <CardIcon name={requested ? "close" : "plus"} size={20} tone={requested ? "ink" : "onAccent"} />
    <Text className={cn(type.action, requested ? "text-ink" : "text-white")}>{requested ? joinLabel.requested : joinLabel.none}</Text>
  </Pressable>;
}
