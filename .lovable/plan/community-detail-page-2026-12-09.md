# Community Detail Page

The Figma frame is used for content, order and functionality only. Every visual comes from the approved Communities page: off-white page, white cards, terracotta accent, Plus Jakarta Sans and the approved type scale.

## 1. Page structure, top to bottom

All sections below come from the Figma frame unless marked "Proposed".


| #   | Section          | Content                                                                                                                                                          | Interaction                                                                            |
| --- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1   | Photo area       | Swipeable photos with dots; Back (left) and More (right)                                                                                                         | Swipe photos; Back returns to Communities; More opens a small menu (decision C)        |
| 2   | Status label     | "Open to join" (or "Member" once joined)                                                                                                                         | None                                                                                   |
| 3   | Title row        | Community name; organiser avatar and first name on the right                                                                                                     | None for now                                                                           |
| 4   | Key facts        | Members, location, who it is for ("For students")                                                                                                                | None                                                                                   |
| 5   | Description      | Full text, not shortened as on the card                                                                                                                          | None                                                                                   |
| 6   | Tags             | Outdoor, Social, #introverts                                                                                                                                     | None                                                                                   |
| 7   | Actions          | Join (main button), Save, Share                                                                                                                                  | Join: decision A. Save and Share: decision B                                           |
| 8   | Plans            | Heading, "Upcoming" switch, "View all"; side-scrolling plan cards with title, day and time, number attending with avatars, photo, tags (Recurring, Social, Food) | Scroll sideways; switch between Upcoming and Past; card tap and "View all": decision D |
| 9   | Stay in the loop | Bell, short text, on/off switch for new-plan notices                                                                                                             | Switch turns on and off (demo only, no real notifications yet)                         |
| 10  | Members          | Heading, "View all", row of avatars with first names, "12 members", note "Join the community to unlock the chat"                                                 | Row scrolls sideways; "View all": decision E                                           |
| 11  | Activity         | Heading, "View all"; a post with author, "New announcement", photo with hashtag, caption, "Yesterday", and a three-dot menu                                      | Decision F                                                                             |


Adjustments needed to match rules you already approved:

- Key facts become the two small boxes with line icons used on the cards (members, location), plus a third "For students" box, instead of the dot-separated line in Figma.
- Location reads "Hidden until accepted" before joining and the neighbourhood after, instead of "Aarhus, Denmark".
- No price or "Free" label anywhere on the page.
- Back and More sit over the photo as in Figma. This is an exception to the card rule "only status labels and dots over the photo"; they sit in the top corners, clear of the swipe area.
- The Figma Share icon (the triangle) is replaced by the approved tray-and-arrow Share icon.
- Headings 20, name 26, body 16, supporting 14–15, tags 13, as on the Communities page.

## 2. Existing parts reused

- Photo swiper with dots, video label and topic placeholder (from the cards)
- Status labels and tags
- Fact boxes with line icons
- Share and Save buttons from the card footer
- Selected terracotta tint for "on" states (Saved, Joined)
- Section heading with trailing link ("Explore all" style) for Plans, Members and Activity
- Upcoming Plan thumbnail and date style from the card
- Type scale, colours, icons and the bottom bar behaviour of pushed screens

## 3. New parts

- Top bar over the photo (Back, More)
- Organiser avatar with name
- Main Join button (charcoal with off-white text, the approved emphasis style) and its Joined / Requested states
- Plan card for the side-scrolling row
- "Stay in the loop" card with a switch
- Members row with avatars and unlock note
- Activity post card
- Upcoming / Past switch

Avatars use initials on a soft tint unless you supply photos.

## 4. Missing details and proposed improvements

Missing in Figma (needed for a complete page):

- What Join does, and how the page looks after joining
- What the More and three-dot menus contain
- Empty states: no upcoming plans, no activity yet
- The member view: chat is "unlocked" but no chat exists in the app
- Where "View all" leads for Plans, Members and Activity

Proposed (only built if you approve):

1. Community cards on the Communities page become tappable and open their respective page. Each community shares the same structure though the content will be different for each one.
2. Join stays reachable while scrolling: a slim Join bar appears at the bottom once the main button scrolls out of view. Also for 'Save'
3. After joining: the label turns to "Member", location is revealed, the unlock note disappears, and the community moves to "My communities".
4. First-timer reassurance line under the description when the organiser marked the community first-timer friendly.
5. Non-members see only public announcements in Activity.
6. "Stay in the loop" is shown only to members and people who saved the community; others see it after joining.

## 5. Decisions needing your approval

- A. Join: joins immediately (recommended for "Open to join" communities), or sends a request that shows "Requested" until accepted. Your "Hidden until accepted" wording suggests a request step exists for some communities. answer: every community needs to accept a request. 'Open to join' simply means there are no formal requirements from interested users.
- B. Save and Share: make them work now on this page and on the cards (Save toggles and is remembered while the app is open; Share opens the phone's share sheet), or keep them as visuals. answer: yes
- C. More menu contents: proposed "Share", "Report community" and, for members, "Leave community". Or leave it as a visual for now. answer: make sure the 'share' doesn't overlap. and report should only be an icons, not the text.
- D. Plans: plan cards and "View all" stay non-tappable until the Plans page is designed (recommended), or "View all" opens a simple list. answer: remain non-tappable
- E. Members "View all": non-tappable for now (recommended), or a simple full list of first names and avatars. answer: non-tappable for now
- F. Activity: show the latest post only with "View all" inactive (recommended), and leave the three-dot menu as a visual. answer: yes
- G. Which of proposals 1–6 in section 4 to include.

Without other instructions, the recommended choices are built and proposals 1, 3 and 5 are included; 2, 4 and 6 are left out.

## Technical details

- New pushed route `expo/app/community/[id].tsx`, registered in the root Stack; its parts in `expo/components/app/community-detail/`.
- Membership and saved state: pure rules in `expo/lib/` with `bun test` coverage, plus a small in-memory store, so Discover / My communities and the detail page agree.
- Demo data added to `expo/data/demo.ts`: activity posts, plan photos, a recurring flag and tags on plans, an audience label per community. New demo photos bundled under `expo/assets/community-detail/`.
- Text through the `type.*` tokens in `expo/lib/typography.ts`; colours from existing theme entries; containers use `min-h-*`.
- Checked in Quick view in light and dark at 360 and 390 wide, then on the phone simulator.