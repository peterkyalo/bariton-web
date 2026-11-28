import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import http from '@/lib/http'
import { useUiStore } from '@/stores/ui'
import ToastContainer from '@/components/ui/ToastContainer.vue'
import PublicErrorState from '@/components/ui/PublicErrorState.vue'
import TutoringPackagesView from '@/views/tutoring/TutoringPackagesView.vue'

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
  useRouter: vi.fn(() => ({ push: vi.fn() })),
  RouterLink: { template: '<a><slot /></a>' },
}))

describe('Notification UI', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('renders structured error toasts with a clear title and dismiss action', async () => {
    const ui = useUiStore()
    ui.notify({
      type: 'error',
      title: 'Could not load tutoring packages',
      message: 'Server Error',
      timeout: 0,
    })

    const wrapper = mount(ToastContainer)
    const alert = wrapper.find('[role="alert"]')

    expect(alert.exists()).toBe(true)
    expect(alert.text()).toContain('Action needed')
    expect(alert.text()).toContain('Could not load tutoring packages')
    expect(alert.text()).toContain('Server Error')

    await alert.find('button[aria-label="Dismiss notification"]').trigger('click')
    expect(ui.toasts).toHaveLength(0)
  })

  it('turns a raw server error into a helpful catalog error panel with retry', () => {
    const wrapper = mount(PublicErrorState, {
      props: {
        title: "We couldn't load tutoring packages",
        message: 'Server Error',
        backHref: '/',
      },
    })

    const alert = wrapper.find('[role="alert"]')
    expect(alert.text()).toContain("We couldn't load tutoring packages")
    expect(alert.text()).toContain('The server could not complete this request. Please try again shortly.')
    expect(alert.find('button').text()).toBe('Try Again')
    expect(alert.find('a').attributes('href')).toBe('/')
  })

  it('uses the redesigned error panel when tutoring packages fail to load', async () => {
    http.get.mockRejectedValueOnce({ response: { data: { message: 'Server Error' } } })

    const wrapper = mount(TutoringPackagesView, {
      global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } },
    })
    await flushPromises()

    const alert = wrapper.find('[role="alert"]')
    expect(alert.text()).toContain("We couldn't load tutoring packages")
    expect(alert.text()).toContain('Temporary Interruption')
    expect(alert.text()).toContain('The server could not complete this request. Please try again shortly.')
    expect(alert.find('button').text()).toBe('Try Again')
  })
})
