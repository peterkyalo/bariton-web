import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { useRoute } from 'vue-router'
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
    vi.mocked(useRoute).mockReturnValue({ params: {}, query: {} })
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
    vi.spyOn(coursesStore, 'recordLessonProgress').mockResolvedValue({})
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

  it('shows plain Previous and Next controls below the lesson stage', async () => {
    const wrapper = await mountPlayer()
    const navigation = wrapper.get('[data-testid="lesson-navigation"]')
    const previous = navigation.get('[data-testid="prev-lesson"]')
    const next = navigation.get('[data-testid="next-lesson"]')

    expect(previous.text()).toBe('Previous')
    expect(next.text()).toBe('Next')
    expect(previous.attributes('title')).toBeUndefined()
    expect(next.attributes('title')).toBeUndefined()
    expect(navigation.classes()).toContain('bg-white')
    expect(previous.classes()).toContain('lesson-nav-btn')
    expect(next.classes()).toContain('lesson-nav-btn')
  })

  it('moves between adjacent accessible lessons and keeps their module context', async () => {
    const wrapper = await mountPlayer()

    await wrapper.get('[data-testid="prev-lesson"]').trigger('click')
    await flushPromises()

    expect(coursesStore.fetchLesson).toHaveBeenCalledWith('lesson-101')
    expect(wrapper.get('[data-testid="prev-lesson"]').attributes('disabled')).toBeDefined()
    expect(wrapper.get('[data-testid="next-lesson"]').text()).toBe('Next')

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
    const pdfLesson = {
      id: 103,
      uuid: 'lesson-103',
      title: 'Score Study',
      type: 'pdf',
      stream_url: 'https://api.test/media/lessons/lesson-103',
      file_name: 'score.pdf',
      is_accessible: true,
      module_id: 2,
    }
    coursesStore.currentLesson = pdfLesson
    coursesStore.currentEnrollment = {
      ...enrollment,
      modules: enrollment.modules.map((module) => (
        module.id === 2
          ? { ...module, lessons: [...module.lessons, pdfLesson] }
          : module
      )),
    }
    vi.mocked(useRoute).mockReturnValue({ params: {}, query: { lesson: 'lesson-103' } })

    const wrapper = await mountPlayer()
    const pdfViewer = wrapper.get('[data-testid="pdf-viewer-stub"]')

    expect(pdfViewer.attributes('data-src')).toBe('https://api.test/media/lessons/lesson-103')
    expect(pdfViewer.attributes('data-dark')).toBe('false')
    expect(pdfViewer.attributes('data-default-open')).toBe('true')
  })

  it('resumes the most recently watched unfinished lesson when no lesson is in the URL', async () => {
    coursesStore.currentEnrollment = {
      ...enrollment,
      progress_map: {
        101: {
          status: 'in_progress',
          progress_percent: 40,
          last_position_seconds: 120,
          last_watched_at: '2026-11-28T10:00:00.000Z',
        },
        102: {
          status: 'in_progress',
          progress_percent: 10,
          last_position_seconds: 15,
          last_watched_at: '2026-11-27T10:00:00.000Z',
        },
      },
    }

    await mountPlayer()

    expect(coursesStore.fetchLesson).toHaveBeenCalledWith('lesson-101')
    expect(coursesStore.currentLesson.uuid).toBe('lesson-101')
    expect(coursesStore.recordLessonProgress).toHaveBeenCalledWith('lesson-101', {
      progress_percent: 40,
      position_seconds: 120,
    })
  })
})
