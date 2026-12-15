import { PageShell } from "@/components/app/PageShell";
import { exploreEnding } from "@/lib/pageEndings";

export default function ExploreScreen() {
  return <PageShell tab="index" ending={{ icon: "star", text: exploreEnding }} />;
}
