import type { ReactNode } from "react";

/** A phone shows its own status bar; only Quick view draws one. */
export function PreviewStatusBar({ children }: { children: ReactNode }) {
  return children;
}
