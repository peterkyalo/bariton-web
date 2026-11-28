import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { useCoursesStore } from '@/stores/courses'
import StudentCoursesView from '@/views/student/StudentCoursesView.vue'

const RouterLinkStub = {
  props: ['to'],
  template: '<a :href="to"><slot /></a>',
}

const enrollment = {
  id: 1,
  uuid: 'enrollment-1',
  path_type: 'standard',
  status: 'active',
  progress_percent: 0,
  progress_map: {},
  course: {
    title: 'Vocal Artistry & Bel Canto Technique',
    slug: 'vocal-artistry-bel-canto-technique',
    short_description: 'Develop a polished, healthy classical voice.',
  },
  modules: [
    {
      id: 21,
      level: 'intermediate',
      title: 'Intermediate: Passing Chords & Tritone Substitutions',
      is_unlocked: true,
      progress_percent: 0,
      lessons: [],
    },
    {
      id: 22,
      level: 'advanced',
      title: 'Advanced: Contemporary African Praise Grooves & Transpositions',
      is_unlocked: true,
      progress_percent: 0,
      lessons: [],
    },
  ],
}

describe('Student enrolled courses contrast', () => {
  let pinia

  beforeEach(() => {
    vi.clearAllMocks()
    pinia = createPinia()
    setActivePinia(pinia)
  })

  it('renders enrolled curriculum modules on light, readable surfaces', async () => {
    const coursesStore = useCoursesStore()
    coursesStore.studentEnrollments = [enrollment]
    vi.spyOn(coursesStore, 'fetchStudentEnrollments').mockResolvedValue([enrollment])

    const wrapper = mount(StudentCoursesView, {
      global: {
        plugins: [pinia],
        stubs: {
          RouterLink: RouterLinkStub,
          'router-link': RouterLinkStub,
        },
      },
    })
    await flushPromises()

    const html = wrapper.html()
    const pills = wrapper.findAll('[data-testid="enrolled-module-pill"]')

    expect(wrapper.text()).toContain('Enrolled Curriculum Modules')
    expect(pills).toHaveLength(2)
    expect(pills[0].text()).toContain('Intermediate: Passing Chords & Tritone Substitutions')
    expect(pills[1].text()).toContain('Advanced: Contemporary African Praise Grooves & Transpositions')

    expect(html).not.toContain('bg-navy-950/70')
    expect(html).not.toContain('bg-navy-950/30')
    expect(html).not.toContain('bg-navy-900/70')
    expect(html).not.toContain('text-white')
    expect(html).not.toContain('text-slate-400')
    expect(html).toContain('text-emerald-700')
  })

  it('keeps unlocked module links pointed at the lesson player', async () => {
    const coursesStore = useCoursesStore()
    coursesStore.studentEnrollments = [enrollment]
    vi.spyOn(coursesStore, 'fetchStudentEnrollments').mockResolvedValue([enrollment])

    const wrapper = mount(StudentCoursesView, {
      global: {
        plugins: [pinia],
        stubs: {
          RouterLink: RouterLinkStub,
          'router-link': RouterLinkStub,
        },
      },
    })
    await flushPromises()

    const links = wrapper.findAll('[data-testid="enrolled-module-pill"]')
    expect(links[0].attributes('href')).toBe('/student/courses/enrollment-1/player?module=21')
    expect(links[1].attributes('href')).toBe('/student/courses/enrollment-1/player?module=22')
  })
})
