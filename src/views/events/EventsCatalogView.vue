<template>
  <div class="catalog-page min-h-screen bg-[#fbfaf7] font-sans text-slate-800 pb-20">
    <!-- Shared public catalog hero -->
    <header class="catalog-hero relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-brass-900 text-white">
      <div aria-hidden="true" class="catalog-hero-glow catalog-glow-brass pointer-events-none absolute -right-20 -bottom-20 h-96 w-96 rounded-full bg-brass-500/15 blur-3xl"></div>
      <div aria-hidden="true" class="catalog-hero-glow catalog-glow-blue pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" class="catalog-breadcrumb mb-6">
          <ol class="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-widest text-white/70">
            <li><RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink></li>
            <li aria-hidden="true" class="text-white/40">/</li>
            <li aria-current="page" class="font-semibold text-brass-200">Workshops &amp; Bootcamps</li>
          </ol>
        </nav>

        <span class="catalog-eyebrow inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]">
          In-Person Intensives &amp; Workshops
        </span>
        <h1 class="mt-4 max-w-4xl font-serif text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
          Experience Live Music Mastery at Bariton
        </h1>
        <p class="catalog-lede mt-4 max-w-3xl text-sm leading-relaxed text-white/75 sm:text-base">
          Accelerate your musicianship through hands-on, in-person bootcamps, masterclasses, and vocal workshops held at BMAS campus studios in Nairobi. Strict seat limits with optional residential lodging.
        </p>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <!-- Loading -->
      <div
        v-if="eventsStore.loading"
        role="status"
        class="catalog-card flex flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200/80 bg-white py-20 shadow-sm"
      >
        <div class="h-12 w-12 animate-spin rounded-full border-4 border-brass-200 border-t-brass-600" aria-hidden="true"></div>
        <p class="text-sm text-slate-600">Loading upcoming bootcamps and workshops...</p>
      </div>

      <!-- Error -->
      <PublicErrorState
        v-else-if="eventsStore.error"
        title="We couldn't load upcoming events"
        :message="eventsStore.error"
        retry-label="Try Again"
        back-href="/"
        back-label="Return Home"
        @retry="loadEvents"
      />

      <!-- Empty -->
      <div
        v-else-if="eventsStore.events.length === 0"
        role="status"
        class="catalog-card mx-auto max-w-xl rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-sm"
      >
        <div class="catalog-icon-tile mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full" aria-hidden="true">
          <svg class="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 class="font-serif text-xl font-semibold text-slate-900">No Upcoming Events Published</h2>
        <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
          New bootcamps and workshops are announced quarterly. Check back soon or join our community newsletter.
        </p>
      </div>

      <!-- Event cards -->
      <div v-else class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="event in eventsStore.events"
          :key="event.id"
          class="catalog-card group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brass-300 hover:shadow-lg"
        >
          <RouterLink
            :to="{ name: 'event-detail', params: { slug: event.slug } }"
            class="card-stretched-link"
            :aria-label="`Open bootcamp details for ${event.title}`"
          ></RouterLink>

          <div class="flex flex-1 flex-col justify-between p-6">
            <div>
              <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span class="catalog-badge rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider">
                  {{ event.type }}
                </span>

                <span v-if="event.is_full" class="catalog-badge rounded-full px-2.5 py-0.5 text-xs font-semibold">
                  Sold Out
                </span>
                <span v-else-if="event.available_seats_count <= 5" class="catalog-badge animate-pulse rounded-full px-2.5 py-0.5 text-xs font-semibold">
                  Only {{ event.available_seats_count }} seats left!
                </span>
                <span v-else class="catalog-badge rounded-full px-2.5 py-0.5 text-xs font-semibold">
                  {{ event.available_seats_count }} seats open
                </span>
              </div>

              <h2 class="line-clamp-2 font-serif text-xl font-bold text-slate-900 transition-colors group-hover:text-brass-700">
                {{ event.title }}
              </h2>

              <p class="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                {{ event.description }}
              </p>
            </div>

            <div class="mt-6 space-y-3 border-t border-slate-100 pt-6 text-xs text-slate-600">
              <div class="flex items-center gap-2.5">
                <span class="catalog-icon-tile flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" aria-hidden="true">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </span>
                <span>{{ formatDateRange(event.start_date, event.end_date) }}</span>
              </div>

              <div class="flex items-center gap-2.5">
                <span class="catalog-icon-tile flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" aria-hidden="true">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </span>
                <span class="truncate">{{ event.venue }}</span>
              </div>

              <div v-if="event.has_accommodation" class="flex items-center gap-2.5 font-medium text-blue-700">
                <span class="catalog-icon-tile flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" aria-hidden="true">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </span>
                <span>Lodging &amp; Meals Package Available</span>
              </div>

              <div class="pt-2">
                <div class="mb-1 flex justify-between text-xs text-slate-500">
                  <span>Capacity</span>
                  <span>{{ event.occupied_seats_count }} / {{ event.capacity }} booked</span>
                </div>
                <div
                  class="h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
                  role="progressbar"
                  :aria-valuenow="event.occupied_seats_count"
                  :aria-valuemin="0"
                  :aria-valuemax="event.capacity"
                  aria-label="Seat occupancy"
                >
                  <div
                    class="h-1.5 rounded-full transition-all duration-500"
                    :class="event.is_full ? 'bg-rose-500' : 'bg-brass-500'"
                    :style="{ width: `${Math.min(100, (event.occupied_seats_count / event.capacity) * 100)}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 p-6">
            <div>
              <span class="block text-xs font-medium text-slate-500">Starting from</span>
              <span class="text-lg font-bold text-slate-900">KES {{ formatCurrency(event.training_fee_kes) }}</span>
            </div>

            <RouterLink
              :to="{ name: 'event-detail', params: { slug: event.slug } }"
              class="catalog-cta card-above-link inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
            >
              <span>{{ event.is_full ? 'Join Waitlist' : 'Reserve Seat' }}</span>
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </RouterLink>
          </div>
        </article>
      </div>
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useEventsStore } from '../../stores/events';
import PublicErrorState from '@/components/ui/PublicErrorState.vue';

const eventsStore = useEventsStore();

async function loadEvents() {
  try {
    await eventsStore.fetchEvents();
  } catch {
    // The store exposes the error state rendered above.
  }
}

onMounted(loadEvents);

function formatCurrency(cents) {
  return (cents / 100).toLocaleString('en-KE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function formatDateRange(startStr, endStr) {
  if (!startStr) return '';
  const start = new Date(startStr);
  const end = endStr ? new Date(endStr) : null;

  const startFormatted = start.toLocaleDateString('en-KE', { month: 'short', day: 'numeric' });
  if (!end) return startFormatted;
  const endFormatted = end.toLocaleDateString('en-KE', { month: 'short', day: 'numeric', year: 'numeric' });
  return `${startFormatted} - ${endFormatted}`;
}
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

  .catalog-hero .catalog-eyebrow {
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
