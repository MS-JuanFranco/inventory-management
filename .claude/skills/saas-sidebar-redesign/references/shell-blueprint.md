# Shell blueprint: AppSidebar + AppTopbar

Reference implementation. Adapt names, i18n calls and component style to the project:
- `<script setup>` projects: move the `setup()` body to top level and drop the `return`.
- Projects without i18n: replace `t(item.labelKey)` with literal labels.

## Shared UI state (composable)

One module-scope ref, so the topbar hamburger and the sidebar share state without a store.

```js
// src/composables/useSidebar.js
import { ref } from 'vue'

const STORAGE_KEY = 'sidebar-collapsed'
const read = () => { try { return localStorage.getItem(STORAGE_KEY) === '1' } catch { return false } }

const collapsed = ref(read())   // desktop: icons-only mode
const mobileOpen = ref(false)   // < 1024px: drawer open

export function useSidebar() {
  const toggleCollapsed = () => {
    collapsed.value = !collapsed.value
    try { localStorage.setItem(STORAGE_KEY, collapsed.value ? '1' : '0') } catch { /* storage unavailable */ }
  }
  const openMobile = () => { mobileOpen.value = true }
  const closeMobile = () => { mobileOpen.value = false }
  return { collapsed, mobileOpen, toggleCollapsed, openMobile, closeMobile }
}
```

## Nav items (single source of truth)

```js
// src/navigation.js : used by the sidebar (links) and the topbar (page title)
export const navItems = [
  { to: '/',          labelKey: 'nav.overview',  icon: 'grid' },
  { to: '/inventory', labelKey: 'nav.inventory', icon: 'box' },
  // ...one entry per routed page shown in the nav
]
```

Icon paths: 24x24 viewBox, stroke-based, `stroke-width="1.75"`, `fill="none"`, `stroke="currentColor"`. Keep them in a small `ICONS` map inside the sidebar, so there is no dependency. Suggested shapes:

| Key | Use | Shape idea |
|---|---|---|
| grid | Overview/Dashboard | 4 rounded squares |
| box | Inventory | 3D cube outline |
| cart / clipboard | Orders | clipboard with lines |
| wallet / dollar | Finance/Spending | wallet or dollar circle |
| trending | Forecast | rising polyline with arrow |
| chart | Reports | 3 vertical bars |
| chevrons-left | Collapse toggle | double chevron |
| menu | Hamburger | 3 lines |

## AppSidebar.vue (setup() style)

```vue
<template>
  <div v-if="mobileOpen" class="sidebar-overlay" @click="closeMobile" aria-hidden="true"></div>
  <aside
    class="sidebar"
    :class="{ 'is-collapsed': collapsed, 'is-open': mobileOpen }"
    aria-label="Primary"
  >
    <div class="sidebar-brand">
      <span class="brand-mark" aria-hidden="true">{{ monogram }}</span>
      <span class="brand-text">
        <strong>{{ t('nav.companyName') }}</strong>
        <small>{{ t('nav.subtitle') }}</small>
      </span>
    </div>

    <nav class="sidebar-nav">
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        active-class=""
        exact-active-class="is-active"
        :class="{ 'is-active': isActive(item) }"
        :title="collapsed ? t(item.labelKey) : null"
      >
        <svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true" v-html="ICONS[item.icon]"></svg>
        <span class="nav-label">{{ t(item.labelKey) }}</span>
      </router-link>
    </nav>

    <div class="sidebar-footer">
      <button
        type="button"
        class="collapse-btn"
        :aria-expanded="!collapsed"
        :aria-label="collapsed ? t('nav.expand') : t('nav.collapse')"
        @click="toggleCollapsed"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" v-html="ICONS.chevronsLeft"></svg>
        <span class="nav-label">{{ t('nav.collapse') }}</span>
      </button>
    </div>
  </aside>
</template>

<script>
import { computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useSidebar } from '../composables/useSidebar'
import { useI18n } from '../composables/useI18n'
import { navItems } from '../navigation'

const ICONS = { /* key: '<path .../>' strings, static and authored here, never user input */ }

export default {
  name: 'AppSidebar',
  setup() {
    const route = useRoute()
    const { t } = useI18n()
    const { collapsed, mobileOpen, toggleCollapsed, closeMobile } = useSidebar()

    // '/' must match exactly; other items also match their child paths.
    const isActive = (item) =>
      item.to === '/' ? route.path === '/' : route.path === item.to || route.path.startsWith(item.to + '/')

    const monogram = computed(() =>
      t('nav.companyName').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase())

    // Close the drawer after navigating on mobile.
    watch(() => route.path, closeMobile)

    const onKey = (e) => { if (e.key === 'Escape') closeMobile() }
    onMounted(() => window.addEventListener('keydown', onKey))
    onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

    return { t, navItems, ICONS, collapsed, mobileOpen, toggleCollapsed, closeMobile, isActive, monogram }
  }
}
</script>
```

