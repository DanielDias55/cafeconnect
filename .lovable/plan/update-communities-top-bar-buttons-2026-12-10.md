# Update Communities top bar buttons

## What will change
- Remove the **location** and **settings** icons from the top right of the Communities page.
- Keep the **Saved communities** bookmark icon.
- Add a **Create a community** `+` icon beside it, matching the bookmark's size and ink colour in both light and dark appearance.
- Leave both icons non-tappable for now until the Saved communities and Create a community flows are designed (tell me if you want either one to open something yet).

## Technical details
- Update `expo/components/app/communities/CommunitiesHeader.tsx` to replace `<FigmaIcon name="location" ... />` and `<FigmaIcon name="settings" ... />` in the header action row with `<FigmaIcon name="savedCommunities" width={24} />` and `<CardIcon name="plus" size={24} />` wrapped with `accessibilityLabel="Create a community"` and `testID="header-create-community"`.
- Keep the `location` icon in `expo/components/app/communities/icons.ts` since it is still used in community cards, detail pages, and filters.
- Verify layout, alignment, and contrast in Quick view in light and dark appearance.