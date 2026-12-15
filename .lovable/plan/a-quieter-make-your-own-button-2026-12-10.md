# A quieter “Make your own” button

## Visual change
The current button uses a solid ink fill and an ink outline, making it much stronger than the surrounding sign-off.

- Replace the dark fill with the app’s existing card surface and a light neutral outline.
- Use charcoal text in light appearance and the corresponding readable light text in dark appearance, with the existing medium-weight supporting type.
- Keep the rounded shape and current width so it still clearly reads as a button, without adding an icon, shadow or accent fill.
- Keep the button at least 48 points tall: quieter should not mean harder to tap.
- Leave the underlined “check upcoming plans” phrase below it, with its full-row tap area unchanged.

## Behaviour and scope
Only change this button’s appearance wherever the Communities ending is shown. Keep all wording, spacing around the ending and navigation unchanged. “Make your own” continues to give press feedback without opening anything, as requested.

## Technical details
Update the button and label styles in `expo/components/app/PageEnding.tsx` using existing `low-card`, `low-outline`, `ink` and typography tokens. No new theme colours or functionality are needed.

## Checks
Verify the ending in light and dark Quick view, including text contrast of at least 4.5:1, the 48-point minimum tap target, visible press feedback and navigation from the plans link. Check the latest app checks for errors after the change.
