<template>
  <header class="topbar">
    <div class="topbar-row">
      <button type="button" class="hamburger" :aria-label="t('nav.openMenu')" @click="openMobile">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
      </button>
      <p class="topbar-title">{{ pageTitle }}</p>
      <div class="topbar-actions"><slot name="actions" /></div>
    </div>
    <div v-if="$slots.toolbar" class="topbar-toolbar"><slot name="toolbar" /></div>
  </header>
</template>

<script>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSidebar } from '../composables/useSidebar'
import { useI18n } from '../composables/useI18n'
import { navItems, isItemActive } from '../navigation'

export default {
  name: 'AppTopbar',
  setup() {
    const route = useRoute()
    const { t } = useI18n()
    const { openMobile } = useSidebar()

    const pageTitle = computed(() => {
      const item = navItems.find(i => isItemActive(i, route.path))
      return item ? t(item.labelKey) : t('nav.companyName')
    })

    return { t, pageTitle, openMobile }
  }
}
</script>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.topbar-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: var(--topbar-h);
  padding: 0 var(--space-6);
}

.topbar-title {
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-text-strong);
  letter-spacing: -0.01em;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.topbar-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.topbar-toolbar {
  padding: var(--space-3) var(--space-6);
  border-top: 1px solid var(--color-border);
  background: var(--color-bg);
}

.hamburger {
  display: none;
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text-strong);
  cursor: pointer;
}

.hamburger svg {
  width: 20px;
  height: 20px;
  stroke: currentColor;
  fill: none;
  stroke-width: 1.75;
  stroke-linecap: round;
}

@media (max-width: 1023px) {
  .hamburger {
    display: inline-flex;
  }

  .topbar-row,
  .topbar-toolbar {
    padding-left: var(--space-4);
    padding-right: var(--space-4);
  }
}
</style>
