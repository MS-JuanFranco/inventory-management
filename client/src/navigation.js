// Single source of truth for nav links (sidebar) and page titles (topbar)
export const navItems = [
  { to: '/', labelKey: 'nav.overview', icon: 'grid' },
  { to: '/inventory', labelKey: 'nav.inventory', icon: 'box' },
  { to: '/orders', labelKey: 'nav.orders', icon: 'clipboard' },
  { to: '/spending', labelKey: 'nav.finance', icon: 'wallet' },
  { to: '/demand', labelKey: 'nav.demandForecast', icon: 'trending' },
  { to: '/reports', labelKey: 'nav.reports', icon: 'chart' }
]

export const isItemActive = (item, path) =>
  item.to === '/' ? path === '/' : path === item.to || path.startsWith(item.to + '/')
