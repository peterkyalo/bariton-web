<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useCmsStore } from '@/stores/cms'

const route = useRoute()
const cmsStore = useCmsStore()

const page = ref(null)
const loading = ref(true)
const error = ref(null)

const slug = computed(() => route.params.slug || route.meta.slug || 'home')

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }[character]))
}

function inlineFormat(value) {
  return escapeHtml(value)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
}

const formattedContent = computed(() => {
  const content = page.value?.content
  if (!content) return ''

  const blocks = []
  let listItems = []

  const flushList = () => {
    if (listItems.length === 0) return
    blocks.push(`<ul class="landing-muted my-4 ml-5 list-disc space-y-1 leading-relaxed">${listItems.join('')}</ul>`)
    listItems = []
  }

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) {
      flushList()
      continue
    }

    if (line.startsWith('### ')) {
      flushList()
      blocks.push(`<h3 class="mt-8 mb-3 text-xl font-semibold">${inlineFormat(line.slice(4))}</h3>`)
      continue
    }

    if (line.startsWith('## ')) {
      flushList()
      blocks.push(`<h2 class="mt-10 mb-4 border-b border-[var(--landing-line)] pb-2 text-2xl font-semibold">${inlineFormat(line.slice(3))}</h2>`)
      continue
    }

    if (line.startsWith('# ')) {
      flushList()
      blocks.push(`<h2 class="mt-10 mb-4 text-2xl font-semibold">${inlineFormat(line.slice(2))}</h2>`)
      continue
    }

    if (/^[-*]\s+/.test(line)) {
      listItems.push(`<li>${inlineFormat(line.replace(/^[-*]\s+/, ''))}</li>`)
      continue
    }

    flushList()
    blocks.push(`<p class="landing-muted my-4 leading-relaxed">${inlineFormat(line)}</p>`)
  }

  flushList()

  return blocks.join('')
})

async function loadPage() {
  loading.value = true
  error.value = null

  try {
    page.value = await cmsStore.fetchPage(slug.value)
  } catch (err) {
    error.value = err.response?.data?.message || 'This page could not be loaded.'
    page.value = null
  } finally {
    loading.value = false
  }
}

watch(slug, () => loadPage())

onMounted(() => loadPage())
</script>

<template>
  <div class="public-page">
    <div v-if="loading" class="flex min-h-[60vh] flex-col items-center justify-center gap-4" role="status" aria-live="polite">
      <span class="h-10 w-10 animate-spin rounded-full border-4 border-[var(--landing-brass)] border-t-transparent" aria-hidden="true"></span>
      <p class="landing-muted text-sm">Loading page...</p>
    </div>

    <div v-else-if="error || !page" class="mx-auto max-w-xl px-4 py-24 text-center">
      <span class="landing-icon-tile mx-auto flex h-16 w-16 items-center justify-center rounded-full text-xl font-semibold">404</span>
      <h1 class="mt-5 text-2xl">Page Not Found</h1>
      <p class="landing-muted mt-3 text-sm">{{ error || 'The requested page is not published yet.' }}</p>
      <RouterLink to="/" class="landing-btn-primary mt-7 inline-flex px-6 py-2.5 text-sm">Return to Home</RouterLink>
    </div>

    <template v-else>
      <section class="landing-hero landing-text-on-dark py-20 lg:py-24">
        <div class="landing-container text-center">
          <span v-if="page.hero_badge" class="landing-eyebrow landing-eyebrow-on-dark">{{ page.hero_badge }}</span>
          <h1 class="mt-5 text-4xl sm:text-5xl">{{ page.hero_title || page.title }}</h1>
          <p v-if="page.hero_subtitle" class="mx-auto mt-5 max-w-2xl text-base text-slate-200/90 leading-relaxed">{{ page.hero_subtitle }}</p>
          <nav class="mt-7 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-300" aria-label="Breadcrumb">
            <RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink>
            <span aria-hidden="true">/</span>
            <span class="landing-breadcrumb-current font-semibold" aria-current="page">{{ page.title }}</span>
          </nav>
        </div>
      </section>

      <section class="landing-section">
        <div class="landing-container">
          <article class="landing-panel mx-auto max-w-4xl p-8 lg:p-12" v-html="formattedContent"></article>
        </div>
      </section>
    </template>
  </div>
</template>
