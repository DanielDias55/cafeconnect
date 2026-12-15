# CaféConnect Design System

The single reference for how CaféConnect looks and behaves. Values here mirror the code; the code stays the source of truth:

| What | Where it lives |
| --- | --- |
| Colours | `expo/lib/theme.ts` (hex), `expo/global.css` (RGB channels), `expo/tailwind.config.ts` (class names) |
| Type roles | `expo/lib/typography.ts` |
| Spacing and radii | `expo/lib/theme.ts` (`space`), `expo/lib/radius.ts` |
| App components | `expo/components/app/` |

When a token changes in code, change it here in the same edit.

## 1. Brand and visual principles

CaféConnect helps newcomers to a city (pilot: exchange students in Aarhus) and local residents find welcoming communities and shared plans. The interface should feel calm, trustworthy and human.

**Direction: Clean Warm Neutral.** Basic, straightforward, very subtle colours.

1. **Quiet surfaces.** A subtle off-white page with white cards. Solid outlines and solid greys, never see-through tints.
2. **One accent, used sparingly.** Terracotta is for small marks (fact icons, links, the chosen state) and for the one filled primary button. Never a large fill.
3. **Readable first.** Every text colour is checked for at least 4.5:1 against its surface. Secondary text is a dark grey, not faded ink.
4. **No text on the accent, except the primary button.** Emphasis labels are light text on charcoal. Accent-coloured text uses the deep terracotta.
5. **Photos stay bright.** Anything drawn over a photo uses fixed `paper` and `charcoal`, which do not change in dark appearance.
6. **Text grows with the phone.** Text follows the system text size; containers use minimum heights, never fixed ones.

**Rejected, do not propose again:** a grey page ground (`#E9EAEC`); the custard, oat and sand moodboard palette; saturated yellow, tan or beige surfaces; text on orange for labels such as "New!"; a full-width bottom bar.

## 2. Colour tokens

### Page palette

| Role | Token | Light | Dark | Use |
| --- | --- | --- | --- | --- |
| Ground | `low-background` | `#F8F9FA` | `#121213` | Page background |
| Surface | `low-card`, `tabBar` | `#FFFFFF` | `#1C1C1E` | Cards, fields, bottom bar |
| Primary text | `ink` | `#1C1C1E` | `#F5F5F2` | Titles, headings, strong labels |
| Secondary text | `low-muted`, `low-body` | `#484A50` | `#C8C8CC` | Descriptions, meta, inactive tabs |
| Outline | `low-outline` | `#D5D8DD` | `#4C4C51` | Card, field and button boundaries |
| Chip fill | `lowChip` | `#EEF0F3` | `#2C2C2E` | Tags, neutral buttons (Save, Share) |
| Media placeholder | `low-media` | `#E9EBEE` | `#2C2C2E` | Behind photos while they load |
| Accent | `brand`, `iconBrand` | `#E26D28` | `#E26D28` fill, `#F0935A` icons | Fact icons, primary button fill, chosen outline |
| Accent text | `brand-deep`, `lowSelectedText` | `#A84810` | `#F0935A` | Links, chosen labels, current tab |
| Chosen fill | `lowSelected`, `tabIndicator` | `#FDF1EB` | `#3A2418` | Chosen filter, current tab backing |
| On accent | `onAccent` | `#FFFFFF` | `#FFFFFF` | Label and icon on the primary button |

### Fixed colours (never change with appearance)

| Token | Value | Use |
| --- | --- | --- |
| `paper` | `#F3F4F5` | Labels and buttons over a photo; text on charcoal |
| `charcoal` | `#1C1C1E` | Emphasis labels; text on paper |
| `photoScrim` | `rgba(28, 28, 30, 0.5)` | Fade behind the status bar over a photo |

### Overlays

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `scrim` | `rgba(28, 28, 30, 0.32)` | `rgba(0, 0, 0, 0.6)` | Dim over the blurred page behind a panel |
| `cardShadow` | `rgba(0, 0, 0, 0.07)` | `rgba(0, 0, 0, 0.5)` | Soft lift under cards (`0 6px 20px`) |
| `tabShadow` | `0 8px 28px rgba(0,0,0,0.08)` | `0 8px 28px rgba(0,0,0,0.45)` | Under the floating bottom bar |

