<template>
  <div v-if="mobileOpen" class="sidebar-overlay" aria-hidden="true" @click="closeMobile"></div>
  <aside
    ref="sidebarEl"
    class="sidebar"
    :class="{ 'is-collapsed': collapsed, 'is-open': mobileOpen }"
    aria-label="Primary"
    tabindex="-1"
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
        exact-active-class=""
        :class="{ 'is-active': isActive(item) }"
        :aria-current="isActive(item) ? 'page' : null"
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
        :title="collapsed ? t('nav.expand') : null"
        @click="toggleCollapsed"
      >
        <svg class="nav-icon collapse-icon" viewBox="0 0 24 24" aria-hidden="true" v-html="ICONS.chevronsLeft"></svg>
        <span class="nav-label">{{ t('nav.collapse') }}</span>
      </button>
    </div>
  </aside>
</template>

<script>
import { computed, watch, nextTick, ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useSidebar } from '../composables/useSidebar'
import { useI18n } from '../composables/useI18n'
import { navItems, isItemActive } from '../navigation'

// Static, authored here (never user input)
const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h6"/>',
  wallet: '<path d="M4 7a2 2 0 012-2h12v4"/><path d="M4 7v10a2 2 0 002 2h14V9H6a2 2 0 01-2-2z"/><circle cx="16" cy="14" r="1"/>',
  trending: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  chart: '<path d="M6 20V10M12 20V4M18 20v-7"/>',
  chevronsLeft: '<path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"/>'
}

export default {
  name: 'AppSidebar',
  setup() {
    const route = useRoute()
    const { t } = useI18n()
    const { collapsed, mobileOpen, toggleCollapsed, closeMobile } = useSidebar()
    const sidebarEl = ref(null)

    const isActive = (item) => isItemActive(item, route.path)

    const monogram = computed(() =>
      t('nav.companyName').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase())

    watch(() => route.path, closeMobile)
    watch(mobileOpen, async (open) => {
      if (open) {
        await nextTick()
        const first = sidebarEl.value && sidebarEl.value.querySelector('.nav-item')
        if (first) first.focus()
      }
    })

    const onKey = (e) => { if (e.key === 'Escape') closeMobile() }
    onMounted(() => window.addEventListener('keydown', onKey))
    onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

    return { t, navItems, ICONS, collapsed, mobileOpen, toggleCollapsed, closeMobile, isActive, monogram, sidebarEl }
  }
}
</script>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  width: var(--sidebar-current);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-3);
  background: var(--color-sidebar);
  color: var(--color-sidebar-fg);
  transition: width var(--transition-fast);
  overflow-y: auto;
  overflow-x: hidden;
  z-index: 40;
  outline: none;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-2) var(--space-4);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  min-height: 56px;
}

.brand-mark {
  flex: none;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: #ffffff;
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.02em;
}

.brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  white-space: nowrap;
}

.brand-text strong {
  color: var(--color-sidebar-fg-strong);
  font-size: var(--text-sm);
  font-weight: 600;
}

.brand-text small {
  color: #94a3b8;
  font-size: var(--text-xs);
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.nav-item,
.collapse-btn {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: 40px;
  padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  color: inherit;
  text-decoration: none;
  font-family: inherit;
  font-size: var(--text-sm);
  font-weight: 500;
  white-space: nowrap;
  background: transparent;
  border: 0;
  cursor: pointer;
  width: 100%;
  text-align: left;
}

.nav-item:hover,
.collapse-btn:hover {
  background: var(--color-sidebar-hover);
  color: var(--color-sidebar-fg-strong);
}

.nav-item.is-active {
  background: var(--color-primary);
  color: #ffffff;
}

.nav-item:focus-visible,
.collapse-btn:focus-visible {
  outline: 2px solid #93c5fd;
  outline-offset: 2px;
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex: none;
  stroke: currentColor;
  fill: none;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sidebar-footer {
  margin-top: auto;
  padding-top: var(--space-3);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.collapse-icon {
  transition: transform var(--transition-fast);
}

.sidebar.is-collapsed .nav-label,
.sidebar.is-collapsed .brand-text {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

.sidebar.is-collapsed .brand-text,
.sidebar.is-collapsed .nav-label {
  white-space: nowrap;
}

.sidebar.is-collapsed .collapse-icon {
  transform: rotate(180deg);
}

@media (max-width: 1023px) {
  .sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    width: var(--sidebar-w);
    transform: translateX(-100%);
    transition: transform var(--transition-fast);
    visibility: hidden;
  }

  .sidebar.is-open {
    transform: none;
    visibility: visible;
    box-shadow: var(--shadow-lg);
  }

  .sidebar.is-collapsed .nav-label,
  .sidebar.is-collapsed .brand-text {
    position: static;
    width: auto;
    height: auto;
    overflow: visible;
    clip: auto;
  }

  .sidebar.is-collapsed .collapse-icon {
    transform: none;
  }

  .sidebar-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.4);
    z-index: 39;
  }

  .collapse-btn {
    display: none;
  }

  .sidebar-footer {
    display: none;
  }
}
</style>
