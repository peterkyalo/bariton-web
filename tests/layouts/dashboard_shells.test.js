import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import StudentLayout from '@/layouts/StudentLayout.vue'
import StaffLayout from '@/layouts/StaffLayout.vue'

const routeState = vi.hoisted(() => ({
  name: 'dashboard.student',
  path: '/student',
  matched: [],
}))

vi.mock('vue-router', () => ({
  useRoute: () => routeState,
  useRouter: () => ({ push: vi.fn() }),
  RouterLink: {
    inheritAttrs: false,
    props: ['to'],
    computed: {
      href() {
        if (typeof this.to === 'string') return this.to
        return `${this.to?.name || ''}${this.to?.hash || ''}`
      },
    },
    template: '<a :href="href" v-bind="$attrs"><slot /></a>',
  },
}))

const RouterLinkStub = {
  inheritAttrs: false,
  props: ['to'],
  computed: {
    href() {
      if (typeof this.to === 'string') return this.to
      return `${this.to?.name || ''}${this.to?.hash || ''}`
    },
  },
  template: '<a :href="href" v-bind="$attrs"><slot /></a>',
}

function mountShell(component) {
  return mount(component, {
    slots: { default: '<p data-test="page">Dashboard page</p>' },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })
}

describe('Dashboard shells', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true })
    setActivePinia(createPinia())
    routeState.name = 'dashboard.student'
    routeState.path = '/student'
    routeState.matched = []
    useAuthStore().user = {
      id: 1,
      name: 'Test User',
      email: 'test@bmas.test',
      permissions: ['dashboard.student', 'dashboard.admin', 'courses.manage-all', 'courses.teach'],
      roles: ['student'],
      email_verified: true,
    }
    useUiStore().sidebarOpen = false
  })

  it('renders the shared light shell with an accessible, collapsible sidebar', async () => {
    const wrapper = mountShell(StudentLayout)

    expect(wrapper.classes()).toContain('dashboard-light')
    expect(wrapper.classes()).toContain('dashboard-shell')
    expect(wrapper.find('#dashboard-sidebar').classes()).toContain('dashboard-sidebar')

    const toggle = wrapper.find('[aria-controls="dashboard-sidebar"]')
    expect(toggle.attributes('aria-expanded')).toBe('true')

    const activeLink = wrapper.find('.dashboard-nav-link.is-active')
    expect(activeLink.attributes('aria-current')).toBe('page')

    await toggle.trigger('click')
    expect(wrapper.find('#dashboard-sidebar').classes()).toContain('is-collapsed')
    expect(toggle.attributes('aria-expanded')).toBe('false')
  })

  it('keeps redundant portal branding out of the student top bar', () => {
    const wrapper = mountShell(StudentLayout)
    const topbar = wrapper.find('header.dashboard-topbar')

    expect(topbar.text()).not.toContain('Student Portal')
    expect(topbar.text()).not.toContain('Bariton Conservatory')
    expect(topbar.text()).toContain('Test User')
  })

  it('renders an enhanced account chip with role and presence dot', () => {
    const wrapper = mountShell(StudentLayout)
    const chip = wrapper.find('.dashboard-user-chip')

    expect(chip.attributes('aria-haspopup')).toBe('menu')
    expect(chip.text()).toContain('Test User')
    expect(chip.text()).toContain('(Student)')
    expect(chip.find('.dashboard-user-name').exists()).toBe(true)
    expect(chip.find('.dashboard-user-presence').exists()).toBe(true)
  })

  it('routes the student notification bell to profile preferences instead of the admin log', () => {
    const wrapper = mountShell(StudentLayout)
    const bell = wrapper.find('[aria-label="Notification preferences"]')

    expect(bell.exists()).toBe(true)
    expect(bell.attributes('href')).toBe('profile#notification-preferences')
    expect(wrapper.find('[aria-label="Notifications"]').exists()).toBe(false)
  })

  it('keeps the staff notification bell permission-aware', () => {
    const auth = useAuthStore()
    auth.user.permissions.push('notifications.view')
    const admin = mountShell(StaffLayout)
    const adminBell = admin.find('[aria-label="Notifications"]')

    expect(adminBell.exists()).toBe(true)
    expect(adminBell.attributes('href')).toBe('/admin/notifications')

    auth.user.permissions = ['dashboard.student', 'courses.teach']
    const instructor = mountShell(StaffLayout)
    const preferenceBell = instructor.find('[aria-label="Notification preferences"]')

    expect(preferenceBell.exists()).toBe(true)
    expect(preferenceBell.attributes('href')).toBe('profile#notification-preferences')
    expect(instructor.find('[aria-label="Notifications"]').exists()).toBe(false)
  })

  it('dismisses the drawer and user menu on Escape', async () => {
    const ui = useUiStore()
    ui.toggleSidebar(true)
    const wrapper = mountShell(StudentLayout)

    const menuButton = wrapper.find('[aria-haspopup="menu"]')
    await menuButton.trigger('click')
    expect(menuButton.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)

    await wrapper.trigger('keydown.escape')
    expect(menuButton.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    expect(ui.sidebarOpen).toBe(false)
  })

  it('highlights the parent staff item on nested routes', () => {
    routeState.name = 'instructor.grading.detail'
    routeState.path = '/instructor/grading/123'
    routeState.matched = [{ name: 'instructor.grading' }]

    const wrapper = mountShell(StaffLayout)
    const activeLinks = wrapper.findAll('.dashboard-nav-link.is-active')

    expect(activeLinks.length).toBeGreaterThan(0)
    expect(activeLinks.some((link) => link.text().includes('Grading Studio'))).toBe(true)
    expect(activeLinks.every((link) => link.attributes('aria-current') === 'page')).toBe(true)
  })

  it('keeps a fixed, independently scrolling sidebar without a staff menu search', () => {
    const staff = mountShell(StaffLayout)
    const student = mountShell(StudentLayout)

    expect(staff.find('[aria-label="Search menu"]').exists()).toBe(false)

    for (const wrapper of [staff, student]) {
      const sidebar = wrapper.find('#dashboard-sidebar')
      expect(sidebar.classes()).toContain('lg:sticky')
      expect(sidebar.classes()).toContain('lg:top-0')
      expect(sidebar.classes()).toContain('lg:h-screen')
      expect(wrapper.find('nav[aria-label]').classes()).toContain('overflow-y-auto')
      expect(wrapper.find('nav[aria-label]').classes()).not.toContain('lg:overflow-visible')
    }
  })

  it('aligns profile and sign-out rows with matching icons in the account menu', async () => {
    const staff = mountShell(StaffLayout)
    const student = mountShell(StudentLayout)

    for (const [wrapper, profileLabel] of [
      [staff, 'Profile & 2FA Security'],
      [student, 'Profile Settings'],
    ]) {
      await wrapper.find('[aria-haspopup="menu"]').trigger('click')
      const items = wrapper.find('[role="menu"]').findAll('[role="menuitem"]')

      expect(items).toHaveLength(2)
      expect(items.every((item) => item.find('.dashboard-menu-icon').exists())).toBe(true)
      expect(items.map((item) => item.text())).toEqual(
        expect.arrayContaining([profileLabel, 'Sign Out']),
      )
    }
  })

  it('hides the top bar on downward page scroll and restores it on scroll up', async () => {
    const wrappers = [mountShell(StudentLayout), mountShell(StaffLayout)]

    Object.defineProperty(window, 'scrollY', { value: 220, writable: true, configurable: true })
    window.dispatchEvent(new Event('scroll'))
    await nextTick()

    for (const wrapper of wrappers) {
      expect(wrapper.find('header.dashboard-topbar').classes()).toContain('is-hidden')
    }

    Object.defineProperty(window, 'scrollY', { value: 140, writable: true, configurable: true })
    window.dispatchEvent(new Event('scroll'))
    await nextTick()

    for (const wrapper of wrappers) {
      expect(wrapper.find('header.dashboard-topbar').classes()).not.toContain('is-hidden')
      wrapper.unmount()
    }
  })
})
