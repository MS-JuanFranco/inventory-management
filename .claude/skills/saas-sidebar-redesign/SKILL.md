---
name: saas-sidebar-redesign
description: Redesign a Vue 3 app's UI into a modern SaaS layout - collapsible left sidebar nav replacing a top nav bar, design tokens, consistent spacing and polished cards/tables. Use when asked to modernize, restyle, or move navigation to a sidebar in a Vue 3 project.
---

# SaaS Sidebar Redesign (Vue 3)

Turns a Vue 3 app with a top navigation bar into a SaaS-style shell:

```
+-----------+-------------------------------------------+
|  Brand    |  Page title            [utilities] [user] |  <- AppTopbar (sticky)
|           |  [page-level controls, e.g. filters]      |
|  Nav      +-------------------------------------------+
|  items    |                                           |
|  (icons + |  <router-view/>  (max-width, tokenized    |
|  labels)  |   spacing, cards, tables)                 |
|           |                                           |
|  [<<]     |                                           |
+-----------+-------------------------------------------+
   AppSidebar: 248px expanded / 72px collapsed / drawer < 1024px
```

The redesign is **presentation only**. It must not change business logic, data flow, API calls, route paths, or state management.

Reference files in this skill:
- `references/tokens.css`: a starter design-token set. Adapt its values to the app's existing palette.
- `references/shell-blueprint.md`: the anatomy, behavior and reference code for `AppSidebar` and `AppTopbar`.
- `references/checklist.md`: the acceptance checklist for the verification step.

## Step 1. Discover (read-only)

Collect these facts before editing anything. Write them down; they go into any brief you give a subagent.

1. **Project rules.** Read `CLAUDE.md` files (root and client) and `.claude/agents/`.
   - If the project mandates a Vue specialist agent for `.vue` edits, delegate the `.vue` work to it with this skill's path and your findings.
   - Respect any design rules there (palette, "no emojis", fonts). They override this skill's defaults.
2. **Component style.** Does the code use `<script setup>` or `export default { setup() }`? Match it. Never mix styles.
3. **Shell.** Find the root component, usually `src/App.vue`. Note:
   - the current header/nav markup
   - what else lives in the header: logo, search, language switcher, profile menu
   - any bars between the header and `<main>` (filters, breadcrumbs)
   - modals mounted at the root
4. **Routes.** Read the router config (`src/router/*` or `main.js`). List the routes shown in the nav, their labels, and the i18n keys behind those labels. Note any hardcoded labels that are missing a key.
5. **Global styles.** Find where they live: App.vue unscoped `<style>`, `src/assets/*.css`, `main.css`.
   - Inventory the hardcoded colors, font stack, spacing steps and radii.
   - List the shared classes views rely on: `.card`, `.page-header`, tables, badges, and so on.
   - `grep -rhoE 'class="[^"]+"' src/views | tr ' ' '\n' | sort | uniq -c | sort -rn | head -40` helps.
6. **Couplings to the old header.** grep for `sticky`, `top: *[0-9]+px`, `100vh`, `calc(100vh`, and dropdowns using `top: calc(100% ...)`. These break when the header changes.
7. **Icons and fonts.** Is there an icon library? Is the named font actually loaded? Do not add dependencies; use inline SVG icons.

## Step 2. Tokens

1. Add a `:root` token block to the global stylesheet, based on `references/tokens.css`.
   - Map each token to the app's existing colors, so the brand stays recognizable.
   - Only fill gaps with the reference values.
2. Replace literal colors, radii and shadows in the **global** styles with tokens.
3. Snap spacing to the 4px scale (`--space-1` = 4px ... `--space-8` = 48px). Collapse odd steps (0.375rem, 0.625rem, 0.875rem) to the nearest scale step.
4. If the font is named but not loaded, load it, for example with a Google Fonts `<link>` in `index.html`. Keep a system fallback stack.

Do not mass-edit view scoped styles in this step. That is Step 4, and only where needed.

## Step 3. Shell

Build two components per `references/shell-blueprint.md`, then rewire the root.

**AppSidebar**
- The brand block at the top shows the full name when expanded and a monogram when collapsed.
- Nav items are rendered from one array of `{ to, labelKey, icon }`. Icons are inline SVG at 20px, `stroke="currentColor"`.
- Active state:
  - Use `router-link`'s `active-class` / `exact-active-class`; use exact matching for `/`.
  - Add `aria-current="page"`.
  - Never compare `$route.path` by hand for each link.
