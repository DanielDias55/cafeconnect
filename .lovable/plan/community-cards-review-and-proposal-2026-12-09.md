# Community cards: review and proposal

Scope: the cards on the Communities page only. No redesign, no community detail page. Nothing is built until you approve.

The card's job: help someone decide whether a community is worth opening, not describe it in full.

## 1. What is on a card today (existing)

Photo area

- One community photo (tall, same shape on every phone)
- Status labels, top left (for example "Open to join", "Recurring plans", "New!")
- Share button and Save button, top right
- Four photo dots, bottom centre (only one photo exists per community so far)

Text area

- Tags and hashtags (for example "Students", "#erasmus")
- Community name
- Member count ("128 members")
- Description (shown in full, any length)
- Match reason ("Matches your interest in Outdoors"), only on "Communities for you"

Not on the card: member avatars. The current design has none, so there is nothing to tap there.

Nothing on the card responds to taps today; every part is drawn as a plain, non-interactive element.

## 2. Proposed tap behaviour (needs approval)


| Element                                         | Proposed behaviour                                                                                                                                                                                                                                    |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card (photo, name, text)                        | Opens the community's page. That page is not built yet, so until then the card either stays non-tappable or shows a brief "Coming soon" note (decision A).                                                                                            |
| Save                                            | Switches between saved and not saved straight away: the bookmark fills in, with a short "Saved" note offering Undo. Saved communities are remembered on the phone. The bookmark at the top of the page would later list them (not part of this work). |
| Share                                           | Opens the phone's share menu with the community's name and a short line of text. There is no real link to share yet (decision B).                                                                                                                     |
| Photo dots                                      | Swipe sideways through photos. Needs more than one photo per community; with one photo the dots should be hidden rather than promise more (decision C).                                                                                               |
| Status labels, tags, member count, match reason | Not tappable. They are information, and tappable labels inside a tappable card cause mis-taps.                                                                                                                                                        |


Each tappable part gets a comfortable touch size and a pressed look, without changing how the card looks at rest.

## 3. Missing information and states

Already known for every community but not shown on the card:

- Whether it is first-timer or beginner friendly
- Whether it is free
- Distance and neighbourhood
- How often it meets and how much commitment it expects
- Language

Not known yet (would need new demo content):

- Membership status: joined, request pending, or not a member
- The next upcoming activity for most communities
- Whether the person has saved it

Missing states:

- Saved / not saved
- Joined ("Member" label)
- Pressed feedback
- A long description pushing the card very tall
- A community without a photo (today an empty grey area)
- A long name or many tags

## 4. Recommendations (mine, each needs a yes or no)

Kept deliberately few, so the card stays an invitation rather than a summary.

1. One "Upcoming Plan" line under the member count, for example "Next: Sunday walk · Sat 10:00". The clearest sign a community is alive, and the most useful thing for deciding to open it. Hidden when nothing is planned. answer: correct, but the plan should be a small section within the community card frame. It should have an icon image.
2. One reassurance label for newcomers among the status labels: "First-timer friendly" where the organiser says so. At most two status labels per card, so the photo stays clear.
3. A short facts line beside the member count: "128 members · 1.2 km · Free". Three facts at most. answer: every short fact is an independant piece of info and should not be divided simply by a dot by instead make it it's own little box with a little Icon that resembles it and that has the same asthetic as the label icons.
4. Description limited to three lines, ending in "…". The rest belongs on the community's page.
5. A "Member" label on communities the person has joined and that is visibly unique, replacing "Open to join".
6. Hide the photo dots when there is only one photo.
7. A calm placeholder (soft tone with the community's topic icon) when a community has no photo.

Not recommended for the card: member avatars, organiser details, full schedule, accessibility details, a Join button. They belong on the community's page.

## 5. Different screen sizes

- Small phones: the card stays full width with the same side margins. The photo keeps its shape, so it gets a little shorter. Name wraps to two lines at most; tags wrap onto a second row.
- Large phones: same layout, slightly larger photo.
- Tablets and landscape: cards sit in two columns instead of one very large card, each keeping the phone proportions (decision D). Today a tablet shows a single centred column.
- Larger text set on the phone: text grows and the card grows taller with it; nothing is cut off except the three-line description.
- Light and dark: unchanged; everything over the photo keeps its fixed light and dark colours.

## 6. Decisions needing your approval

- A. Card tap before the community page exists: leave it non-tappable, or show "Coming soon"? answer: leave it non-tappable for now
- B. Share: build it now with text only, or wait until communities have real links? answer: wait.
- C. Photos: hide the dots for now, or add more demo photos per community so swiping works? answer: add more demo photos and a mock video or thumbnail
- D. Tablets: two columns, or keep the single centred column? answer: single
- E. Which of recommendations 1 to 7 to include. answer: changed have been applied and you can proceed with the recommendations.
- F. Save: build it now (remembered on the phone), or wait? answer: wait.

## Technical details

- Card parts stay in `expo/components/app/communities/CommunityCard.tsx`; pressables only for approved behaviours.
- Saved communities: a small store in `expo/lib/` kept on the device, with a tested pure toggle rule.
- Next activity: a pure, tested function picking the earliest upcoming plan for a community from the demo plans.
- New demo fields (membership status, extra photos, plans for more communities) go in `expo/data/demo.ts` and would be made-up content.
- Two-column layout would use the existing column helper in `expo/lib/layout.ts`.