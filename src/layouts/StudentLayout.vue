<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()
const route = useRoute()

const resending = ref(false)
const userMenuOpen = ref(false)
const sidebarCollapsed = ref(false)
const topbarHidden = ref(false)
const userRoleLabel = 'Student'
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

const menu = [
  {
    title: 'Learning',
    items: [
      { label: 'Dashboard', to: '/student', exact: true, icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
      { label: 'My Courses', to: '/student/courses', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
      { label: '1-on-1 Tutoring', to: '/student/tutoring', icon: 'M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3' },
      { label: 'Bootcamps', to: '/student/events', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
      { label: 'Certificates', to: '/student/certificates', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Orders & Receipts', to: '/student/orders', icon: 'M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z' },
      { label: 'Profile Settings', to: '/profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    ],
  },
  {
    title: 'Explore',
    items: [
      { label: 'Course Catalog', to: '/courses', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
    ],
  },
]

// Active when path matches exactly, or is a nested child (e.g. /student/courses/:uuid/player)
const activePath = computed(() => route.path)
function isActive(item) {
  if (item.exact) return activePath.value === item.to
  return activePath.value === item.to || activePath.value.startsWith(item.to + '/')
}

async function handleLogout() {
  await auth.logout()
  ui.toast('Logged out successfully.', 'info')
  router.push({ name: 'login' })
}

async function handleResendVerification() {
  resending.value = true
  try {
    await auth.resendVerification()
    ui.toast('Verification link sent to your email address.', 'success')
  } catch (error) {
    ui.toast('Failed to resend email verification.', 'error')
  } finally {
    resending.value = false
  }
}
</script>

<template>
  <div
    class="dashboard-light dashboard-shell min-h-screen flex flex-col lg:flex-row"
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
        <RouterLink to="/student" class="group flex items-center gap-3" @click="ui.toggleSidebar(false)">
          <div class="dashboard-brand-mark flex h-9 w-9 items-center justify-center rounded-xl text-base font-bold">♬</div>
          <div class="dashboard-sidebar-label">
            <span class="block text-base font-bold uppercase leading-none tracking-wide">Bariton</span>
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
        <div class="dashboard-avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold">
          {{ auth.user?.name?.charAt(0) || 'S' }}
        </div>
        <div class="dashboard-sidebar-label min-w-0 flex-1">
          <div class="truncate text-sm font-bold">{{ auth.user?.name }}</div>
          <div class="dashboard-muted truncate text-[11px]">{{ auth.user?.email }}</div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 space-y-5 overflow-y-auto px-3 pb-4" aria-label="Student menu">
        <div v-for="section in menu" :key="section.title" class="space-y-1">
          <div class="dashboard-section-label px-3">{{ section.title }}</div>
          <RouterLink
            v-for="item in section.items"
            :key="item.to"
            :to="item.to"
            class="dashboard-nav-link"
            :class="{ 'is-active': isActive(item) }"
            :aria-current="isActive(item) ? 'page' : null"
            @click="ui.toggleSidebar(false)"
          >
            <span class="dashboard-nav-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="item.icon" />
              </svg>
            </span>
            <span class="truncate">{{ item.label }}</span>
          </RouterLink>
        </div>
      </nav>

      <div class="dashboard-sidebar-footer shrink-0 border-t p-3">
        <button type="button" class="dashboard-btn flex w-full justify-between" @click="handleLogout">
          <span class="dashboard-sidebar-label">Sign Out</span>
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
        <button
          type="button"
          class="dashboard-btn dashboard-btn-icon"
          aria-label="Toggle sidebar"
          aria-controls="dashboard-sidebar"
          :aria-expanded="!sidebarCollapsed ? 'true' : 'false'"
          @click="toggleSidebar"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div class="flex items-center gap-2">
          <RouterLink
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
                  {{ auth.user?.name?.charAt(0) || 'S' }}
                </span>
                <span class="dashboard-user-presence" aria-hidden="true"></span>
              </span>
              <span class="dashboard-user-meta hidden text-left sm:flex">
                <span class="dashboard-user-name">{{ auth.user?.name }}</span>
                <span class="dashboard-user-role">({{ userRoleLabel }})</span>
              </span>
              <svg class="dashboard-user-chevron hidden h-3.5 w-3.5 sm:inline" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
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
                <span>Profile Settings</span>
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

      <div v-if="auth.isAuthenticated && !auth.isVerified" class="dashboard-alert px-4 py-2.5 sm:px-6" role="status">
        <span class="flex items-center gap-2">
          <span aria-hidden="true">⚠</span>
          <span>Verify your email to unlock official certificate downloads and exam submissions.</span>
        </span>
        <button
          type="button"
          class="dashboard-btn"
          :disabled="resending"
          @click="handleResendVerification"
        >
          {{ resending ? 'Sending...' : 'Resend verification link' }}
        </button>
      </div>

      <main class="dashboard-main mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
        <slot></slot>
      </main>
    </div>
  </div>
</template>
