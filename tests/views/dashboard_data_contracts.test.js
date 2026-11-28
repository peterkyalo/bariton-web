import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import http from '@/lib/http'
import { useAuthStore } from '@/stores/auth'
import AdminDashboardView from '@/views/dashboards/AdminDashboardView.vue'
import FinanceDashboardView from '@/views/dashboards/FinanceDashboardView.vue'
import CoordinatorDashboardView from '@/views/dashboards/CoordinatorDashboardView.vue'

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

const globalStubs = { RouterLink: { template: '<a><slot /></a>' } }

describe('Dashboard data contracts', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    useAuthStore().user = { id: 1, name: 'Test User', email: 'test@bmas.test' }
  })

  it('formats executive revenue from minor units and marks the active preset', async () => {
    http.get.mockResolvedValue({
      data: {
        period: { from: '2026-11-01', to: '2026-11-28' },
        revenue: {
          total_kes: 12500000,
          total_usd: 96.15,
          by_method: { mpesa: { total_kes: 12500000, count: 4 } },
          by_item_type: { course_bundle: { total_kes: 12500000, count: 2 } },
        },
        enrollments: { total: 2, standard: 1, assessment_only: 1 },
        exams: { total_graded: 1, passed: 1, failed: 0, pass_rate_percentage: 100 },
        events: { total_events: 1, total_capacity: 50, occupied_seats: 25, occupancy_percentage: 50 },
        tutoring: { credits_sold: 5, sessions_booked: 2, attended: 1, missed: 0 },
      },
    })

    const wrapper = mount(AdminDashboardView, { global: { stubs: globalStubs } })
    await flushPromises()

    expect(wrapper.text()).toContain('KES 125,000.00')
    expect(wrapper.text()).not.toContain('KES 12,500,000')

    const preset = wrapper.findAll('button').find((button) => button.text() === '30 Days')
    expect(preset.attributes('aria-pressed')).toBe('true')

    const call = http.get.mock.calls.find(([url]) => url.includes('/dashboards/admin'))
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Nairobi', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date())
    expect(call[1].params.to).toBe(today)
  })

  it('reads the gateway field and treats successful payments as settled', async () => {
    http.get.mockResolvedValue({
      data: {
        period: { from: '2026-11-01', to: '2026-11-28' },
        summary: {
          total_revenue_kes: 500000,
          cash_entries_count: 0,
          cash_total_kes: 0,
          pending_refunds_count: 0,
          pending_refunds_amount_kes: 0,
          credit_notes_count: 0,
          credit_notes_total_kes: 0,
        },
        daily_totals: [{ date: '2026-11-20', total_kes: 500000, transaction_count: 1 }],
        recent_payments: [{
          id: 1,
          gateway: 'stripe',
          amount_kes: 500000,
          status: 'successful',
          created_at: '2026-11-20T10:00:00Z',
          order: { user: { name: 'Alice Student' } },
          receipt: { receipt_number: 'BMAS-REC-001' },
        }],
      },
    })

    const wrapper = mount(FinanceDashboardView, { global: { stubs: globalStubs } })
    await flushPromises()

    expect(wrapper.text()).toContain('KES 5,000.00')
    expect(wrapper.text()).toContain('stripe')
    expect(wrapper.text()).toContain('Alice Student')

    const status = wrapper.findAll('span').find((node) => node.text() === 'successful')
    expect(status.classes()).toContain('text-emerald-400')
  })

  it('keeps the coordinator workspace on the light theme', () => {
    const wrapper = mount(CoordinatorDashboardView, { global: { stubs: globalStubs } })
    expect(wrapper.classes()).toContain('dashboard-light')
  })
})
