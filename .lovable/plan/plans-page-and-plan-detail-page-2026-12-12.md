# Plans page and plan detail page

Both are built together: finding a plan, opening it, and joining it. Your wireframes and filter sketch set the content and order; the look follows the Communities pages (same cards, type scale, colours, pop-ups and top notifications).

## 1. Plans main page

Top to bottom:

```text
Aarhus                                  [saved] [+]
Upcoming plans
[ Search plans, places, activities, friends…  ] [filter]
[Today] [This week] [Free to join] [Recommended] [Near me]
[ Upcoming | My plans ]
Today
  plan card (with picture)
Tomorrow
  plan card (text-only)
Sat 19 Dec
  plan card …
        That's what's on the calendar this time.
        Got an idea of your own? Host a plan
```

- Header: city name and "Upcoming plans"; on the right the Saved plans bookmark and the Host a plan plus icon. Both icons are drawn only and do nothing yet.
- Search field with your wording. It searches plan titles, places, neighbourhoods, activity topics, community names, host names and the names of friends who are going.
- Quick filter row: Today, This week, Free to join, Recommended, Near me. Each switches on and off; a chosen one takes the warm terracotta tint, as on Communities.
- Filter button opens a slide-up panel with the blurred page behind it, like the Communities one, with a live "Show N plans" button, Clear all, and a count on the filter icon.
- Upcoming / My plans switch, in the style of the Communities one. My plans lists plans you joined, asked to join or marked Interested.
- The list is grouped by day (Today, Tomorrow, then the date), soonest first.
- No results: a short message with a button to clear the search and filters.
- The page keeps its approved closing line. "Host a plan" stays non-tappable.

### Filter panel sections


| Section       | Choices                                                        |
| ------------- | -------------------------------------------------------------- |
| Activity type | the plan topics (Coffee, Board games, Hiking, Movies …)        |
| Date          | Today, Tomorrow, This week, This weekend, Next week            |
| Location      | Near me within 2 km, 5 km or 10 km (chosen here), Anywhere in Aarhus, plus neighbourhoods |
| Joining       | Open to join, Host approves                                    |
| Organiser     | Community plans, Individual plans                              |
| Group size    | Small (1–4), Medium (5–10), Large (10+)                         |
| Friends going | on / off                                                       |
| Cost          | Free, Paid                                                     |
| Setting       | Indoor, Outdoor                                                |


Same logic as Communities: any-of inside a section, all sections must hold, and it works together with the search field and the quick row. Choices apply only on "Show N plans".

## 2. Plan cards

Both kinds open the plan's page when tapped.

- With a picture: wide photo with the day badge in its corner; organiser row (community name for a community plan, "Hosted by {name}" for an individual one); topic pills; title; day and time; place; two-line description; footer with up to four attendee pictures and "+", spots left, and cost ("Free" or the price).
- Text-only (plan without a picture): no empty picture area. A date block on the left (weekday, day number, month) beside the same content.
- A small "Host approves" label when joining needs approval, and "N friends going" when that applies.

The existing plan card on community pages stays as it is (no community name there) and becomes tappable, opening the same plan page.

## 3. Plan detail page (one page, two layouts)

Shared by both kinds:

- Photo area with Back fixed at the top left and Save and Share at the top right; swipe dots when there are several photos. A plan without a picture gets a calm date header instead.
- Topic pills, title, and the organiser to the right of the title.
- Day and time, and the place. I add these to individual plans too, which the wireframe left out, so people know when and where.
- Description.
- Who is going: attendee pictures and "N friends going".
- Chat button ("Go to chat" on individual plans, "View chat" on community plans): shows the top notification "Plan discussion coming soon".
- Bottom bar: Interested and Join; cost on the left ("Free" or the price).
- A closing line at the bottom of the page, signed by the host.

Community plans add:

- A "Community plan" label, and the community's name and logo as the organiser, opening the community's page.
- A compact "Your host" section: the community with its numbers (plans, members, attendees), a short row of its photos, and Follow and Message host buttons. It links to the community page instead of repeating it.

Individual plans show the host's picture and first name as the organiser.