Note: the `aria-current="page"` attribute is added automatically by `router-link` on exact match. For prefix-matched items, bind `:aria-current="isActive(item) ? 'page' : null"`.

### Sidebar CSS essentials

```css
.sidebar {
  position: sticky; top: 0; height: 100vh;
  width: var(--sidebar-current);
  display: flex; flex-direction: column; gap: var(--space-4);
  padding: var(--space-4) var(--space-3);
  background: var(--color-sidebar); color: var(--color-sidebar-fg);
  transition: width var(--transition-fast);
  overflow-y: auto; overflow-x: hidden; z-index: 40;
}
.nav-item {
  display: flex; align-items: center; gap: var(--space-3);
  height: 40px; padding: 0 var(--space-3); border-radius: var(--radius-md);
  color: inherit; text-decoration: none; font-size: var(--text-sm); font-weight: 500;
  white-space: nowrap;
}
.nav-item:hover { background: var(--color-sidebar-hover); color: var(--color-sidebar-fg-strong); }
.nav-item.is-active { background: var(--color-sidebar-active); color: var(--color-sidebar-fg-strong); }
.nav-icon { width: 20px; height: 20px; flex: none; stroke: currentColor; fill: none; stroke-width: 1.75; }
.sidebar.is-collapsed .nav-label,
.sidebar.is-collapsed .brand-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.sidebar.is-collapsed .collapse-btn svg { transform: rotate(180deg); }
.sidebar-footer { margin-top: auto; }

@media (max-width: 1023px) {
  .sidebar { position: fixed; inset: 0 auto 0 0; width: var(--sidebar-w); transform: translateX(-100%); transition: transform var(--transition-fast); }
  .sidebar.is-open { transform: none; box-shadow: var(--shadow-lg); }
  .sidebar.is-collapsed .nav-label, .sidebar.is-collapsed .brand-text { position: static; width: auto; height: auto; clip: auto; }
  .sidebar-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.4); z-index: 39; }
  .collapse-btn { display: none; }
}
```

The shell sets `--sidebar-current`:

```css
.app-shell { --sidebar-current: var(--sidebar-w); }
.app-shell.sidebar-collapsed { --sidebar-current: var(--sidebar-w-collapsed); }
```

## AppTopbar.vue

```vue
<template>
  <header class="topbar">
    <div class="topbar-row">
      <button type="button" class="hamburger" :aria-label="t('nav.openMenu')" @click="openMobile">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
      <h1 class="topbar-title">{{ pageTitle }}</h1>
      <div class="topbar-actions"><slot name="actions" /></div>
    </div>
    <div v-if="$slots.toolbar" class="topbar-toolbar"><slot name="toolbar" /></div>
  </header>
</template>
```

- `pageTitle` comes from a computed that finds the `navItems` entry matching `route.path`. Use the same matcher as the sidebar.
- The hamburger is `display: none` at 1024px and up.
- `.topbar` is `position: sticky; top: 0; z-index: 30; background: var(--color-surface); border-bottom: 1px solid var(--color-border)`.
- `.topbar-row` has height `var(--topbar-h)` and horizontal padding `var(--space-6)`.
- If the page views already render their own `<h2>` page header, the topbar title may duplicate it. In that case keep the topbar title small (`--text-lg`) or replace it with a breadcrumb. Do not delete the views' headers.

## Root (App.vue) wiring

```vue
<div class="app-shell" :class="{ 'sidebar-collapsed': collapsed }">
  <AppSidebar />
  <div class="app-main">
    <AppTopbar>
      <template #actions><LanguageSwitcher /><ProfileMenu ... /></template>
      <template #toolbar><FilterBar /></template>
    </AppTopbar>
    <main class="content"><router-view /></main>
  </div>
  <!-- existing root modals unchanged -->
</div>
```
