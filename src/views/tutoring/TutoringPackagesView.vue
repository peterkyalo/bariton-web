<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTutoringStore } from '../../stores/tutoring'
import { useAuthStore } from '../../stores/auth'
import PublicErrorState from '@/components/ui/PublicErrorState.vue'

const router = useRouter()
const tutoringStore = useTutoringStore()
const authStore = useAuthStore()

const loading = ref(false)
const selectedCurrency = ref('KES')

async function loadPackages() {
  loading.value = true
  try {
    await tutoringStore.fetchPackages()
  } catch {
    // handled in store
  } finally {
    loading.value = false
  }
}

onMounted(loadPackages)

const packages = computed(() => tutoringStore.packages)

function formatMoney(amount, currency = 'KES') {
  const majorUnits = Number(amount) / 100
  if (currency === 'KES') {
    return `KES ${majorUnits.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }
  const usdAmount = majorUnits / 130
  return `$${usdAmount.toFixed(2)}`
}

function handleBookPackage(pkg) {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: `/tutoring` } })
    return
  }
  // Route to checkout with tutoring_package item
  router.push({
    name: 'checkout',
    query: {
      type: 'tutoring_package',
      id: pkg.id,
      slug: pkg.slug,
    },
  })
}
</script>

<template>
  <div class="catalog-page min-h-screen bg-[#fbfaf7] font-sans text-slate-800 pb-20">
    <!-- Shared public catalog hero -->
    <header class="catalog-hero relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-brass-900 text-white">
      <div aria-hidden="true" class="catalog-hero-glow catalog-glow-brass pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brass-500/15 blur-3xl"></div>
      <div aria-hidden="true" class="catalog-hero-glow catalog-glow-blue pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" class="catalog-breadcrumb mb-6">
          <ol class="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-widest text-white/70">
            <li><RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink></li>
            <li aria-hidden="true" class="text-white/40">/</li>
            <li aria-current="page" class="font-semibold text-brass-200">Tutoring</li>
          </ol>
        </nav>

        <div class="mx-auto max-w-4xl text-center sm:text-left">
          <span class="catalog-eyebrow inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Elite 1-on-1 Mentorship
          </span>
          <h1 class="mt-4 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
            Private Studio Tutoring &amp; Technique Coaching
          </h1>
          <p class="catalog-lede mt-4 text-base leading-relaxed text-white/75 sm:text-lg">
            Book tailored one-on-one sessions with Bariton's master vocal coaches, instrumental virtuosos, and audio engineers. Available via Zoom, Google Meet, or at our Nairobi state-of-the-art studio.
          </p>

          <div class="mt-6 flex flex-wrap items-center justify-center gap-2 sm:justify-start" role="group" aria-label="Display currency">
            <span class="text-xs font-medium text-white/70">Display currency:</span>
            <button
              type="button"
              :aria-pressed="selectedCurrency === 'KES'"
              :class="selectedCurrency === 'KES' ? 'catalog-cta' : 'catalog-badge-on-dark'"
              class="rounded-lg px-2.5 py-1 text-xs font-semibold transition-all"
              @click="selectedCurrency = 'KES'"
            >
              KES (KSh)
            </button>
            <button
              type="button"
              :aria-pressed="selectedCurrency === 'USD'"
              :class="selectedCurrency === 'USD' ? 'catalog-cta' : 'catalog-badge-on-dark'"
              class="rounded-lg px-2.5 py-1 text-xs font-semibold transition-all"
              @click="selectedCurrency = 'USD'"
            >
              USD ($)
            </button>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div class="space-y-12">
        <!-- Loading -->
        <div
          v-if="loading"
          role="status"
          class="catalog-card flex flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200/80 bg-white py-20 shadow-sm"
        >
          <div class="h-12 w-12 animate-spin rounded-full border-4 border-brass-200 border-t-brass-600" aria-hidden="true"></div>
          <p class="text-sm font-semibold text-slate-600">Loading tutoring packages...</p>
        </div>

        <!-- Error -->
        <PublicErrorState
          v-else-if="tutoringStore.error"
          title="We couldn't load tutoring packages"
          :message="tutoringStore.error"
          retry-label="Try Again"
          back-href="/"
          back-label="Return Home"
          @retry="loadPackages"
        />

        <!-- Packages -->
        <div v-else-if="packages.length > 0" class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="pkg in packages"
            :key="pkg.id"
            class="catalog-card group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brass-300 hover:shadow-lg sm:p-8"
          >
            <div
              v-if="pkg.session_count === 5"
              class="catalog-cta absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-bold uppercase shadow-md"
            >
              Most Popular
            </div>

            <div>
              <div class="mb-4 flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <h2 class="font-serif text-xl font-bold text-slate-900 transition-colors group-hover:text-brass-700">
                    {{ pkg.title }}
                  </h2>
                  <p v-if="pkg.course" class="mt-0.5 text-xs font-medium text-brass-700">
                    {{ pkg.course.title }}
                  </p>
                  <p v-else class="mt-0.5 text-xs font-medium text-slate-500">
                    All Academy Instruments &amp; Vocals
                  </p>
                </div>
                <span class="catalog-badge shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium">
                  {{ pkg.session_count }} {{ pkg.session_count === 1 ? 'Session' : 'Sessions' }}
                </span>
              </div>

              <p class="mb-6 line-clamp-3 text-sm leading-relaxed text-slate-600">
                {{ pkg.description || 'Comprehensive 1-on-1 private instruction tailored to your artistic and technical goals.' }}
              </p>

              <div class="mb-6 border-b border-slate-100 pb-6">
                <div class="flex flex-wrap items-baseline gap-2">
                  <span class="font-serif text-3xl font-extrabold text-slate-900">
                    {{ formatMoney(pkg.price_kes, selectedCurrency) }}
                  </span>
                  <span class="text-xs font-medium text-slate-500">total package</span>
                </div>
                <p class="mt-1 text-xs text-slate-500">
                  Valid for {{ pkg.validity_days }} days from checkout (Africa/Nairobi time)
                </p>
              </div>

              <ul class="mb-8 space-y-3 text-xs text-slate-600">
                <li class="flex items-center gap-2">
                  <span class="catalog-icon-tile flex h-5 w-5 shrink-0 items-center justify-center rounded-full" aria-hidden="true">
                    <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span>60-Minute private lesson + 15m buffer transition</span>
                </li>
                <li class="flex items-center gap-2">
                  <span class="catalog-icon-tile flex h-5 w-5 shrink-0 items-center justify-center rounded-full" aria-hidden="true">
                    <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span>Choice of Zoom, Google Meet, or Nairobi Studio</span>
                </li>
                <li class="flex items-center gap-2">
                  <span class="catalog-icon-tile flex h-5 w-5 shrink-0 items-center justify-center rounded-full" aria-hidden="true">
                    <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span>Flexible rescheduling (24h advance notice)</span>
                </li>
                <li class="flex items-center gap-2">
                  <span class="catalog-icon-tile flex h-5 w-5 shrink-0 items-center justify-center rounded-full" aria-hidden="true">
                    <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span>Full credit protection if instructor reschedules</span>
                </li>
              </ul>
            </div>

            <button
              @click="handleBookPackage(pkg)"
              class="catalog-cta flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brass-500/50"
            >
              <span>Get Package</span>
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </article>
        </div>

        <!-- Empty state -->
        <div
          v-else
          role="status"
          class="catalog-card mx-auto max-w-xl rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-sm"
        >
          <div class="catalog-icon-tile mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl" aria-hidden="true">
            <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <p class="text-sm text-slate-600">No tutoring packages are currently active. Please check back shortly.</p>
        </div>

        <!-- FAQ & policy -->
        <section class="catalog-card mx-auto max-w-4xl space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <h2 class="flex items-center gap-2 font-serif text-lg font-bold text-slate-900">
            <span class="catalog-icon-tile flex h-7 w-7 items-center justify-center rounded-lg" aria-hidden="true">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
            Tutoring Policy &amp; Fair Scheduling
          </h2>
          <div class="grid grid-cols-1 gap-6 text-xs text-slate-600 md:grid-cols-2 sm:text-sm">
            <div class="space-y-1">
              <h3 class="font-semibold text-slate-900">How do bookings work?</h3>
              <p class="text-slate-600">After purchasing a package, session credits are loaded into your student account. You pick an instructor and select open slots in the calendar.</p>
            </div>
            <div class="space-y-1">
              <h3 class="font-semibold text-slate-900">What is the rescheduling policy?</h3>
              <p class="text-slate-600">Students may reschedule free of charge up to 24 hours prior to the session. Emergency medical waivers are accommodated with stated reasons.</p>
            </div>
            <div class="space-y-1">
              <h3 class="font-semibold text-slate-900">What if my instructor cancels?</h3>
              <p class="text-slate-600">Your session credit is immediately restored to your account, and your package expiry is protected so you can rebook anytime.</p>
            </div>
            <div class="space-y-1">
              <h3 class="font-semibold text-slate-900">Studio &amp; Online Modes</h3>
              <p class="text-slate-600">Choose online video conferencing (Zoom or Google Meet with direct links) or physical attendance at our Nairobi music studios.</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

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

  .catalog-hero,
  .catalog-hero :is(h1, h2, h3, h4, p, span, a, li, ol, nav, div, small, strong) {
    color: #ffffff !important;
  }

  .catalog-hero {
    background-color: #0a1224 !important;
    background-image:
      radial-gradient(900px 480px at 82% 12%, color-mix(in srgb, var(--brand-primary, #d49b38) 24%, transparent), transparent 65%),
      linear-gradient(135deg, #060913 0%, #14203b 52%, color-mix(in srgb, var(--brand-primary, #d49b38) 42%, #060913) 100%) !important;
    border-color: color-mix(in srgb, var(--brand-primary, #d49b38) 24%, transparent) !important;
    box-shadow: 0 20px 45px -30px rgb(6 9 19 / 0.65) !important;
  }

  .catalog-hero .catalog-breadcrumb a {
    color: rgb(255 255 255 / 0.72) !important;
  }

  .catalog-hero .catalog-breadcrumb a:hover,
  .catalog-hero .catalog-breadcrumb [aria-current="page"] {
    color: color-mix(in srgb, var(--brand-primary, #d49b38) 72%, #ffffff) !important;
  }

  .catalog-hero .catalog-eyebrow,
  .catalog-hero .catalog-badge-on-dark {
    background-color: rgb(255 255 255 / 0.08) !important;
    border-color: rgb(255 255 255 / 0.24) !important;
    color: color-mix(in srgb, var(--brand-primary, #d49b38) 72%, #ffffff) !important;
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
}
</style>
