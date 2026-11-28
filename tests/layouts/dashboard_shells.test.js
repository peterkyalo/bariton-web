import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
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
    template: '<a v-bind="$attrs"><slot /></a>',
  },
}))

const RouterLinkStub = {
  inheritAttrs: false,
  template: '<a v-bind="$attrs"><slot /></a>',
}

function mountShell(component) {
  return mount(component, {
    slots: { default: '<p data-test="page">Dashboard page</p>' },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })
}

describe('Dashboard shells', () => {
  beforeEach(() => {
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

  it('uses document-flow sidebars without a staff menu search', () => {
    const staff = mountShell(StaffLayout)
    const student = mountShell(StudentLayout)

    expect(staff.find('[aria-label="Search menu"]').exists()).toBe(false)

    for (const wrapper of [staff, student]) {
      const sidebar = wrapper.find('#dashboard-sidebar')
      expect(sidebar.classes()).toContain('lg:static')
      expect(sidebar.classes()).not.toContain('lg:sticky')
      expect(sidebar.classes()).not.toContain('lg:h-screen')
      expect(wrapper.find('nav[aria-label]').classes()).toContain('lg:overflow-visible')
    }
  })
})