- Collapse toggle:
  - It sits at the bottom of the sidebar.
  - It sets `aria-label` and `aria-expanded`.
  - The state persists in `localStorage`, with every access in try/catch.
- When collapsed, labels are visually hidden and each link gets `title` (tooltip) and keeps an accessible name.
- Below 1024px the sidebar becomes an off-canvas drawer:
  - a hamburger in the topbar opens it
  - closing works by overlay click, Esc, and route change
  - focus moves into the drawer when it opens

**AppTopbar**
- It is sticky at `top: 0`, height `var(--topbar-h)`, and uses a surface background with a bottom border.
- Left side: the hamburger (mobile only) and the current page title, derived from the active nav item.
- Right side: the existing utilities (language switcher, profile menu), moved over unchanged.
- Page-level controls such as a filter bar go in a second row of the topbar, or directly above the content. Never in the sidebar.

**Root layout**

```css
.app-shell { display: grid; grid-template-columns: var(--sidebar-current) 1fr; min-height: 100vh; }
.app-main  { min-width: 0; display: flex; flex-direction: column; }
.content   { width: 100%; max-width: var(--content-max); margin: 0 auto; padding: var(--space-6); }
@media (max-width: 1023px) { .app-shell { grid-template-columns: 1fr; } }
```

- The sidebar uses `position: sticky; top: 0; height: 100vh` on desktop and `position: fixed` with a transform on mobile.
- Keep the root modals and their event wiring exactly as they were.

## Step 4. Normalize shared surfaces

Restyle the shared global classes found in Step 1 with tokens:

| Surface | Target |
|---|---|
| Page header | `h1/h2` at 1.5rem/600, muted subtitle, `margin-bottom: var(--space-6)` |
| Card | surface bg, 1px border, `--radius-lg`, `--shadow-sm`, padding `--space-5`, header with title and actions in a flex row |
| Stat/KPI card | label (muted, 0.8125rem), value (1.75rem/600, tabular-nums); status by a small colored dot or badge, not a colored border |
| Table | sticky header row in `--color-surface-muted`, 0.875rem text, 12px/16px cell padding, row hover, numeric columns right-aligned with tabular-nums |
| Badge | pill, 0.75rem/500, soft bg + strong fg per status |
| Buttons | add `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost` if the app has none; height 36px |
| Focus | `:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }` globally |
| Loading/error | centered, muted; error uses the danger soft bg |

- Use `gap` on grids and flex rows, not per-element margins.
- Use one content max-width and one page padding for every view.
- Where a view's scoped CSS re-declares a global class and only duplicates or fights it, remove the re-declaration.
- Leave view-specific visuals (charts, custom widgets) alone, apart from swapping colors to tokens when that is trivial.

## Step 5. Fix couplings

- Replace hardcoded header offsets (`top: 70px`, `calc(100vh - 70px)`) with `var(--topbar-h)`, or remove them when the element moves into the topbar.
- Components that copied the old container (max-width plus side padding) should drop it and inherit from `.content` or the topbar.
- Open every dropdown and menu once and confirm it is not clipped by the topbar or off-screen.

## Step 6. Guardrails

- Presentation only:
  - no changes to API calls, stores and composables (other than a UI-state composable for the sidebar), route paths, or data shapes
  - no new npm dependencies
- Keep i18n working: every new visible string goes through the app's translation function, with keys added to **every** locale file.
- No emojis in the UI. Icons are inline SVG.
- Respect `prefers-reduced-motion` (no slide transition). Transitions are at most 200ms.
- Unique `:key`s in any `v-for` you write.
- Keep contrast at WCAG AA or better: text on surface at 4.5:1 or more, and active nav states that are readable.

## Step 7. Verify

Run every item in `references/checklist.md`. At minimum:
1. The production build passes (`npm run build`).
2. With Playwright (or the project's browser tool), take screenshots of every route at:
   - 1440x900 expanded
   - 1440x900 collapsed
   - 390x844 with the drawer open
3. On each route the active nav item is highlighted and the page title matches.
4. Page-level controls (filters) still change the data.
5. The console shows no errors, and the page has no horizontal scroll at 390px.

Report to the user with:
- the files changed
- the screenshots
- anything skipped or left out of scope (for example, unrouted views)
