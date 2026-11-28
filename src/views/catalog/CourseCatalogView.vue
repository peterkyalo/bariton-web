<template>
  <div class="catalog-page courses-catalog-page min-h-screen bg-[#fbfaf7] font-sans text-slate-800 pb-20">
    <!-- Shared public catalog hero -->
    <header class="catalog-hero relative overflow-hidden bg-[#070d1c] text-white">
      <div aria-hidden="true" class="catalog-hero-glow catalog-glow-brass pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brass-500/15 blur-3xl"></div>
      <div aria-hidden="true" class="catalog-hero-glow catalog-glow-blue pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" class="catalog-breadcrumb mb-6">
          <ol class="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-widest text-white/70">
            <li><RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink></li>
            <li aria-hidden="true" class="text-white/40">/</li>
            <li>Pages</li>
            <li aria-hidden="true" class="text-white/40">/</li>
            <li aria-current="page" class="font-semibold text-brass-200">Courses</li>
          </ol>
        </nav>

        <span class="catalog-eyebrow inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]">
          Conservatory Curriculum
        </span>
        <h1 class="mt-4 max-w-3xl font-serif text-4xl font-bold tracking-tight sm:text-5xl">Explore Our Courses</h1>
        <p class="catalog-lede mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
          Master classical conservatory rigor, East African gospel harmony, strings, voice, and modern jazz with distinguished concert soloists.
        </p>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div class="space-y-10">
        <!-- Search & filter bar -->
        <section
          class="catalog-card rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6"
          aria-label="Course search and filters"
        >
          <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div class="relative flex-1">
              <label for="course-search" class="sr-only">Search courses</label>
              <input
                id="course-search"
                v-model="searchQuery"
                type="text"
                placeholder="Search courses, instruments, repertoire, instructors..."
                class="catalog-input w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-10 text-sm text-slate-800 placeholder-slate-400 transition focus:border-brass-500 focus:outline-none focus:ring-2 focus:ring-brass-500/20"
                @keyup.enter="applyFilters"
              />
              <svg class="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <button
                v-if="searchQuery"
                type="button"
                aria-label="Clear search"
                class="absolute right-3.5 top-3.5 rounded p-0.5 text-slate-400 transition hover:text-slate-700"
                @click="searchQuery = ''; applyFilters()"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div class="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0" role="group" aria-label="Filter by level">
              <button
                v-for="lvl in levels"
                :key="lvl.id"
                type="button"
                :aria-pressed="selectedLevel === lvl.id"
                :class="[
                  'whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-bold transition-all',
                  selectedLevel === lvl.id
                    ? 'catalog-cta border-transparent shadow-md'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-brass-400 hover:text-brass-700'
                ]"
                @click="setLevel(lvl.id)"
              >
                {{ lvl.label }}
              </button>
            </div>

            <div class="flex items-center justify-between gap-2 px-1 text-xs font-semibold text-slate-500 lg:justify-end">
              <span role="status" aria-live="polite">{{ coursesStore.catalog.length }} Courses Found</span>
              <button
                v-if="selectedLevel !== 'all' || searchQuery"
                type="button"
                class="font-bold text-brass-700 hover:underline"
                @click="resetFilters"
              >
                Reset
              </button>
            </div>
          </div>
        </section>

        <!-- Loading state -->
        <div
          v-if="coursesStore.loading"
          role="status"
          class="catalog-card flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-20 shadow-sm"
        >
          <div class="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-brass-200 border-t-brass-600" aria-hidden="true"></div>
          <p class="text-sm font-semibold text-slate-600">Loading conservatory courses...</p>
        </div>

        <!-- Error state -->
        <PublicErrorState
          v-else-if="coursesStore.error"
          title="We couldn't load the catalog"
          :message="coursesStore.error"
          retry-label="Try Again"
          @retry="resetFilters"
        />

        <!-- Empty state -->
        <div
          v-else-if="coursesStore.catalog.length === 0"
          role="status"
          class="catalog-card mx-auto max-w-xl rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-sm"
        >
          <div class="catalog-icon-tile mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl font-bold" aria-hidden="true">
            🎵
          </div>
          <h3 class="font-serif text-xl font-bold text-slate-900">No Courses Found</h3>
          <p class="mt-2 text-sm leading-relaxed text-slate-600">
            We couldn't find any courses matching your search or level filters. Try clearing your filters.
          </p>
          <button type="button" class="catalog-cta mt-6 rounded-xl px-6 py-2.5 text-sm font-bold" @click="resetFilters">
            Reset All Filters
          </button>
        </div>

        <!-- Course cards -->
        <div v-else class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="course in coursesStore.catalog"
            :key="course.id"
            class="catalog-card group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brass-300 hover:shadow-lg"
          >
            <RouterLink
              :to="`/courses/${course.slug}`"
              class="card-stretched-link"
              :aria-label="`Open course details for ${course.title}`"
            ></RouterLink>

            <div class="relative aspect-[16/10] overflow-hidden bg-navy-950">
              <img
                :src="resolveMediaUrl(course.thumbnail_url || course.thumbnail_path) || extractFirstImageUrl(course.description) || getCourseFallbackImage(course.slug)"
                :alt="course.title"
                class="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                loading="lazy"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/20 to-transparent" aria-hidden="true"></div>

              <div class="absolute left-4 top-4">
                <span :class="['catalog-badge rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider', getLevelBadgeClass(course)]">
                  {{ getCourseLevelLabel(course) }}
                </span>
              </div>

              <div
                v-if="course.pricing && course.pricing.bundle_savings_kes > 0"
                class="catalog-badge absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
              >
                Save KES {{ course.pricing.bundle_savings_formatted }}
              </div>

              <div class="absolute inset-x-0 bottom-4 flex flex-wrap justify-center gap-2 px-4 opacity-100 transition-all duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
                <RouterLink
                  :to="`/courses/${course.slug}`"
                  class="card-above-link rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-900 shadow-md transition hover:text-brass-700"
                >
                  View Syllabus
                </RouterLink>
                <RouterLink
                  :to="`/courses/${course.slug}`"
                  class="catalog-cta card-above-link rounded-full px-4 py-2 text-xs font-bold shadow-md"
                >
                  Join Now
                </RouterLink>
              </div>
            </div>

            <div class="flex flex-1 flex-col p-6">
              <div class="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                <div class="flex items-baseline gap-2">
                  <span class="text-2xl font-extrabold tracking-tight text-slate-900">
                    KES {{ course.pricing?.bundle_price_formatted || '—' }}
                  </span>
                  <span v-if="course.pricing?.bundle_price_usd_formatted" class="text-xs font-medium text-slate-400">
                    (${{ course.pricing.bundle_price_usd_formatted }})
                  </span>
                </div>
                <div class="flex items-center gap-1 text-xs text-brass-600" aria-label="Rated 4.9 out of 5">
                  <span aria-hidden="true">★★★★★</span>
                  <span class="text-[11px] font-semibold text-slate-400">(128)</span>
                </div>
              </div>

              <h3 class="mt-3 font-serif text-lg font-bold text-slate-900 transition-colors group-hover:text-brass-700">
                <RouterLink :to="`/courses/${course.slug}`" class="card-above-link hover:text-brass-700">
                  {{ course.title }}
                </RouterLink>
              </h3>

              <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                {{ course.short_description || stripRichTextToPlain(course.description) }}
              </p>

              <div class="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <div class="flex min-w-0 items-center gap-2">
                  <span class="catalog-icon-tile flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" aria-hidden="true">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </span>
                  <span class="truncate font-medium text-slate-700">
                    {{ course.instructors && course.instructors[0] ? course.instructors[0].name : 'Bariton Faculty' }}
                  </span>
                </div>

                <div class="flex shrink-0 items-center gap-2 font-medium">
                  <span class="catalog-icon-tile flex h-7 w-7 items-center justify-center rounded-lg" aria-hidden="true">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </span>
                  <span>{{ course.modules_count || 1 }} Modules</span>
                </div>

                <div class="hidden shrink-0 items-center gap-1.5 font-semibold text-emerald-700 sm:flex">
                  <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Diploma</span>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useCoursesStore } from '@/stores/courses'