### Measured contrast (WCAG 2.1)

| Pair | Light | Dark | Passes 4.5:1 |
| --- | --- | --- | --- |
| Primary text on surface | 17.0:1 | 15.6:1 | Yes |
| Primary text on ground | 16.1:1 | 17.1:1 | Yes |
| Secondary text on surface | 8.9:1 | 10.2:1 | Yes |
| Secondary text on ground | 8.4:1 | 11.2:1 | Yes |
| Secondary text on chip fill | 7.8:1 | 8.4:1 | Yes |
| Accent text on surface | 5.8:1 | 7.3:1 | Yes |
| Accent text on chosen fill | 5.3:1 | 6.2:1 | Yes |
| Paper on charcoal | 15.5:1 | 15.5:1 | Yes |
| Accent as an icon on surface | 3.25:1 | 7.3:1 | Icons only (3:1 rule) |
| White on the accent button | 3.25:1 | 3.25:1 | **No** — see note |

**Known exception.** The white label on the orange Request to join and Join buttons measures 3.25:1. This was a deliberate choice by the product owner (bright orange with white). It meets the 3:1 rule for large text and graphics but not 4.5:1 for its 15pt semibold label. The compliant alternative is the deep terracotta `#A84810` as the fill (5.8:1).

### Scaffold tokens

`background`, `foreground`, `card`, `primary`, `secondary`, `muted`, `destructive`, `border` and `input` belong to the starter kit and are left unchanged. Pages with an approved design use the page palette above.

## 3. Typography

**Typeface:** Plus Jakarta Sans, three weights: Regular 400, Medium 500, SemiBold 600. Use the role, never a raw size.

| Role | Token | Size / line | Weight | Tracking | Use |
| --- | --- | --- | --- | --- | --- |
| Page title | `type.pageTitle` | 26 / 32 | SemiBold | -0.3 | The name of a main page only |
| Section heading | `type.sectionHeading` | 20 / 26 | SemiBold | -0.3 | A heading above a group of content |
| Card title | `type.cardTitle` | 18 / 24 | SemiBold | 0 | Names on cards; every top bar title |
| Body | `type.body` | 16 / 24 | Regular | 0 | Descriptions and typed text |
| Supporting | `type.supporting` | 15 / 22 | Regular | 0 | Text that accompanies something larger |
| Supporting strong | `type.supportingStrong` | 15 / 22 | Medium | 0 | A supporting line that names something |
| Action | `type.action` | 15 / 22 | SemiBold | 0 | Filled button labels, notification titles |
| Meta | `type.meta` | 14 / 20 | Regular | 0 | Dates, counts, the line under a top bar title |
| Chip | `type.chip` | 14 / 20 | Medium | 0 | Filter buttons, links, small actions |
| Badge | `type.badge` | 13 / 18 | Medium | 0 | Tags and status labels |
| Tab label | `tabLabel` | 12 / 16 | Medium | 0 | Bottom bar labels |

Rules:
- Headings use `ink`; reading text uses `low-muted` / `low-body`.
- One page title per main page. A title beside Back uses `type.cardTitle` with a `type.meta` line under it.
- Titles stay on one line at standard phone widths where reasonably possible, but are never forced to one line or shrunk.

## 4. Space and layout

### Spacing steps (pt)

| Token | Value | Use |
| --- | --- | --- |
| `inline` | 4 | Between an icon and its word |
| `stack` | 8 | Between related lines |
| `item` | 12 | Between items in a row or list |
| `inset` | 16 | Padding inside cards and panels |
| `margin` | 20 | Page side margins |
| `group` | 32 | Between sections |
| `pause` | 48 | A clear break |
| `hero` | 96 | Reserved for large openings |

### Corners (pt)

