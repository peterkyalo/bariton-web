<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

const MIN_ZOOM = 0.5
const MAX_ZOOM = 3
const ZOOM_STEP = 0.25

const props = defineProps({
  src: { type: String, required: true },
  title: { type: String, default: 'PDF Course Material' },
  fileSizeBytes: { type: Number, default: 0 },
  dark: { type: Boolean, default: true },
  defaultOpen: { type: Boolean, default: false },
  heightClass: { type: String, default: 'h-[640px]' },
})

const isOpen = ref(props.defaultOpen)
const isFullscreen = ref(false)
const localBlobUrl = ref('')
const pdfDocument = shallowRef(null)
const currentPage = ref(1)
const pageCount = ref(0)
const loadError = ref('')
const isLoading = ref(false)
const zoom = ref(1.25)
const canvasRef = ref(null)
const fullscreenCanvasRef = ref(null)
let loadGeneration = 0
let previousBodyOverflow = ''
const renderTasks = new WeakMap()
const renderTokens = new WeakMap()

const formattedSize = computed(() => {
  if (!props.fileSizeBytes) return ''
  if (props.fileSizeBytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(props.fileSizeBytes / 1024))} KB`
  }
  return `${(props.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB`
})

const downloadSrc = computed(() => {
  if (!props.src) return ''

  const hashIndex = props.src.indexOf('#')
  const base = hashIndex >= 0 ? props.src.slice(0, hashIndex) : props.src
  const fragment = hashIndex >= 0 ? props.src.slice(hashIndex + 1) : ''
  const separator = base.includes('?') ? '&' : '?'
  const withDownload = /(?:^|[?&])download=/.test(base) ? base : `${base}${separator}download=1`

  return `${withDownload}${fragment ? `#${fragment}` : ''}`
})

const openSrc = computed(() => localBlobUrl.value || props.src)
const effectiveDownloadSrc = computed(() => localBlobUrl.value || downloadSrc.value)
const canGoPrevious = computed(() => currentPage.value > 1)
const canGoNext = computed(() => currentPage.value < pageCount.value)
const zoomPercent = computed(() => `${Math.round(zoom.value * 100)}%`)
const canZoomIn = computed(() => zoom.value < MAX_ZOOM)
const canZoomOut = computed(() => zoom.value > MIN_ZOOM)

const downloadFileName = computed(() => {
  const clean = (props.title || 'course-material.pdf').replace(/[^\w.\- ]+/g, '_')
  return clean.toLowerCase().endsWith('.pdf') ? clean : `${clean}.pdf`
})

function releaseLocalPdf() {
  if (localBlobUrl.value && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(localBlobUrl.value)
  }
  localBlobUrl.value = ''
}

async function destroyDocument() {
  const document = pdfDocument.value
  pdfDocument.value = null
  pageCount.value = 0
  currentPage.value = 1
  if (document && typeof document.destroy === 'function') {
    try {
      await document.destroy()
    } catch (_) {
      // A document that is already destroyed needs no further cleanup.
    }
  }
}

function cancelCanvasRender(canvas) {
  const task = renderTasks.get(canvas)
  if (task && typeof task.cancel === 'function') {
    try {
      task.cancel()
    } catch (_) {
      // The previous render already finished; a fresh render can start safely.
    }
  }
  renderTasks.delete(canvas)
  const token = (renderTokens.get(canvas) || 0) + 1
  renderTokens.set(canvas, token)
  return token
}

async function renderCanvas(canvas, pageNumber) {
  const pdfDoc = pdfDocument.value
  if (!canvas || !pdfDoc) return

  const context = canvas.getContext?.('2d')
  if (!context) return

  const token = cancelCanvasRender(canvas)

  let task = null
  try {
    const page = await pdfDoc.getPage(pageNumber)
    if (pdfDocument.value !== pdfDoc || renderTokens.get(canvas) !== token) return

    const viewport = page.getViewport({ scale: zoom.value })
    canvas.width = Math.floor(viewport.width)
    canvas.height = Math.floor(viewport.height)

    task = page.render({ canvasContext: context, viewport })
    renderTasks.set(canvas, task)
    await task.promise
  } catch (error) {
    if (error?.name !== 'RenderingCancelledException' && import.meta.env.DEV) {
      console.warn('[PdfViewer] Unable to render page:', error)
    }
  } finally {
    if (task && renderTasks.get(canvas) === task) renderTasks.delete(canvas)
  }
}

async function renderVisiblePages() {
  if (!pdfDocument.value) return
  await nextTick()
  const canvases = [canvasRef.value, fullscreenCanvasRef.value].filter(Boolean)
  await Promise.all(canvases.map((canvas) => renderCanvas(canvas, currentPage.value)))
}

async function changePage(delta) {
  const target = currentPage.value + delta
  if (target < 1 || target > pageCount.value) return
  currentPage.value = target
  await renderVisiblePages()
}

function clampZoom(value) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100))
}

async function changeZoom(delta) {
  const next = clampZoom(zoom.value + delta)
  if (next === zoom.value) return
  zoom.value = next
  await renderVisiblePages()
}

async function resetZoom() {
  if (zoom.value === 1) return
  zoom.value = 1
  await renderVisiblePages()
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function onFullscreenKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    isFullscreen.value = false
  }
}

function openFullscreen() {
  isFullscreen.value = true
}

function closeFullscreen() {
  isFullscreen.value = false
}

watch(isFullscreen, async (open, wasOpen) => {
  if (typeof document === 'undefined') return

  if (open) {
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onFullscreenKeydown)

    // The expanded canvas is mounted only after this state change, so it must be
    // painted here — otherwise it stays blank until the page changes.
    if (!wasOpen && pdfDocument.value) {
      await renderVisiblePages()
    }
  } else {
    document.body.style.overflow = previousBodyOverflow
    document.removeEventListener('keydown', onFullscreenKeydown)
  }
})

async function prepareInlinePdf() {
  if (!props.src || typeof fetch !== 'function' || typeof URL.createObjectURL !== 'function') return

  const generation = ++loadGeneration
  isLoading.value = true
  loadError.value = ''

  try {
    let bytes = null
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const response = await fetch(props.src, {
          cache: 'no-store',
          credentials: 'omit',
          headers: { Accept: 'application/pdf' },
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)

        bytes = await response.arrayBuffer()
        break
      } catch (error) {
        if (attempt === 2 || generation !== loadGeneration) throw error
        await wait(300 * (attempt + 1))
      }
    }

    if (generation !== loadGeneration) return

    releaseLocalPdf()
    localBlobUrl.value = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))

    await destroyDocument()

    const document = await pdfjsLib.getDocument({ data: new Uint8Array(bytes) }).promise
    if (generation !== loadGeneration) {
      await document.destroy?.()
      return
    }

    pdfDocument.value = document
    pageCount.value = document.numPages || 0
    currentPage.value = 1
    isLoading.value = false
    await renderVisiblePages()
  } catch (error) {
    if (generation === loadGeneration) {
      if (import.meta.env.DEV) console.warn('[PdfViewer] Unable to render PDF:', error)
      loadError.value = 'The PDF could not be rendered. Use Open in New Tab or Download instead.'
      await destroyDocument()
    }
  } finally {
    if (generation === loadGeneration) isLoading.value = false
  }
}

watch(
  () => props.src,
  async () => {
    loadGeneration += 1
    releaseLocalPdf()
    await destroyDocument()
    loadError.value = ''
    isOpen.value = props.defaultOpen
    isFullscreen.value = false
    if (isOpen.value || isFullscreen.value) {
      await prepareInlinePdf()
    }
  },
)

watch([isOpen, isFullscreen], async ([open, full], [wasOpen, wasFull]) => {
  const becameVisible = (open || full) && !(wasOpen || wasFull)
  if (!becameVisible) return

  if (!pdfDocument.value && !localBlobUrl.value && !isLoading.value) {
    await prepareInlinePdf()
    return
  }

  if (pdfDocument.value) {
    await renderVisiblePages()
  }
})

onMounted(async () => {
  if (isOpen.value || isFullscreen.value) {
    await prepareInlinePdf()
  }
})

onBeforeUnmount(async () => {
  loadGeneration += 1
  if (canvasRef.value) cancelCanvasRender(canvasRef.value)
  if (fullscreenCanvasRef.value) cancelCanvasRender(fullscreenCanvasRef.value)
  releaseLocalPdf()
  await destroyDocument()
  if (isFullscreen.value) {
    document.body.style.overflow = previousBodyOverflow
    document.removeEventListener('keydown', onFullscreenKeydown)
  }
})
</script>

<template>
  <div
    :class="[
      'rounded-xl border overflow-hidden transition',
      dark ? 'bg-navy-950/70 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800',
    ]"
    data-testid="pdf-viewer"
  >
    <div
      :class="[
        'flex flex-col gap-2.5 p-3',
        isOpen
          ? dark
            ? 'border-b border-slate-800 bg-navy-900/80'
            : 'border-b border-slate-200 bg-slate-50'
          : '',
      ]"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <span
            :class="[
              'px-2 py-0.5 rounded font-bold uppercase text-[10px] shrink-0 border',
              dark ? 'bg-sky-500/20 text-sky-400 border-sky-500/30' : 'bg-sky-50 text-sky-700 border-sky-200',
            ]"
          >
            PDF
          </span>
          <span class="text-xs font-semibold truncate" :title="title">{{ title }}</span>
          <span v-if="formattedSize" class="text-[11px] text-slate-400 shrink-0">({{ formattedSize }})</span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="pdf-toggle-btn"
            :class="[
              'px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer',
              isOpen
                ? dark
                  ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                : 'bg-sky-500 text-slate-950 hover:bg-sky-400',
            ]"
            @click="isOpen = !isOpen"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <span>{{ isOpen ? 'Hide Reader' : 'Open & Read PDF' }}</span>
          </button>

          <button
            type="button"
            data-testid="pdf-expand-btn"
            :class="[
              'px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 cursor-pointer border',
              dark
                ? 'bg-navy-900 border-slate-700 text-slate-300 hover:text-white hover:border-slate-600'
                : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200',
            ]"
            title="Open the PDF in a full-screen reader"
            @click="openFullscreen"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
              />
            </svg>
            <span>Expand</span>
          </button>

          <a
            data-testid="pdf-download-link"
            :href="effectiveDownloadSrc"
            :download="downloadFileName"
            :data-download-src="downloadSrc"
            :class="[
              'px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 border cursor-pointer no-underline',
              dark
                ? 'bg-navy-900 border-slate-700 text-slate-300 hover:text-white hover:border-slate-600'
                : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200',
            ]"
            title="Download PDF"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            <span>Download</span>
          </a>

          <a
            data-testid="pdf-open-new-tab"
            :href="openSrc"
            :data-open-src="props.src"
            target="_blank"
            rel="noopener noreferrer"
            class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer no-underline bg-white text-slate-800 border-slate-300 hover:bg-slate-100 transition flex items-center gap-1"
            title="Open PDF in a new tab"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
            <span>Open in New Tab</span>
          </a>
        </div>
      </div>

      <p
        v-if="isOpen"
        :class="['text-[11px]', dark ? 'text-slate-400' : 'text-slate-500']"
      >
        Use the zoom and page controls below to read the score. Expand opens a full-screen reader with the same zoom level. Open in New Tab and Download use the same loaded file.
      </p>
    </div>

    <div
      v-if="isOpen"
      :class="['w-full relative bg-slate-100 flex flex-col', heightClass]"
      data-testid="pdf-inline-container"
    >
      <div v-if="isLoading" class="absolute inset-0 flex items-center justify-center text-sm font-semibold text-slate-600">
        Loading PDF…
      </div>

      <div v-else-if="loadError" class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
        <p class="text-sm font-semibold text-red-700">{{ loadError }}</p>
        <button
          type="button"
          class="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
          @click="prepareInlinePdf"
        >
          Retry
        </button>
      </div>

      <template v-else>
        <div class="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white border-b border-slate-200">
          <div class="flex items-center gap-1.5" role="group" aria-label="PDF zoom controls">
            <button
              type="button"
              data-testid="pdf-zoom-out"
              :disabled="!canZoomOut"
              title="Zoom out"
              aria-label="Zoom out"
              class="w-8 h-8 rounded-md bg-slate-100 border border-slate-300 text-lg leading-none font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              @click="changeZoom(-ZOOM_STEP)"
            >
              −
            </button>
            <button
              type="button"
              data-testid="pdf-zoom-reset"
              title="Reset zoom to 100%"
              aria-label="Reset zoom to 100%"
              class="min-w-[3.5rem] px-2 py-1 rounded-md bg-white border border-slate-300 text-xs font-bold tabular-nums text-slate-700 hover:bg-slate-100 cursor-pointer"
              @click="resetZoom"
            >
              {{ zoomPercent }}
            </button>
            <button
              type="button"
              data-testid="pdf-zoom-in"
              :disabled="!canZoomIn"
              title="Zoom in"
              aria-label="Zoom in"
              class="w-8 h-8 rounded-md bg-slate-100 border border-slate-300 text-lg leading-none font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              @click="changeZoom(ZOOM_STEP)"
            >
              +
            </button>
          </div>
          <span class="text-[11px] text-slate-500 hidden sm:inline">Scroll to read — zoom is shared with the full-screen reader</span>
        </div>

        <div class="flex-1 min-h-0 w-full overflow-auto flex flex-col items-center gap-3 p-4">
          <canvas
            ref="canvasRef"
            data-testid="pdf-canvas"
            class="block h-auto bg-white shadow-sm rounded border border-slate-200"
          ></canvas>

          <div v-if="pageCount > 0" class="sticky bottom-0 flex items-center gap-3 px-3 py-2 rounded-lg bg-white border border-slate-200 shadow-sm">
            <button
              type="button"
              data-testid="pdf-prev-page"
              :disabled="!canGoPrevious"
              class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              @click="changePage(-1)"
            >
              Previous page
            </button>
            <span class="text-xs font-semibold text-slate-700">Page {{ currentPage }} of {{ pageCount }}</span>
            <button
              type="button"
              data-testid="pdf-next-page"
              :disabled="!canGoNext"
              class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              @click="changePage(1)"
            >
              Next page
            </button>
          </div>
        </div>
      </template>
    </div>

    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <section
          v-if="isFullscreen"
          data-testid="pdf-fullscreen-shell"
          role="dialog"
          aria-modal="true"
          :aria-label="`Full screen PDF reader: ${title}`"
          class="dashboard-light fixed inset-0 z-[80] flex flex-col bg-slate-100 text-slate-800"
        >
          <header class="shrink-0 flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 sm:px-5 bg-navy-950 border-b border-white/10 text-white">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold uppercase text-[10px] shrink-0">PDF Reader</span>
              <h3 class="text-sm sm:text-base font-serif font-bold truncate" :title="title">{{ title }}</h3>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
              <div class="flex items-center gap-1.5" role="group" aria-label="PDF zoom controls">
                <button
                  type="button"
                  data-testid="pdf-fullscreen-zoom-out"
                  :disabled="!canZoomOut"
                  title="Zoom out"
                  aria-label="Zoom out"
                  class="w-8 h-8 rounded-md bg-white/10 border border-white/20 text-lg leading-none font-bold text-white hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  @click="changeZoom(-ZOOM_STEP)"
                >
                  −
                </button>
                <button
                  type="button"
                  data-testid="pdf-fullscreen-zoom-reset"
                  title="Reset zoom to 100%"
                  aria-label="Reset zoom to 100%"
                  class="min-w-[3.5rem] px-2 py-1 rounded-md bg-white/10 border border-white/20 text-xs font-bold tabular-nums text-white hover:bg-white/20 cursor-pointer"
                  @click="resetZoom"
                >
                  {{ zoomPercent }}
                </button>
                <button
                  type="button"
                  data-testid="pdf-fullscreen-zoom-in"
                  :disabled="!canZoomIn"
                  title="Zoom in"
                  aria-label="Zoom in"
                  class="w-8 h-8 rounded-md bg-white/10 border border-white/20 text-lg leading-none font-bold text-white hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  @click="changeZoom(ZOOM_STEP)"
                >
                  +
                </button>
              </div>

              <a
                data-testid="pdf-fullscreen-download"
                :href="effectiveDownloadSrc"
                :download="downloadFileName"
                class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/10 border border-white/20 text-white hover:bg-white/20 cursor-pointer no-underline"
              >
                Download PDF
              </a>
              <a
                data-testid="pdf-fullscreen-open"
                :href="openSrc"
                target="_blank"
                rel="noopener noreferrer"
                class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/10 border border-white/20 text-white hover:bg-white/20 cursor-pointer no-underline"
              >
                Open in New Tab
              </a>
              <button
                type="button"
                data-testid="pdf-fullscreen-close"
                class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer"
                @click="closeFullscreen"
              >
                Close Reader
              </button>
            </div>
          </header>

          <div class="flex-1 min-h-0 w-full overflow-auto flex flex-col items-center gap-3 p-3 sm:p-5">
            <div v-if="isLoading" class="flex items-center justify-center py-16 text-sm font-semibold text-slate-600">
              Loading PDF…
            </div>

            <div v-else-if="loadError" class="flex flex-col items-center justify-center gap-3 p-6 text-center">
              <p class="text-sm font-semibold text-red-700">{{ loadError }}</p>
              <button
                type="button"
                class="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                @click="prepareInlinePdf"
              >
                Retry
              </button>
            </div>

            <template v-else>
              <canvas
                ref="fullscreenCanvasRef"
                data-testid="pdf-fullscreen-canvas"
                class="block h-auto bg-white shadow-lg rounded border border-slate-200"
              ></canvas>

              <div v-if="pageCount > 0" class="sticky bottom-0 flex items-center gap-3 px-3 py-2 rounded-lg bg-white border border-slate-200 shadow-sm">
                <button
                  type="button"
                  data-testid="pdf-fullscreen-prev-page"
                  :disabled="!canGoPrevious"
                  class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  @click="changePage(-1)"
                >
                  Previous page
                </button>
                <span class="text-xs font-semibold text-slate-700">Page {{ currentPage }} of {{ pageCount }}</span>
                <button
                  type="button"
                  data-testid="pdf-fullscreen-next-page"
                  :disabled="!canGoNext"
                  class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  @click="changePage(1)"
                >
                  Next page
                </button>
              </div>
            </template>
          </div>
        </section>
      </Transition>
    </Teleport>
  </div>
</template>
