import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import http from '@/lib/http'
import { useAuthStore } from '@/stores/auth'
import { useDashboardStore } from '@/stores/dashboard'
import AdminDashboardView from '@/views/dashboards/AdminDashboardView.vue'
import CoordinatorDashboardView from '@/views/dashboards/CoordinatorDashboardView.vue'
import FinanceDashboardView from '@/views/dashboards/FinanceDashboardView.vue'
import InstructorDashboardView from '@/views/dashboards/InstructorDashboardView.vue'
import StudentDashboardView from '@/views/dashboards/StudentDashboardView.vue'
import ForbiddenView from '@/views/errors/ForbiddenView.vue'

vi.mock('@/lib/http', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}))

vi.mock('vue-router', () => ({
  useRoute: vi.fn(() => ({ params: {}, query: {} })),
  useRouter: vi.fn(() => ({ push: vi.fn() })),
  RouterLink: {
    template: '<a><slot /></a>',
  },
}))

describe('Light dashboard workspaces', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    useAuthStore().user = { id: 1, name: 'Test User', email: 'test@bmas.test' }
    // Keep metric requests pending so only loading/error branches render in these tests.
    http.get.mockImplementation(() => new Promise(() => {}))
  })

  it('applies the light theme class to every role dashboard', () => {
    const views = [
      AdminDashboardView,
      CoordinatorDashboardView,
      FinanceDashboardView,
      InstructorDashboardView,
      StudentDashboardView,
    ]

    for (const view of views) {
      const wrapper = mount(view, {
        global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } },
      })
      expect(wrapper.classes()).toContain('dashboard-light')
    }
  })

  it('shows a retry state when admin metrics fail to load', async () => {
    http.get.mockRejectedValueOnce({ response: { data: { message: 'Network down' } } })

    const wrapper = mount(AdminDashboardView, {
      global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } },
    })
    await flushPromises()

    expect(wrapper.text()).toContain('Unable to load dashboard metrics')
    expect(wrapper.text()).toContain('Network down')
    expect(wrapper.text()).toContain('Try again')
  })

  it('renders the access-restricted screen as a polished public card', () => {
    const wrapper = mount(ForbiddenView, {
      global: {
        stubs: {
          RouterLink: { props: ['to'], template: '<a><slot /></a>' },
        },
      },
    })

    expect(wrapper.find('.landing-panel').exists()).toBe(true)
    expect(wrapper.find('.landing-eyebrow').text()).toContain('403')
    expect(wrapper.text()).toContain('Access Restricted')
    expect(wrapper.text()).toContain('You do not possess the required RBAC permissions to access this screen.')
    expect(wrapper.find('.landing-btn-primary').text()).toBe('Return to My Portal')
    expect(wrapper.find('.landing-btn-outline').text()).toBe('Back to Public Site')
    expect(wrapper.find('.glass').exists()).toBe(false)
  })

  it('uses the correct profile password endpoint', async () => {
    const auth = useAuthStore()
    http.put.mockResolvedValueOnce({ data: {} })

    await auth.updatePassword({ current_password: 'old', password: 'new', password_confirmation: 'new' })

    expect(http.put).toHaveBeenCalledWith('/me/password', {
      current_password: 'old',
      password: 'new',
      password_confirmation: 'new',
    })
  })

  it('releases the object URL after exporting a CSV', async () => {
    const store = useDashboardStore()
    const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    http.get.mockResolvedValueOnce({ data: 'id,metric\n1,value' })

    try {
      await store.downloadAdminCsv({ from: '2026-01-01' })
      expect(create).toHaveBeenCalled()
      expect(revoke).toHaveBeenCalledWith('blob:mock')
    } finally {
      create.mockRestore()
      revoke.mockRestore()
      click.mockRestore()
    }
  })
})
