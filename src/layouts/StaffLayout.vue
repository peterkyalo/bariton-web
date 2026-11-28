<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const auth = useAuthStore()
const ui = useUiStore()
const route = useRoute()
const router = useRouter()

const userMenuOpen = ref(false)
const sidebarCollapsed = ref(false)
const topbarHidden = ref(false)
const userRoleLabel = computed(() => {
  const role = auth.roles?.[0] || 'Staff'
  return role.charAt(0).toUpperCase() + role.slice(1)
})
let lastScrollY = 0

function handleDocumentScroll() {
  const currentY = window.scrollY || window.pageYOffset || 0
  if (currentY <= 64) {
    topbarHidden.value = false
  } else if (currentY > lastScrollY) {
    topbarHidden.value = true
    userMenuOpen.value = false
  } else if (currentY < lastScrollY) {
    topbarHidden.value = false
  }
  lastScrollY = currentY
}

onMounted(() => {
  lastScrollY = window.scrollY || window.pageYOffset || 0
  window.addEventListener('scroll', handleDocumentScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleDocumentScroll)
})

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
  ui.toggleSidebar(!ui.sidebarOpen)
}

function handleEscape() {
  userMenuOpen.value = false
  ui.toggleSidebar(false)
}

async function handleLogout() {
  await auth.logout()
  ui.toast('Logged out successfully.', 'info')
  router.push({ name: 'login' })
}

function isActive(to) {
  if (!to) return false
  if (typeof to === 'string') {
    return route.path === to || route.path.startsWith(`${to}/`)
  }
  if (to.name) {
    const currentName = String(route.name || '')
    const targetName = String(to.name)
    if (currentName === targetName || currentName.startsWith(`${targetName}.`)) return true
    return (route.matched || []).some((matched) => String(matched.name) === targetName)
  }
  return false
}

// Icon mapper for AdminLTE sidebar
function getMenuIcon(iconName) {
  switch (iconName) {
    case 'home':
      return 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6'
    case 'music':
      return 'M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3'
    case 'calendar':
      return 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
    case 'receipt':
      return 'M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z'
    case 'shield':
      return 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
    case 'layers':
      return 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10'
    case 'wallet':
    case 'cash':
      return 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'
    case 'users':
      return 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z'
    case 'sliders':
      return 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4'
    case 'bell':
      return 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9'
    case 'list':
    default:
      return 'M4 6h16M4 10h16M4 14h16M4 18h16'
  }
}

</script>

