# Community filters: "Explore all" panel

## What exists today

- "Explore all" is a plain label that does nothing.
- The filter icon in the search box opens a filter panel with: Location, Interests (10), More options, Meets, Group size, Language, Accessibility.
- The four quick buttons (Social, Music, Volunteering, Culture) switch one interest on and off.
- Seven demo communities, each described only by interests, distance, rhythm, language, size and a few yes/no facts. They have no community type, atmosphere or commitment level yet.

## Proposed UI and interactions

One filter panel, opened from both "Explore all" and the filter icon, replacing the current one. Two different panels would disagree with each other.

```text
+--------------------------------+
|  Communities page (blurred)    |
|                                |
+--------------------------------+  <- panel covers about 85% of the screen
|            ———                 |
|  Filter communities        ✕   |
|                                |
|  Interests                     |
|  (Outdoors) (Sports) (Music).. |
|  ----------------------------  |
|  Community type                |
|  (Hobby clubs) (Student ...)   |
|  ----------------------------  |
|  Atmosphere                    |
|  (Relaxed & casual) (Quiet..)  |
|  ----------------------------  |
|  Practical preferences         |
|   Location  ( ) Anywhere ...   |
|   Language  (English) (Danish) |
|   [x] Free to join             |
|   Commitment / Meets / Access. |
+--------------------------------+
|  Clear all    [Show 4 communities] |
+--------------------------------+
```

- Slides up from the bottom; the page behind is blurred and slightly dimmed.
- Closes with the ✕, a tap on the blurred area, or a downward drag. Closing this way discards unapplied choices (as today).
- Options are the same rounded buttons used now; chosen ones use the warm terracotta tint you approved, instead of the current dark fill.
- The apply button stays pinned at the bottom and shows the live count ("Show 4 communities"); "Clear all" empties every choice without closing.
- Applied filters appear as small removable buttons under the search box, and the filter icon shows the count (both exist already).
- No-results card: names the search text, offers to remove the most recent filter, and keeps "Clear search and filters".

## Your requirements (built as stated)

1. Interests: Outdoors, Sports, Arts & Culture, Music, Food & Cooking, Gaming, Books, Volunteering, Technology, Wellness, Sustainability, Travel.
2. Community type: Volunteer-led, Hobby clubs, Student communities, Cultural groups, Creative collectives, Language exchange, Sports clubs, Neighbourhood groups, Support circles.
3. Atmosphere: Small groups, Relaxed & casual, Quiet spaces, Lively & outgoing, Structured activities, Drop-in friendly, Beginner-friendly, First-timer friendly.
4. Practical preferences: Location, Language, Free to join, Commitment level, Meeting frequency, Accessibility.
5. Multiple selections; OR inside a category, AND between categories; works together with the search box.
6. Active filters shown and removable one by one; Apply and Clear all; a useful no-results state.
7. Social intentions stay out of the filters.
8. Demo communities get real attributes for every category; nothing is matched by keyword.

## Information organisers must provide

| Filter | How the organiser supplies it |
|---|---|
| Interests | Pick up to 3 from the fixed list |
| Community type | Pick 1 (at most 2) |
| Atmosphere | Pick up to 3; self-declared |
| Location | Usual meeting address (distance is calculated) |
| Language | Languages spoken at meetups |
| Free to join | Yes / no |
| Commitment level | One choice |
| Meeting frequency | One choice |
| Accessibility | Step-free access, low sensory; self-declared |

"Small groups" can be calculated from typical attendance rather than asked.

## My recommendations (need your yes or no)

Redundancies:
- **Small groups** (Atmosphere) repeats the current **Group size** filter. Keep "Small groups", drop Group size.
- **Quiet spaces** overlaps **Low sensory** under Accessibility. Keep both: one is a mood, the other an access need.
- **Beginner-friendly** vs **First-timer friendly**: easy to confuse. Keep both, defined as "no skill needed" and "welcoming on a first visit".
- **Drop-in friendly** repeats Commitment level. Remove it from Atmosphere and make it the first Commitment choice: Drop in anytime / Come regularly / Sign-up required.
- **Sports** vs **Sports clubs** and **Volunteering** vs **Volunteer-led** are different things (what you do vs how it is run); keep both.

Things your list changes on the current page:
- **Social** is no longer an interest, but the "Social" quick button filters by it. Recommended: keep "Social" as an activity-type interest (meetups to hang out), since it is not an intention like "making friends". Alternative: the button stops filtering.
- **Learning** disappears; Tandem Tuesdays becomes type "Language exchange".
- **Open to join** and **Exchange-friendly** (approved earlier) are not in the new list. Recommended: keep both under Practical preferences.

Possible additions (not built unless approved):
- Days and time of day (weekday evenings, weekends).
- Who it is for (students only / everyone).

Assumed choice lists:
- Location stays single choice: Anywhere in the city / Within 5 km / Walking distance.
- Language: English, Danish (several allowed).
- Meeting frequency: Weekly, Every two weeks, Monthly, Flexible (several allowed).

## Demo content

Each of the seven demo communities gets a made-up type, atmosphere and commitment level, and one or two new demo communities are added so that Volunteering, Books, Technology, Sustainability and Travel return results.

## Checks

- Filter rules covered by tests: OR within a category, AND between categories, search combined with filters, removal of single filters.
- Tried in the preview in light and dark, and on iPhone and Android simulators.

## Technical details

- `expo/lib/communityFilters.ts`: new option lists and types (`CommunityType`, `Atmosphere`, `Commitment`); single-choice `rhythm`/`language`/`size` become arrays; `matchesCommunity`, `activeFilters`, `removableFilters` updated; tests updated in `communityFilters.test.ts`.
- `expo/data/demo.ts`: new fields on every community, `categoryArea` remapped to the new interest names.
- `expo/app/community-filters.tsx`: rebuilt as a custom sheet on a `transparentModal` route with `expo-blur` (already installed) behind it, about 85% height, drag-to-close with gesture-handler and reanimated. This replaces the iOS `formSheet` / Android `modal` split, which exists because Android's form sheet hid the pinned buttons. Android blur is weaker, so a dimmed backdrop is the fallback there.
- `FilterControls.tsx`: chosen state switched to the `lowSelected*` theme colours.
- `CommunitiesHeader.tsx`: "Explore all" becomes a pressable that opens the panel; "All communities" stays a plain view.
- `AGENTS.md` and memory updated for the new sheet rule and filter structure.