### Joining

- Open plans: Join opens a confirmation pop-up with the slide track; a full slide joins and shows a "You're in" notification. The button becomes "Leave plan".
- Host-approved plans: Join reads "Request to join" and uses the same pop-up and "Request sent" notification as communities; the button becomes "Withdraw request".
- Leaving or withdrawing asks first in the button-only pop-up, as on communities.
- A full plan shows "Plan is full" and cannot be joined.
- Interested is a simple on/off with no pop-up. Save adds the plan to saved and shows a notification; saved becomes "Unsave".

### Not working yet, and shown as such

Each of these carries a small "Soon" mark or a quieter, dashed look, and its accessibility label says it is coming soon, so nothing unfinished looks operational.

Saved plans and Host a plan icons, "Host a plan" link, Follow, Message host, the "[Show]" map link next to the address, and the chat itself. Nothing is paid for in the app: a price is only shown.

## 4. Demo content

- The ten existing demo plans gain: cost (most free, a few with a price in kroner), open or host-approved joining, indoor or outdoor, and distance.
- A few more plans so every filter has results, including individual plans with and without a picture, and one full plan. New plans get their own generated pictures.
- A short list of the current member's friends, so "friends going" has something to show.
- "Recommended" means the plan shares a topic with your interests.

## Decisions confirmed by you (2026-12-12)

1. Keep the Upcoming / My plans switch and the date-grouped feed.
2. Interested and Save stay separate actions.
3. Group size: Small (1–4), Medium (5–10), Large (10+).
4. Near me distance is configurable: 2 km, 5 km or 10 km.
5. The community host section stays compact and does not duplicate the Community page.
6. Unfinished functionality is clearly marked as unfinished.
7. The approved light design comes first; existing CaféConnect components and tokens are reused. Plans differs from Communities through activity content, date hierarchy and card layouts, not a new visual system.
8. The Communities page is not changed, except where a shared component is reused without altering its look.
9. After building: a change report listing additions, adjustments and deviations.

## Technical details

- Routes: rebuild `expo/app/(tabs)/plans.tsx` (FlatList owns scrolling, `KeyboardAvoidingView` outermost); new `expo/app/plan/[id].tsx`, `plan-filters.tsx`, `plan-join.tsx`, `plan-undo.tsx`, registered in the root Stack as unanimated `transparentModal`s where they are pop-ups.
- Rules as pure tested functions: `expo/lib/planFilters.ts` (matching, quick filters, counts, active choices, clear), `planSearch.ts` (applied-state store), `planCards.ts` (day grouping, spots left, cost label, friends going, recommended), `planParticipation.ts` (join, request, leave, withdraw, interested, save; reactive store), `planDetail.ts` (join mode wording, full state). Tests with `bun test`, expected values from this plan.
- Upcoming cutoff and ordering shared with `expo/lib/communityCards.ts` (`upcomingPlan`, `splitPlans`) so the three places agree.
- Components in `expo/components/app/plans/`: `PlansHeader`, `QuickFilters`, `PlanFeedCard` (picture and text-only variants), `DateBlock`, `PlanActions`, `OrganiserBlock`, `HostSection`. Reuse `FilterPanel`, `FilterControls`, `ViewToggle`, `Pill`, `CardIcon`, `FigmaIcon`, `CardMedia`, `Avatar`, `FactLine`, `SlideToConfirm`, `PageEnding`, `TopBanner`.
- `Plan` in `expo/data/demo.ts` gains `price?`, `joinMode`, `setting`, `distanceKm`, `extraPhotos?`; new `friendIds`. Pictures under `expo/assets/plans/`, one file per plan.
- New banners in `expo/lib/banner.ts`: joined, left, plan saved, plan unsaved, discussion coming soon; plan ending in `expo/lib/pageEndings.ts`.
- Back, Save and Share over the photo use fixed `paper`/`charcoal` and `useStatusBarTone("onPhoto")`; the bottom bar reserves its measured height and is positioned inline.
- Checked in Quick view at 390x844 in light and dark, with contrast checks on new text.
- `AGENTS.md` rules added for the plans folder.
