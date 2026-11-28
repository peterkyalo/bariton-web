<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import Modal from './Modal.vue'

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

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
const canvasRef = ref(null)
const fullscreenCanvasRef = ref(null)
let loadGeneration = 0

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

async function renderCanvas(canvas, pageNumber) {
  const document = pdfDocument.value
  if (!canvas || !document) return

  const context = canvas.getContext?.('2d')
  if (!context) return

  const page = await document.getPage(pageNumber)
  const viewport = page.getViewport({ scale: 1.25 })
  canvas.width = Math.floor(viewport.width)
  canvas.height = Math.floor(viewport.height)

  await page.render({ canvasContext: context, viewport }).promise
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

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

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
  releaseLocalPdf()
  await destroyDocument()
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
            title="Read in full-screen modal"
            @click="isFullscreen = true"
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
        Use the page controls below to read the score. Open in New Tab and Download use the same loaded file.
      </p>
    </div>

    <div
      v-if="isOpen"
      :class="['w-full relative bg-slate-100', heightClass]"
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

      <div v-else class="w-full h-full overflow-auto flex flex-col items-center gap-3 p-4">
        <canvas
          ref="canvasRef"
          data-testid="pdf-canvas"
          class="max-w-full h-auto bg-white shadow-sm rounded border border-slate-200"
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
    </div>

    <Modal :open="isFullscreen" :show="isFullscreen" max-width="max-w-6xl" @close="isFullscreen = false">
      <div class="p-4 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-700">
          <div class="flex items-center gap-2 min-w-0">
            <span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-400 font-bold uppercase text-xs">PDF Reader</span>
            <h3 class="text-base sm:text-lg font-serif font-bold text-white truncate">{{ title }}</h3>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <a
              :href="effectiveDownloadSrc"
              :download="downloadFileName"
              class="btn btn-secondary text-xs py-1.5 px-3 cursor-pointer no-underline"
            >
              Download PDF
            </a>
            <a
              :href="openSrc"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-secondary text-xs py-1.5 px-3 cursor-pointer no-underline"
            >
              Open in New Tab
            </a>
            <button type="button" class="btn btn-primary text-xs py-1.5 px-3 font-bold cursor-pointer" @click="isFullscreen = false">
              Close Reader
            </button>
          </div>
        </div>

        <div class="w-full rounded-xl overflow-hidden border border-slate-700 bg-slate-100 min-h-[70vh] flex flex-col items-center gap-3 p-4">
          <canvas
            ref="fullscreenCanvasRef"
            data-testid="pdf-fullscreen-canvas"
            class="max-w-full h-auto bg-white shadow-sm rounded border border-slate-200"
          ></canvas>

          <div v-if="pageCount > 0" class="flex items-center gap-3 px-3 py-2 rounded-lg bg-white border border-slate-200">
            <button
              type="button"
              :disabled="!canGoPrevious"
              class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              @click="changePage(-1)"
            >
              Previous page
            </button>
            <span class="text-xs font-semibold text-slate-700">Page {{ currentPage }} of {{ pageCount }}</span>
            <button
              type="button"
              :disabled="!canGoNext"
              class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              @click="changePage(1)"
            >
              Next page
            </button>
          </div>
        </div>
      </div>
    </Modal>
  </div>
</template>