import { resolveMediaUrl, extractFirstImageUrl, stripRichTextToPlain } from '@/lib/richText'
import PublicErrorState from '@/components/ui/PublicErrorState.vue'

const coursesStore = useCoursesStore()
const searchQuery = ref('')
const selectedLevel = ref('all')

const levels = [
  { id: 'all', label: 'All Levels' },
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
]

function getCourseFallbackImage(slug) {
  const map = {
    'classical-piano-mastery': 'https://images.unsplash.com/photo-1520523839898-507127b31130?auto=format&fit=crop&w=800&q=80',
    'african-contemporary-gospel-keyboard': 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    'conservatory-cello-performance': 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=800&q=80',
    'vocal-artistry-opera-performance': 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=800&q=80',
    'jazz-improvisation-harmony': 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=800&q=80',
    'acoustic-guitar-african-fingerstyle': 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=800&q=80',
  }
  return map[slug] || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80'
}

function getCourseLevelLabel(course) {
  if (course.modules && course.modules.length > 0) {
    const lvls = course.modules.map(m => m.level)
    if (lvls.includes('beginner') && lvls.includes('advanced')) return 'All Levels'
    if (lvls.includes('advanced')) return 'Advanced'
    if (lvls.includes('intermediate')) return 'Intermediate'
    if (lvls.includes('beginner')) return 'Beginner'
  }
  return 'All Levels'
}

function getLevelBadgeClass(course) {
  const lvl = getCourseLevelLabel(course).toLowerCase()
  if (lvl === 'beginner') return 'catalog-level-badge is-beginner'
  if (lvl === 'intermediate') return 'catalog-level-badge is-intermediate'
  if (lvl === 'advanced') return 'catalog-level-badge is-advanced'
  return 'catalog-level-badge'
}

function setLevel(lvl) {
  selectedLevel.value = lvl
  applyFilters()
}

