# Acceptance checklist

Run every item. Report any item that fails or can't be checked, and say why.

## Build and console
- [ ] `npm run build` succeeds with no new warnings about missing components or imports.
- [ ] The dev server loads every route with **no console errors**.

## Layout (1440x900)
- [ ] The sidebar is on the left, expanded at the sidebar width, and the content fills the rest.
- [ ] The collapse toggle switches to icons-only mode. Content reflows with no gap or overlap.
- [ ] Each collapsed link shows a tooltip (`title`).
- [ ] The collapsed state survives a page reload.
- [ ] The topbar stays sticky while scrolling. Page-level controls (filters) stay usable.
- [ ] Every page uses the same content max-width and padding.

## Navigation
- [ ] Every routed nav item navigates correctly.
- [ ] Exactly one item is highlighted on each route. `/` is not highlighted on other routes.
- [ ] The topbar title matches the active page.
- [ ] Tab reaches the toggle and every nav link, and the focus ring is visible.

## Mobile (390x844)
- [ ] The sidebar is hidden and the hamburger is visible.
- [ ] The hamburger opens the drawer. The overlay click, Esc and choosing a link each close it.
- [ ] The page has no horizontal scroll (`document.documentElement.scrollWidth <= innerWidth`).
- [ ] The filters and toolbar wrap instead of overflowing.

## Behaviour preserved
- [ ] Filters and controls still change the data shown.
- [ ] Dropdowns and menus (profile, language) open fully visible and work.
- [ ] Root modals still open and close.
- [ ] Switching language translates the sidebar labels, the topbar title and the toggle aria-label.

## Visual polish
- [ ] Cards, tables, badges and stat cards use tokens. No leftover clashing hardcoded colors in the global styles.
- [ ] Spacing in the global styles uses the 4px scale.
- [ ] There are no emojis in the UI.
- [ ] Text contrast is AA or better, including active and hover nav states on the sidebar background.
