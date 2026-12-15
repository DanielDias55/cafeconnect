import { Image } from "expo-image";
import { useRef, useState } from "react";
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View, type ViewInstance } from "react-native";
import type { Community } from "@/data/demo";
import { useThemeColors } from "@/lib/theme";
import { type } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { CardIcon } from "./CardIcon";
import { FigmaIcon } from "./FigmaIcon";
import { topicIcon } from "./topicIcons";
import { useMouseSwipe } from "./useMouseSwipe";

/** Native paged photos, with a clearly labelled non-playing demo video thumbnail. */
/** What the photo swiper needs: a community, or a plan given in the same shape. */
export type MediaOwner = Pick<Community, "id" | "name" | "photo" | "extraPhotos" | "videoThumbnail" | "areas">;

export function CardMedia({ community, onPress }: { community: MediaOwner; onPress?: () => void }) {
  const colors = useThemeColors();
  const scroll = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const media = [
    ...(community.photo === undefined ? [] : [{ source: community.photo, video: false }]),
    ...(community.extraPhotos ?? []).map((source) => ({ source, video: false })),
    ...(community.videoThumbnail === undefined ? [] : [{ source: community.videoThumbnail, video: true }]),
  ];
  // Fingers page the photos natively; in Quick view a mouse drag pages them one at a time.
  const frame = useRef<ViewInstance>(null);
  const dragged = useMouseSwipe(frame, (step) => {
    const next = Math.min(media.length - 1, Math.max(0, index + step));
    scroll.current?.scrollTo({ x: next * width, animated: true });
  });
  return <View ref={frame} style={StyleSheet.absoluteFill} onLayout={({ nativeEvent }) => {
    const next = nativeEvent.layout.width;
    if (next !== width) { setWidth(next); scroll.current?.scrollTo({ x: index * next, animated: false }); }
  }}>
    {media.length === 0 ? <View className="flex-1 items-center justify-center gap-3">
      <FigmaIcon name={topicIcon[community.areas[0] ?? "Social"]} width={56} />
      <Text className={type.supporting} style={{ color: colors.lowMuted }}>Community photo coming soon</Text>
    </View> : <ScrollView ref={scroll} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
      testID={`media-${community.id}`} onScroll={({ nativeEvent }) => {
        if (width > 0) setIndex(Math.min(media.length - 1, Math.max(0, Math.round(nativeEvent.contentOffset.x / width))));
      }} scrollEventThrottle={16}>
      {width > 0 ? media.map((item, i) => <Pressable key={i} disabled={onPress === undefined} accessibilityRole={onPress ? "button" : undefined}
        accessibilityLabel={onPress ? `Open ${community.name}` : undefined} onPress={() => { if (!dragged.current) onPress?.(); }} style={{ width, height: "100%" }}>
        <Image source={item.source} style={StyleSheet.absoluteFill} contentFit="cover"
          accessibilityLabel={`${community.name}, ${item.video ? "demo video thumbnail" : `photo ${i + 1}`}`} />
        {item.video ? <View className="absolute bottom-[64px] left-4 right-4 items-center gap-2">
          <View className="h-[52px] w-[52px] items-center justify-center rounded-full bg-paper"><CardIcon name="play" size={28} onPhoto /></View>
          <Text className="rounded-full bg-charcoal px-3 py-1 font-jakarta-medium text-[13px] leading-[18px] text-paper">Video preview · Demo thumbnail</Text>
        </View> : null}
      </Pressable>) : null}
    </ScrollView>}
    {media.length > 1 ? <View className="absolute bottom-1 left-0 right-0 items-center" pointerEvents="box-none">
      <View className="flex-row rounded-full bg-charcoal/40">
        {media.map((item, i) => <Pressable key={i} accessibilityRole="button"
          accessibilityLabel={`Show ${item.video ? "video thumbnail" : `photo ${i + 1}`} of ${community.name}`}
          accessibilityState={{ selected: index === i }} testID={`media-${community.id}-${i}`}
          onPress={() => scroll.current?.scrollTo({ x: i * width, animated: true })}
          className="h-[44px] w-[44px] items-center justify-center active:opacity-60">
          <View testID={`dot-${community.id}-${i}`} className={cn("h-[6px] rounded-full", index === i ? "w-4 bg-paper" : "w-[6px] bg-paper/55")} />
        </Pressable>)}
      </View>
    </View> : null}
  </View>;
}
