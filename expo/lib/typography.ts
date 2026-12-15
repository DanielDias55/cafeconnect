/**
 * The app's text styles, one per role: family, size and line height together (Plus Jakarta Sans).
 * Colour is set where the text is used. Sizes are in points and follow the member's system text size.
 * Written out in full so Tailwind finds every class.
 */
export const type = {
  /** The name of a main page. */
  pageTitle: "font-jakarta-semibold text-[26px] leading-[32px] tracking-[-0.3px]",
  /** A heading above a group of content on a page. */
  sectionHeading: "font-jakarta-semibold text-[20px] leading-[26px] tracking-[-0.3px]",
  /** The name on a card, and the title of an empty or no-results message. */
  cardTitle: "font-jakarta-semibold text-[18px] leading-[24px]",
  /** Reading text: descriptions and typed text. */
  body: "font-jakarta text-[16px] leading-[24px]",
  /** Text that explains or accompanies something larger. */
  supporting: "font-jakarta text-[15px] leading-[22px]",
  /** A supporting line that names something, such as an activity. */
  supportingStrong: "font-jakarta-medium text-[15px] leading-[22px]",
  /** The quietest reading text: dates and counts. */
  meta: "font-jakarta text-[14px] leading-[20px]",
  /** Filter buttons, fact boxes, links and small actions. */
  chip: "font-jakarta-medium text-[14px] leading-[20px]",
  /** The label of a filled button. */
  action: "font-jakarta-semibold text-[15px] leading-[22px]",
  /** Tags, status labels and counts in a small shape. */
  badge: "font-jakarta-medium text-[13px] leading-[18px]",
} as const;

/** Bottom bar labels; a style object because the bars are not styled with classes. */
export const tabLabel = { fontFamily: "PlusJakartaSans_500Medium", fontSize: 12, lineHeight: 16 } as const;
