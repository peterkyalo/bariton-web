import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import RichTextEditor from '@/components/ui/RichTextEditor.vue'
import MediaPanel from '@/components/ui/MediaPanel.vue'
import MaterialList from '@/components/ui/MaterialList.vue'
import PdfViewer from '@/components/ui/PdfViewer.vue'
import { useCoursesStore } from '@/stores/courses'

const pdfMocks = vi.hoisted(() => {
  const render = vi.fn(() => ({ promise: Promise.resolve() }))
  const getViewport = vi.fn(() => ({ width: 600, height: 800 }))
  const getPage = vi.fn(async () => ({
    getViewport,
    render,
  }))
  const destroy = vi.fn(async () => {})
  const document = { numPages: 2, getPage, destroy }

  return {
    render,
    getViewport,
    getPage,
    destroy,
    getDocument: vi.fn(() => ({ promise: Promise.resolve(document) })),
    GlobalWorkerOptions: { workerSrc: '' },
  }
})

vi.mock('pdfjs-dist/legacy/build/pdf.mjs', () => ({
  GlobalWorkerOptions: pdfMocks.GlobalWorkerOptions,
  getDocument: pdfMocks.getDocument,
}))

describe('Course & Module Rich Media + Learning Materials Frontend', () => {
  let pinia
  let fetchSpy
  let createObjectURLSpy
  let revokeObjectURLSpy

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    })
    createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:local-pdf')
    revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ({}))
    pdfMocks.getViewport.mockClear()
    pdfMocks.render.mockClear()
  })

  afterEach(() => {
    fetchSpy.mockRestore()
    createObjectURLSpy.mockRestore()
    revokeObjectURLSpy.mockRestore()
  })

  describe('RichTextEditor.vue', () => {
    it('renders write, split view, and preview mode tabs', async () => {
      const wrapper = mount(RichTextEditor, {
        props: {
          modelValue: '# Vocal Warmups\n\nSing descending 5-note scales on *mi-me-ma*.',
        },
      })

      expect(wrapper.text()).toContain('Write')
      expect(wrapper.text()).toContain('Split View')
      expect(wrapper.text()).toContain('Preview')
      expect(wrapper.text()).toContain('words')

      // Check textarea has the text
      const textarea = wrapper.find('textarea')
      expect(textarea.element.value).toContain('Vocal Warmups')
    })

    it('emits update:modelValue when text is typed', async () => {
      const wrapper = mount(RichTextEditor, {
        props: {
          modelValue: '',
        },
      })

      const textarea = wrapper.find('textarea')
      await textarea.setValue('## Polyphonic Counterpoint')

      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')[0]).toEqual(['## Polyphonic Counterpoint'])
    })

    it('renders live HTML preview when switching to preview tab', async () => {
      const wrapper = mount(RichTextEditor, {
        props: {
          modelValue: '### Dynamics Guide\n\nPlay **pianissimo** with a light touch.',
        },
      })

      const buttons = wrapper.findAll('button')
      const previewBtn = buttons.find(b => b.text() === 'Preview')
      expect(previewBtn).toBeTruthy()
      await previewBtn.trigger('click')

      expect(wrapper.html()).toContain('pianissimo')
      expect(wrapper.html()).toContain('Dynamics Guide')
    })

    it('uploads an inline image via coursesStore.uploadEditorImage and inserts markdown image syntax', async () => {
      const coursesStore = useCoursesStore()
      vi.spyOn(coursesStore, 'uploadEditorImage').mockResolvedValue({
        url: '/storage/editor-images/2026/10/fingering-chart.png',
        markdown: '![fingering-chart](/storage/editor-images/2026/10/fingering-chart.png)',
      })

      const wrapper = mount(RichTextEditor, {
        props: {
          modelValue: 'Intro text',
        },
      })

      const imgBtn = wrapper.find('[data-testid="rte-image-btn"]')
      expect(imgBtn.exists()).toBe(true)

      const fileInput = wrapper.find('[data-testid="rte-image-input"]')
      const fakeFile = new File(['png-bytes'], 'fingering-chart.png', { type: 'image/png' })
      Object.defineProperty(fileInput.element, 'files', {
        value: [fakeFile],
      })

      await fileInput.trigger('change')
      await flushPromises()

      expect(coursesStore.uploadEditorImage).toHaveBeenCalledWith(fakeFile)
      const emitted = wrapper.emitted('update:modelValue')
      expect(emitted).toBeTruthy()
      const latestVal = emitted[emitted.length - 1][0]
      expect(latestVal).toContain('![fingering-chart](/storage/editor-images/2026/10/fingering-chart.png)')
    })
  })

  describe('MaterialList.vue', () => {
    it('renders YouTube videos, images, audio tracks, and inline scrollable PDF reader', async () => {
      const attachments = [
        {
          id: 1,
          uuid: 'att-yt',
          kind: 'youtube',
          title: 'Course Trailer Video',
          youtube_video_id: 'Mh4f9AYRCZY',
          embed_url: 'https://www.youtube.com/embed/Mh4f9AYRCZY',
        },
        {
          id: 2,
          uuid: 'att-img',
          kind: 'image',
          title: 'Fretboard Diagram',
          url: '/storage/attachments/fretboard.png',
        },
        {
          id: 3,
          uuid: 'att-aud',
          kind: 'audio',
          title: 'Backing Track in A Minor',
          file_name: 'backing.mp3',
          url: 'https://api.test/media/attachments/att-aud',
        },
        {
          id: 4,
          uuid: 'att-pdf',
          kind: 'pdf',
          title: 'Complete Syllabus Score PDF',
          file_name: 'syllabus.pdf',
          url: 'https://api.test/media/attachments/att-pdf',
        },
      ]

      const wrapper = mount(MaterialList, {
        props: {
          attachments,
          dark: true,
        },
      })

      expect(wrapper.text()).toContain('Course Trailer Video')
      expect(wrapper.find('iframe').attributes('src')).toContain('Mh4f9AYRCZY')
      expect(wrapper.text()).toContain('Fretboard Diagram')
      expect(wrapper.text()).toContain('Backing Track in A Minor')
      expect(wrapper.find('audio').attributes('src')).toBe('https://api.test/media/attachments/att-aud')
      expect(wrapper.text()).toContain('Complete Syllabus Score PDF')

      // Click "Open & Read PDF" inside MaterialList to open inline scrollable PDF reader
      const toggleBtn = wrapper.find('[data-testid="pdf-toggle-btn"]')
      expect(toggleBtn.exists()).toBe(true)
      await toggleBtn.trigger('click')
      await flushPromises()

      expect(wrapper.get('[data-testid="pdf-inline-container"]').classes()).toContain('bg-slate-100')
      expect(wrapper.get('[data-testid="pdf-canvas"]').exists()).toBe(true)
      expect(pdfMocks.getDocument).toHaveBeenCalled()
    })
  })

  describe('PdfViewer.vue', () => {
    it('supports defaultOpen inline reading and fullscreen modal reader', async () => {
      const wrapper = mount(PdfViewer, {
        props: {
          src: 'https://api.test/media/lessons/lesson-pdf-1',
          title: 'Bach Cello Suite No. 1 Score.pdf',
          fileSizeBytes: 512000,
          defaultOpen: true,
        },
        global: {
          stubs: {
            teleport: true,
          },
        },
      })

      await flushPromises()

      // The canvas reader is rendered from fetched bytes when defaultOpen is true
      expect(wrapper.get('[data-testid="pdf-inline-container"]').exists()).toBe(true)
      expect(wrapper.get('[data-testid="pdf-canvas"]').exists()).toBe(true)
      expect(wrapper.text()).toContain('500 KB')
      expect(wrapper.text()).toContain('Page 1 of 2')

      // Clicking Expand opens the fullscreen modal reader
      await wrapper.find('[data-testid="pdf-expand-btn"]').trigger('click')
      await flushPromises()
      expect(wrapper.get('[data-testid="pdf-fullscreen-canvas"]').exists()).toBe(true)
    })

    it('zooms pages in and out, resets, and shares the zoom level with the full-screen reader', async () => {
      const wrapper = mount(PdfViewer, {
        props: {
          src: 'https://api.test/media/lessons/lesson-zoom-pdf',
          title: 'Zoom Score.pdf',
          defaultOpen: true,
        },
        global: { stubs: { teleport: true } },
      })

      await flushPromises()

      const zoomLabel = () => wrapper.get('[data-testid="pdf-zoom-reset"]').text().trim()
      expect(zoomLabel()).toBe('125%')
      expect(pdfMocks.getViewport).toHaveBeenLastCalledWith({ scale: 1.25 })

      await wrapper.get('[data-testid="pdf-zoom-in"]').trigger('click')
      await flushPromises()
      expect(zoomLabel()).toBe('150%')
      expect(pdfMocks.getViewport).toHaveBeenLastCalledWith({ scale: 1.5 })

      await wrapper.get('[data-testid="pdf-zoom-out"]').trigger('click')
      await flushPromises()
      expect(zoomLabel()).toBe('125%')
      expect(pdfMocks.getViewport).toHaveBeenLastCalledWith({ scale: 1.25 })

      await wrapper.get('[data-testid="pdf-zoom-reset"]').trigger('click')
      await flushPromises()
      expect(zoomLabel()).toBe('100%')
      expect(pdfMocks.getViewport).toHaveBeenLastCalledWith({ scale: 1 })

      await wrapper.get('[data-testid="pdf-expand-btn"]').trigger('click')
      await flushPromises()
      expect(wrapper.get('[data-testid="pdf-fullscreen-zoom-reset"]').text().trim()).toBe('100%')

      await wrapper.get('[data-testid="pdf-fullscreen-zoom-in"]').trigger('click')
      await flushPromises()
      expect(wrapper.get('[data-testid="pdf-fullscreen-zoom-reset"]').text().trim()).toBe('125%')
      expect(zoomLabel()).toBe('125%')
      expect(pdfMocks.getViewport).toHaveBeenLastCalledWith({ scale: 1.25 })
    })

    it('keeps zoom within its limits and disables the limit controls', async () => {
      const wrapper = mount(PdfViewer, {
        props: {
          src: 'https://api.test/media/lessons/lesson-zoom-limits.pdf',
          defaultOpen: true,
        },
        global: { stubs: { teleport: true } },
      })

      await flushPromises()

      for (let i = 0; i < 12; i += 1) {
        await wrapper.get('[data-testid="pdf-zoom-in"]').trigger('click')
      }
      await flushPromises()
      expect(wrapper.get('[data-testid="pdf-zoom-reset"]').text().trim()).toBe('300%')
      expect(wrapper.get('[data-testid="pdf-zoom-in"]').attributes('disabled')).toBeDefined()

      for (let i = 0; i < 16; i += 1) {
        await wrapper.get('[data-testid="pdf-zoom-out"]').trigger('click')
      }
      await flushPromises()
      expect(wrapper.get('[data-testid="pdf-zoom-reset"]').text().trim()).toBe('50%')
      expect(wrapper.get('[data-testid="pdf-zoom-out"]').attributes('disabled')).toBeDefined()
    })

    it('paints the expanded canvas immediately when the reader opens', async () => {
      const wrapper = mount(PdfViewer, {
        props: {
          src: 'https://api.test/media/lessons/lesson-instant-render.pdf',
          title: 'Instant Score.pdf',
          defaultOpen: true,
        },
        global: { stubs: { teleport: true } },
      })

      await flushPromises()
      expect(wrapper.get('[data-testid="pdf-canvas"]').element.width).toBe(600)

      await wrapper.get('[data-testid="pdf-expand-btn"]').trigger('click')
      await flushPromises()

      const fullscreenCanvas = wrapper.get('[data-testid="pdf-fullscreen-canvas"]')
      expect(fullscreenCanvas.element.width).toBe(600)
      expect(fullscreenCanvas.element.height).toBe(800)
    })

    it('expands into a viewport-sized reader with zoom controls and a working close button', async () => {
      const originalOverflow = document.body.style.overflow
      const wrapper = mount(PdfViewer, {
        props: {
          src: 'https://api.test/media/lessons/lesson-big-reader.pdf',
          title: 'Large Score.pdf',
          defaultOpen: true,
        },
        global: { stubs: { teleport: true } },
      })

      await flushPromises()
      await wrapper.get('[data-testid="pdf-expand-btn"]').trigger('click')
      await flushPromises()

      const shell = wrapper.get('[data-testid="pdf-fullscreen-shell"]')
      expect(shell.classes()).toContain('fixed')
      expect(shell.classes()).toContain('inset-0')
      expect(shell.classes()).toContain('z-[80]')
      expect(wrapper.get('[data-testid="pdf-fullscreen-canvas"]').exists()).toBe(true)
      expect(wrapper.get('[data-testid="pdf-fullscreen-zoom-in"]').exists()).toBe(true)
      expect(document.body.style.overflow).toBe('hidden')

      await wrapper.get('[data-testid="pdf-fullscreen-close"]').trigger('click')
      await new Promise((resolve) => setTimeout(resolve, 200))
      await flushPromises()
      expect(wrapper.find('[data-testid="pdf-fullscreen-shell"]').exists()).toBe(false)
      expect(document.body.style.overflow).toBe(originalOverflow)
    })

    it('renders a light canvas reader and offers real open/download links', async () => {
      const src = 'https://api.test/media/lessons/lesson-light-pdf'

      const wrapper = mount(PdfViewer, {
        props: {
          src,
          title: 'Light Theme Score.pdf',
          dark: false,
          defaultOpen: true,
        },
        global: { stubs: { teleport: true } },
      })

      await flushPromises()

      const container = wrapper.get('[data-testid="pdf-inline-container"]')
      expect(container.classes()).toContain('bg-slate-100')
      expect(container.classes()).not.toContain('bg-slate-900')
      expect(wrapper.get('[data-testid="pdf-canvas"]').classes()).toContain('bg-white')

      const openLink = wrapper.get('[data-testid="pdf-open-new-tab"]')
      expect(openLink.attributes('href')).toBe('blob:local-pdf')
      expect(openLink.attributes('data-open-src')).toBe(src)
      expect(openLink.attributes('target')).toBe('_blank')
      expect(openLink.attributes('rel')).toBe('noopener noreferrer')

      const downloadLink = wrapper.get('[data-testid="pdf-download-link"]')
      expect(downloadLink.attributes('href')).toBe('blob:local-pdf')
      expect(downloadLink.attributes('data-download-src')).toBe(`${src}?download=1`)
      expect(downloadLink.attributes('download')).toBe('Light Theme Score.pdf')
    })

    it('prepares a same-origin blob reader and backs the viewer actions with that blob', async () => {
      const src = 'https://api.test/media/lessons/direct-pdf?expires=123&signature=abc'

      const wrapper = mount(PdfViewer, {
        props: {
          src,
          title: 'Direct Score.pdf',
          dark: false,
          defaultOpen: true,
        },
        global: { stubs: { teleport: true } },
      })

      await flushPromises()

      expect(fetchSpy).toHaveBeenCalledWith(src, expect.objectContaining({
        credentials: 'omit',
        cache: 'no-store',
      }))
      expect(createObjectURLSpy).toHaveBeenCalled()
      expect(wrapper.get('[data-testid="pdf-canvas"]').exists()).toBe(true)

      const downloadLink = wrapper.get('[data-testid="pdf-download-link"]')
      expect(downloadLink.attributes('data-download-src')).toBe(`${src}&download=1`)
      expect(downloadLink.attributes('href')).toBe('blob:local-pdf')
      expect(downloadLink.attributes('download')).toBe('Direct Score.pdf')

      const openLink = wrapper.get('[data-testid="pdf-open-new-tab"]')
      expect(openLink.attributes('data-open-src')).toBe(src)
      expect(openLink.attributes('href')).toBe('blob:local-pdf')
      expect(openLink.attributes('target')).toBe('_blank')
    })

    it('retries a temporary fetch failure before showing an error', async () => {
      fetchSpy
        .mockRejectedValueOnce(new Error('temporary network failure'))
        .mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) })

      const wrapper = mount(PdfViewer, {
        props: {
          src: 'https://api.test/media/lessons/retry-pdf',
          title: 'Retry Score.pdf',
          dark: false,
          defaultOpen: true,
        },
        global: { stubs: { teleport: true } },
      })

      await new Promise((resolve) => setTimeout(resolve, 500))
      await flushPromises()

      expect(fetchSpy).toHaveBeenCalledTimes(2)
      expect(wrapper.get('[data-testid="pdf-canvas"]').exists()).toBe(true)
      expect(wrapper.text()).not.toContain('could not be rendered')
    })
  })

  describe('MediaPanel.vue', () => {
    it('displays cover image and allows adding a YouTube attachment to a course or module', async () => {
      const coursesStore = useCoursesStore()
      vi.spyOn(coursesStore, 'addAttachment').mockResolvedValue({
        id: 99,
        kind: 'youtube',
        title: 'Module 1 Overview',
        youtube_video_id: 'Mh4f9AYRCZY',
      })

      const wrapper = mount(MediaPanel, {
        props: {
          ownerType: 'module',
          owner: {
            id: 42,
            title: 'Beginner Fundamentals',
            image_url: '/storage/modules/covers/mod42.jpg',
            attachments: [],
          },
        },
      })

      expect(wrapper.text()).toContain('Module Image')
      expect(wrapper.find('img').attributes('src')).toBe('/storage/modules/covers/mod42.jpg')

      const inputs = wrapper.findAll('input[type="text"]')
      await inputs[0].setValue('Module 1 Overview')
      await wrapper.find('[data-testid="material-youtube"]').setValue('https://youtu.be/Mh4f9AYRCZY')

      await wrapper.find('[data-testid="add-material-btn"]').trigger('click')
      await flushPromises()

      expect(coursesStore.addAttachment).toHaveBeenCalledTimes(1)
      expect(wrapper.emitted('changed')).toBeTruthy()
    })
  })
})