<template>
  <div
    class="dashboard-light dashboard-shell flex min-h-screen flex-col lg:flex-row"
    @keydown.escape.window="handleEscape"
  >
    <!-- Mobile drawer scrim -->
    <div
      v-if="ui.sidebarOpen"
      class="fixed inset-0 z-40 bg-black/50 lg:hidden"
      @click="ui.toggleSidebar(false)"
    ></div>

    <!-- Left sidebar -->
    <aside
      id="dashboard-sidebar"
      class="dashboard-sidebar fixed inset-y-0 left-0 z-50 flex w-64 flex-col transition-all duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0"
      :class="[ui.sidebarOpen ? 'translate-x-0' : '-translate-x-full', { 'is-collapsed': sidebarCollapsed }]"
    >
      <div class="dashboard-sidebar-header flex h-16 shrink-0 items-center justify-between border-b px-4">
        <RouterLink to="/" class="group flex items-center gap-3">
          <div class="dashboard-brand-mark flex h-9 w-9 items-center justify-center rounded-xl text-base font-bold">♬</div>
          <div class="dashboard-sidebar-label">
            <div class="flex items-center gap-1.5">
              <span class="text-base font-bold uppercase leading-none tracking-wide">Bariton</span>
              <span class="dashboard-chip px-1.5 py-0.5 text-[9px]">Staff</span>
            </div>
            <span class="mt-0.5 block text-[10px] font-semibold uppercase tracking-widest opacity-55">Conservatory</span>
          </div>
        </RouterLink>
        <button
          type="button"
          class="dashboard-btn dashboard-btn-icon lg:hidden"
          aria-label="Close menu"
          @click="ui.toggleSidebar(false)"
        >
          ✕
        </button>
      </div>

      <!-- User card -->
      <div class="dashboard-user-card m-3 flex shrink-0 items-center gap-3 rounded-xl border p-3">
        <div class="relative shrink-0">
          <div class="dashboard-avatar flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold">
            {{ auth.user?.name?.charAt(0) || 'U' }}
          </div>
          <span class="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" title="Online"></span>
        </div>
        <div class="dashboard-sidebar-label min-w-0 flex-1">
          <div class="truncate text-sm font-bold">{{ auth.user?.name }}</div>
          <div class="dashboard-muted truncate text-[11px]">Online · {{ auth.roles?.[0] || 'Staff' }}</div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Staff menu">
        <div v-for="section in auth.menu" :key="section.title" class="space-y-1">
          <div class="dashboard-section-label px-3">{{ section.title }}</div>
          <RouterLink
            v-for="item in section.items"
            :key="item.label"
            :to="item.to"
            class="dashboard-nav-link"
            :class="{ 'is-active': isActive(item.to) }"
            :aria-current="isActive(item.to) ? 'page' : null"
            @click="ui.toggleSidebar(false)"
          >
            <span class="dashboard-nav-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="getMenuIcon(item.icon)" />
              </svg>
            </span>
            <span class="truncate">{{ item.label }}</span>
          </RouterLink>
        </div>
      </nav>

      <div class="dashboard-sidebar-footer flex shrink-0 items-center justify-between gap-2 border-t p-3">
        <RouterLink to="/profile" class="dashboard-btn flex-1" title="Preferences">
          <span aria-hidden="true">⚙</span>
          <span class="dashboard-sidebar-label">Preferences</span>
        </RouterLink>
        <button type="button" class="dashboard-btn dashboard-btn-icon" title="Sign Out" aria-label="Sign Out" @click="handleLogout">
          <span aria-hidden="true">⏻</span>
        </button>
      </div>
    </aside>

    <!-- Content -->
    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="dashboard-topbar sticky top-0 z-30 flex h-16 items-center justify-between px-4 transition-transform duration-300 sm:px-6"
        :class="{ 'is-hidden': topbarHidden }"
      >
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="dashboard-btn dashboard-btn-icon"
            title="Toggle Sidebar"
            aria-label="Toggle sidebar"
            aria-controls="dashboard-sidebar"
            :aria-expanded="!sidebarCollapsed ? 'true' : 'false'"
            @click="toggleSidebar"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <nav class="hidden items-center gap-4 sm:flex" aria-label="Quick links">
            <RouterLink to="/" class="dashboard-topbar-link" :class="{ 'is-active': route.path === '/' }">Public Site</RouterLink>
            <RouterLink to="/courses" class="dashboard-topbar-link" :class="{ 'is-active': route.path.startsWith('/courses') }">Catalog</RouterLink>
            <RouterLink to="/events" class="dashboard-topbar-link" :class="{ 'is-active': route.path.startsWith('/events') }">Events</RouterLink>
          </nav>
        </div>

        <div class="flex items-center gap-2">
          <RouterLink
            v-if="auth.can('notifications.view')"
            to="/admin/notifications"
            class="dashboard-btn dashboard-btn-icon dashboard-notification-btn relative"
            title="Notifications"
            aria-label="Notifications"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span class="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-500"></span>
          </RouterLink>
          <RouterLink
            v-else
            :to="{ name: 'profile', hash: '#notification-preferences' }"
            class="dashboard-btn dashboard-btn-icon dashboard-notification-btn relative"
            title="Notification preferences"
            aria-label="Notification preferences"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span class="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-500"></span>
          </RouterLink>

          <div class="relative">
            <button
              type="button"
              class="dashboard-btn dashboard-user-chip"
              aria-haspopup="menu"
              :aria-expanded="userMenuOpen ? 'true' : 'false'"
              @click="userMenuOpen = !userMenuOpen"
            >
              <span class="dashboard-user-avatar-wrap relative">
                <span class="dashboard-avatar flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold">
                  {{ auth.user?.name?.charAt(0) || 'U' }}
                </span>
                <span class="dashboard-user-presence" aria-hidden="true"></span>
              </span>
              <span class="dashboard-user-meta hidden text-left md:flex">
                <span class="dashboard-user-name">{{ auth.user?.name }}</span>
                <span class="dashboard-user-role">({{ userRoleLabel }})</span>
              </span>
              <svg class="dashboard-user-chevron hidden h-3.5 w-3.5 md:inline" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div
              v-if="userMenuOpen"
              role="menu"
              aria-label="Account menu"
              @click="userMenuOpen = false"
              class="dashboard-user-menu absolute right-0 top-full z-50 mt-2 px-1 py-1"
            >
              <div class="dashboard-menu-identity border-b px-3 py-2">
                <p class="text-xs font-semibold">{{ auth.user?.name }}</p>
                <p class="dashboard-muted truncate text-[10px]">{{ auth.user?.email }}</p>
              </div>
              <RouterLink to="/profile" class="dashboard-menu-item" role="menuitem">
                <span class="dashboard-menu-icon" aria-hidden="true">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </span>
                <span>Profile &amp; 2FA Security</span>
              </RouterLink>
              <button type="button" class="dashboard-menu-item" role="menuitem" @click="handleLogout">
                <span class="dashboard-menu-icon" aria-hidden="true">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 5.636a9 9 0 11-12.728 0M12 3v9" />
                  </svg>
                </span>
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div v-if="auth.needsTwoFactorSetup" class="dashboard-alert dashboard-alert-danger px-4 py-2.5 sm:px-6" role="alert">
        <span class="flex items-center gap-2">
          <span aria-hidden="true">🔒</span>
          <span>Two-factor authentication is required for staff roles. Most operations remain locked until it is configured.</span>
        </span>
        <RouterLink to="/profile" class="dashboard-btn dashboard-btn-primary">Configure 2FA</RouterLink>
      </div>

      <main class="dashboard-main mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
        <slot></slot>
      </main>
    </div>
  </div>
</template>
