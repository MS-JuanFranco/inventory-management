import { ref } from 'vue'

const STORAGE_KEY = 'sidebar-collapsed'
const read = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

const collapsed = ref(read())
const mobileOpen = ref(false)

export function useSidebar() {
  const toggleCollapsed = () => {
    collapsed.value = !collapsed.value
    try {
      localStorage.setItem(STORAGE_KEY, collapsed.value ? '1' : '0')
    } catch {
      /* storage unavailable */
    }
  }
  const openMobile = () => { mobileOpen.value = true }
  const closeMobile = () => { mobileOpen.value = false }
  return { collapsed, mobileOpen, toggleCollapsed, openMobile, closeMobile }
}