function applyFilters() {
  const params = {}
  if (searchQuery.value.trim()) {
    params.search = searchQuery.value.trim()
  }
  if (selectedLevel.value !== 'all') {
    params.level = selectedLevel.value
  }
  coursesStore.fetchCatalog(params).catch(() => {})
}

function resetFilters() {
  searchQuery.value = ''
  selectedLevel.value = 'all'
  coursesStore.fetchCatalog().catch(() => {})
}

onMounted(() => {
  coursesStore.fetchCatalog().catch(() => {})
})
</script>

<style scoped>
/* Local public-catalog tokens. Appending to the dashboard-light layer keeps these
   views consistent whether they render under GuestLayout or a signed-in layout. */
@layer dashboard-light {
  .catalog-page,
  .catalog-page :is(h1, h2, h3, h4, h5, h6, p, span, a, li, ol, ul, div, small, strong, label, button, input, select, option, nav, section, article, time) {
    color: #172033 !important;
  }

  .catalog-page.catalog-page {
    color-scheme: light !important;
    background-color: #fbfaf7 !important;
    background-image: none !important;
  }

  /* Prefix with .catalog-page so these declarations outrank the global
     .dashboard-light neutralizer even when component CSS is emitted first. */
  .catalog-page .catalog-hero.catalog-hero,
  .catalog-page .catalog-hero.catalog-hero :is(h1, h2, h3, h4, p, span, a, li, ol, nav, div, small, strong) {
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgb(0 0 0 / 0.45);
  }

  .catalog-page .catalog-hero.catalog-hero {
    background-color: #070d1c !important;
    background-image:
      radial-gradient(760px 420px at 88% 0%, color-mix(in srgb, var(--brand-primary, #d49b38) 26%, transparent), transparent 68%),
      linear-gradient(90deg, #060913 0%, #0b1428 52%, #101b34 100%) !important;
    border-color: rgb(255 255 255 / 0.12) !important;
    box-shadow: 0 20px 45px -30px rgb(6 9 19 / 0.65) !important;
  }

  .catalog-page .catalog-hero .catalog-glow-brass {
    background-color: color-mix(in srgb, var(--brand-primary, #d49b38) 18%, transparent) !important;
    background-image: none !important;
  }

  .catalog-page .catalog-hero .catalog-glow-blue {
    background-color: rgb(37 99 235 / 0.14) !important;
    background-image: none !important;
  }

  .catalog-page .catalog-hero.catalog-hero .catalog-breadcrumb a {
    color: rgb(255 255 255 / 0.82) !important;
  }

  .catalog-page .catalog-hero.catalog-hero .catalog-breadcrumb [aria-hidden="true"] {
    color: rgb(255 255 255 / 0.5) !important;
  }

  .catalog-page .catalog-hero.catalog-hero .catalog-breadcrumb a:hover,
  .catalog-page .catalog-hero.catalog-hero .catalog-breadcrumb [aria-current="page"] {
    color: #f6dcab !important;
  }

  .catalog-page .catalog-hero.catalog-hero .catalog-eyebrow {
    background-color: rgb(6 9 19 / 0.42) !important;
    border-color: rgb(255 255 255 / 0.3) !important;
    color: #f6dcab !important;
  }

  .catalog-page .catalog-hero.catalog-hero .catalog-lede {
    color: rgb(255 255 255 / 0.86) !important;
  }

  .catalog-card {
    background-color: #ffffff !important;
    background-image: none !important;
    border-color: #e7e2d8 !important;
    box-shadow: 0 12px 32px -24px rgb(10 18 36 / 0.45) !important;
  }

  .catalog-icon-tile {
    background-color: color-mix(in srgb, var(--brand-primary, #d49b38) 10%, #ffffff) !important;
    border-color: color-mix(in srgb, var(--brand-primary, #d49b38) 22%, #ffffff) !important;
    color: color-mix(in srgb, var(--brand-primary, #d49b38) 72%, #2b1d05) !important;
  }

  .catalog-badge {
    background-color: color-mix(in srgb, var(--brand-primary, #d49b38) 10%, #ffffff) !important;
    border-color: color-mix(in srgb, var(--brand-primary, #d49b38) 24%, #ffffff) !important;
    color: color-mix(in srgb, var(--brand-primary, #d49b38) 72%, #2b1d05) !important;
  }

  .catalog-page :is(a, button).catalog-cta {
    background-color: var(--brand-primary, #d49b38) !important;
    background-image: linear-gradient(135deg, color-mix(in srgb, var(--brand-primary, #d49b38) 92%, #ffffff), var(--brand-primary, #d49b38)) !important;
    border-color: transparent !important;
    color: #1b1408 !important;
    box-shadow: 0 10px 26px -12px color-mix(in srgb, var(--brand-primary, #d49b38) 70%, transparent) !important;
  }

  .catalog-page :is(input, select).catalog-input {
    background-color: #ffffff !important;
    border-color: #e7e2d8 !important;
    color: #172033 !important;
    box-shadow: none !important;
  }
}
</style>
