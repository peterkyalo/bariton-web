import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { useCoursesStore } from '@/stores/courses'
import LessonPlayerView from '@/views/student/LessonPlayerView.vue'

vi.mock('vue-router', () => ({
  useRoute: vi.fn(() => ({ params: {}, query: {} })),
  useRouter: vi.fn(() => ({ push: vi.fn() })),
  RouterLink: { template: '<a><slot /></a>' },
}))

const RouterLinkStub = {
  props: ['to'],
  template: '<a :href="to"><slot /></a>',
}

const Stub = { template: '<div><slot /></div>' }

const PdfViewerStub = {
  props: ['src', 'title', 'dark', 'defaultOpen'],
  template: '<div data-testid="pdf-viewer-stub" :data-dark="dark" :data-default-open="defaultOpen" :data-src="src"></div>',
}

const enrollment = {
  uuid: 'enrollment-1',
  path_type: 'standard',
  progress_percent: 33,
  progress_map: { 101: { status: 'completed' } },
  course: { title: 'Violin Advanced Training', slug: 'violin-advanced-training', attachments: [] },
  modules: [
    {
      id: 1,
      level: 'beginner',
      title: 'Basic Violin Training',
      is_unlocked: true,
      progress_percent: 0,
      lessons: [
        { id: 101, uuid: 'lesson-101', title: 'Introduction to Violin Training', type: 'youtube', is_accessible: true, module_id: 1 },
      ],
    },
    {
      id: 2,
      level: 'intermediate',
      title: 'Intermediate Violin Training',
      is_unlocked: true,
      progress_percent: 100,
      lessons: [
        { id: 102, uuid: 'lesson-102', title: 'Intermediate Violin Training', type: 'richtext', is_accessible: true, module_id: 2 },
      ],
    },
  ],
}

describe('Lesson player navigation and curriculum contrast', () => {
  let pinia
  let coursesStore

  beforeEach(() => {
    vi.clearAllMocks()
    pinia = createPinia()
    setActivePinia(pinia)
    coursesStore = useCoursesStore()
    coursesStore.currentEnrollment = enrollment
    coursesStore.currentLesson = enrollment.modules[1].lessons[0]
    coursesStore.loading = false
    vi.spyOn(coursesStore, 'fetchLesson').mockImplementation(async (uuid) => {
      const lessons = enrollment.modules.flatMap((module) => module.lessons)
      coursesStore.currentLesson = lessons.find((lesson) => lesson.uuid === uuid) || coursesStore.currentLesson
      return coursesStore.currentLesson
    })
  })

  async function mountPlayer() {
    const wrapper = mount(LessonPlayerView, {
      global: {
        plugins: [pinia],
        stubs: {
          RouterLink: RouterLinkStub,
          'router-link': RouterLinkStub,
          LoadingSpinner: Stub,
          EmptyState: Stub,
          MaterialList: Stub,
          PdfViewer: PdfViewerStub,
        },
      },
    })
    await flushPromises()
    return wrapper
  }

  it('shows clearly labelled previous and next lesson controls below the lesson stage', async () => {
    const wrapper = await mountPlayer()
    const navigation = wrapper.get('[data-testid="lesson-navigation"]')

    expect(navigation.get('[data-testid="prev-lesson"]').text()).toContain('Previous: Introduction to Violin Training')
    expect(navigation.get('[data-testid="next-lesson"]').text()).toBe('Next Lesson')
    expect(navigation.classes()).toContain('bg-white')
    expect(navigation.get('[data-testid="prev-lesson"]').classes()).toContain('lesson-nav-btn')
    expect(navigation.get('[data-testid="next-lesson"]').classes()).toContain('lesson-nav-btn')
  })

  it('moves between adjacent accessible lessons and keeps their module context', async () => {
    const wrapper = await mountPlayer()

    await wrapper.get('[data-testid="prev-lesson"]').trigger('click')
    await flushPromises()

    expect(coursesStore.fetchLesson).toHaveBeenCalledWith('lesson-101')
    expect(wrapper.get('[data-testid="prev-lesson"]').attributes('disabled')).toBeDefined()
    expect(wrapper.get('[data-testid="next-lesson"]').text()).toContain('Next: Intermediate Violin Training')

    await wrapper.get('[data-testid="next-lesson"]').trigger('click')
    await flushPromises()

    expect(coursesStore.fetchLesson).toHaveBeenCalledWith('lesson-102')
  })

  it('renders Course Curriculum modules and type badges on light surfaces', async () => {
    const wrapper = await mountPlayer()
    const html = wrapper.html()
    const curriculum = wrapper.get('[data-testid="course-curriculum"]')
    const modules = wrapper.findAll('[data-testid="curriculum-module"]')

    expect(curriculum.text()).toContain('Course Curriculum')
    expect(modules).toHaveLength(2)
    expect(modules[0].text()).toContain('Level beginner')
    expect(modules[0].text()).toContain('Basic Violin Training')
    expect(modules[1].text()).toContain('Level intermediate')
    expect(modules[1].text()).toContain('Intermediate Violin Training')

    expect(html).not.toContain('bg-navy')
    expect(html).not.toContain('bg-slate-800')
    expect(html).not.toContain('bg-slate-950')
    expect(html).not.toContain('prose-invert')
    const lessonRows = wrapper.findAll('[data-testid="curriculum-lesson"]')
    expect(lessonRows[0].text()).toContain('youtube')
    expect(lessonRows[1].text()).toBe('Intermediate Violin Training')

    expect(html).toContain('bg-slate-50')
    expect(html).toContain('bg-rose-50')
    expect(html).not.toContain('bg-rose-500/20')
    expect(html).not.toContain('bg-emerald-500/20')
  })

  it('opens PDF lessons in the inline reader using the light theme', async () => {
    coursesStore.currentLesson = {
      id: 103,
      uuid: 'lesson-103',
      title: 'Score Study',
      type: 'pdf',
      stream_url: 'https://api.test/media/lessons/lesson-103',
      file_name: 'score.pdf',
      is_accessible: true,
    }

    const wrapper = await mountPlayer()
    const pdfViewer = wrapper.get('[data-testid="pdf-viewer-stub"]')

    expect(pdfViewer.attributes('data-src')).toBe('https://api.test/media/lessons/lesson-103')
    expect(pdfViewer.attributes('data-dark')).toBe('false')
    expect(pdfViewer.attributes('data-default-open')).toBe('true')
  })
})