| Shape | Radius |
| --- | --- |
| Scale tokens | `control` 12, `card` 22, `hero` 28 (`expo/lib/radius.ts`) |
| Feed cards | 20 |
| Notification banner | 18 |
| Action buttons | 14 |
| Boxes inside a card (upcoming plan, match reason) | 12 |
| Tags and status badges | 10 (small: 8) |
| Search field, filter chips, slider, bottom bar | Fully round |

### Touch and lines

- Every tappable is at least **44 × 44 pt**; primary buttons, Save, Share and bottom bar tabs are at least **48 pt** tall; the slide-to-confirm track is **64 pt** with a 56 pt knob.
- Separator and outline lines are one device pixel (`hairline`) or 1 pt.
- Unfinished controls are drawn as plain views with a dashed outline; they are not tappable.
- Each screen pads its own edges from the phone's safe areas.

## 5. Components

### Actions

| Component | Look | Use |
| --- | --- | --- |
| Primary button (`JoinButton`, plan Join) | Accent fill, white semibold label and icon, radius 14, min height 48 | The one main action: Request to join, Join |
| Cancel state (Withdraw request, Unsave) | Surface fill, outline, `ink` label | The opposite state of an action |
| Neutral button (Save, Share) | Chip fill, secondary text label and icon | Supporting actions |
| Text link | Accent text, chip role, underlined where it stands alone | Secondary route, e.g. "Check upcoming plans" |
| Slide to confirm (`SlideToConfirm`) | Round 64 pt track, 56 pt knob | Commitments: request to join, join a plan, turn on notices |

The community `JoinButton` is full width on the page and fills the space beside Save in the bottom bar. The plan Join button hugs its label.

### Labels

| Component | Look | Use |
| --- | --- | --- |
| Tag (`Pill`) | Chip fill, badge role, radius 10 | Topics and categories only |
| Status badge (`StatusBadge`) | Icon and word, min height 28; strong = `ink` fill, quiet = outline | The reader's own state: Going, Requested, Interested, Member. Top corner of a card, never among the tags |
| Photo label | Paper fill with charcoal text, or the reverse | "Recurring plans", "First-timer friendly" over a photo |
| Fact line (`FactLine`) | Accent icon, secondary text, one fact per line | Members, location, date, people going |
| Friends ring (`FriendsMark`) | 12 pt accent ring | Marks friends in counts and around their pictures |

### Cards

- **Community card** (`CommunityCard`): swipeable photo with photo labels, name, host line, member count with accent icon, description, then the Upcoming Plan box.
- **Plan card** (`PlanFeedCard`): title first with the status badge at the top right, host line under it, date and place with accent icons, description, tags. Two kinds: with a photo (date chip on the photo) and text-only.
- **Host line** (`HostLine`): 28 pt picture and "Hosted by …"; shared by both cards.
- **Member row** (`MemberRow`): personal cards for communities of up to 25 members, compact divided rows above that (an A/B test in progress).

### Navigation

- **Bottom bar:** a floating capsule close to the bottom edge, with a subtle blur under it that fades out upwards. Current page: accent text on the chosen fill. Other pages: secondary text, no backing.
- **Pinned header** (`PinnedHeader`): Back, a compact title (`type.cardTitle`) with one `type.meta` line, and a page action.
- **Sliding search bar** (`RevealBar` with `useScrollReveal`): search and quick filters slide in on scroll up and away on scroll down.

### Feedback and pop-ups

- **Notification banner** (`TopBanner`): one position at the top for every message; logo mark, title, one line of description; leaves after five seconds.
- **Pop-up** (`PopUp`): partial-height panel that slides up over the blurred, dimmed page. Used to confirm joining, to undo, to share and to show interested friends.
- **Filter and sort panels:** same slide-up panel; choices are edited as a draft and applied only on the confirm button; an X closes without applying. Chosen option: chosen fill, accent outline, accent text.
- **Page ending** (`PageEnding`): a small warm sign-off at the bottom of every page, with one quiet next step.

## 6. Voice

Short, warm and plain. Sentence case. Say what happened and nothing more: "Request sent", "pending host approval", "Marked as interested".
