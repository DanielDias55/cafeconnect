# Softer surfaces and easier reading

## Goal
Make Communities and the shared bottom navigation less bright and easier to read, retaining a basic, subtle neutral appearance. Do not return to yellow, tan or beige surfaces.

## Proposed visual changes
1. **Soften large surfaces.** Use a neutral light-grey page (`#E9EAEC`) with gently lighter cards, search and category chips (`#F3F4F5`), rather than pure white. Use the same soft surface on the bottom navigation. Keep the overall appearance light.
2. **Strengthen separation.** Give cards, search and category chips a visible but restrained 1px neutral outline. Keep shadows quiet; do not rely on shadows alone to distinguish surfaces. Make the selected navigation background a clearer neutral grey.
3. **Make text clearer.** Keep charcoal titles (`#1C1C1E`); replace faded secondary text with a consistent darker neutral (`#505258`). Check it on each actual surface, including tags and the match strip. Keep terracotta small and darken it only if contrast requires it.
4. **Increase only small text.** Keep Plus Jakarta Sans and the existing title and section-heading sizes and weights. Propose subtitle, search, categories, member line and description at 14px; suggestion chips, tags and photo badges at 12px; match reason at 13px; navigation labels at 12px. Increase line spacing to suit, and allow wrapping rather than squeezing text.
5. **Soften photo overlays.** Use fixed soft off-white for share/save circles and light status labels so these do not reintroduce bright white surfaces. Keep “New!” as light text on charcoal. Leave photos and pagination arrangement unchanged.

## Boundaries and deviations from Figma
- Preserve section order, card structure, images, content, vector icons and all existing behaviour. Add no new features or controls.
- The softened palette, clearer outlines and larger small text are deliberate readability deviations from Figma.
- Larger labels may increase chip widths and card heights; preserve horizontal chip scrolling and vertical page scrolling.
- The text-size changes intentionally revise the earlier instruction to keep typography unchanged. Approval of this plan authorises these specific changes, not a new typeface or a general typography redesign.
- Leave Explore, Plans and Profile content and page styling untouched; only their shared bottom navigation changes.

## Technical details
- Change the Communities-specific colour tokens and shared navigation tokens, leaving scaffold page colours alone.
- Keep colours centralised in the existing theme system, including navigation glass and fixed photo-overlay colours.
- Update Communities header, card and pill styling, plus the Quick view navigation label sizing. Respect native iOS navigation styling rather than replacing its system glass; Android uses the shared navigation colours. Native navigation label sizing may remain system-controlled.
- Preserve the existing dark appearance and check that shared styling does not reduce its legibility.

## Verification
- Calculate contrast for every text/surface pairing, including translucent or tinted surfaces and both selected and unselected navigation labels: at least 4.5:1, preferably 7:1 for secondary reading text.
- Inspect Communities in Quick view at phone size, including long chips, both cards, photo badges and bottom navigation; check wrapping and clipping.
- Check native navigation and text presentation in the available phone simulator, noting any platform differences or unavailable checks.
- Check the other main pages remain unchanged apart from navigation, and run the required type checks after implementation.
- Provide a short change report distinguishing readability refinements from Figma deviations. Contrast checks establish legibility, but personal brightness comfort still needs the user's assessment.
