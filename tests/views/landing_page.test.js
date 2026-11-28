import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { useCmsStore } from '@/stores/cms'
import { useCoursesStore } from '@/stores/courses'
import HomeLandingView from '@/views/public/HomeLandingView.vue'

vi.mock('vue-router', () => ({
  useRoute: vi.fn(() => ({ path: '/', params: {}, query: {} })),
  useRouter: vi.fn(() => ({ push: vi.fn() })),
  RouterLink: {
    template: '<a><slot /></a>',
  },
}))

describe('Public landing page', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()

    // Keep the fallbacks in play and avoid real HTTP calls.
    vi.spyOn(useCmsStore(), 'fetchPage').mockResolvedValue(undefined)
    vi.spyOn(useCoursesStore(), 'fetchCatalog').mockResolvedValue(undefined)
  })

  it('uses the scoped landing shell with accessible carousel controls', () => {
    const wrapper = mount(HomeLandingView, {
      global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } },
    })

    expect(wrapper.classes()).toContain('landing-page')
    expect(wrapper.find('section[aria-label="Academy highlights"]').exists()).toBe(true)
    expect(wrapper.find('[role="group"][aria-label="Hero carousel controls"]').exists()).toBe(true)
    expect(wrapper.find('button[aria-label="Previous slide"]').exists()).toBe(true)
    expect(wrapper.find('button[aria-label="Next slide"]').exists()).toBe(true)

    const dots = wrapper.findAll('button[aria-label^="Show slide"]')
    expect(dots).toHaveLength(3)
    expect(dots[0].attributes('aria-current')).toBe('true')
  })

  it('renders aligned section headings and consistent cards with fallback content', () => {
    const wrapper = mount(HomeLandingView, {
      global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } },
    })

    expect(wrapper.findAll('.landing-section-title').map((node) => node.text())).toEqual(
      expect.arrayContaining([
        'Welcome to Bariton Music Academy',
        'Instrument Syllabi & Disciplines',
        'Featured Conservatory Courses',
        'Meet Our Master Faculty',
        'What Our Students Say',
      ]),
    )
    expect(wrapper.findAll('.landing-card').length).toBeGreaterThanOrEqual(10)
    expect(wrapper.findAll('.landing-eyebrow').length).toBeGreaterThanOrEqual(5)
  })

  it('uses readable dark hero cards and fully clickable featured course cards', () => {
    const wrapper = mount(HomeLandingView, {
      global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } },
    })

    expect(wrapper.findAll('.landing-card-on-dark').length).toBeGreaterThanOrEqual(4)
    expect(wrapper.findAll('.card-stretched-link').length).toBeGreaterThanOrEqual(3)
    expect(wrapper.findAll('.card-above-link').length).toBeGreaterThanOrEqual(3)
  })

  it('advances the carousel when the next control is clicked', async () => {
    const wrapper = mount(HomeLandingView, {
      global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } },
    })

    await wrapper.find('button[aria-label="Next slide"]').trigger('click')

    expect(wrapper.find('.landing-hero-dot-active').attributes('aria-label')).toContain('Show slide 2')
    wrapper.unmount()
  })
})
