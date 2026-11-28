<template>
  <div class="event-detail-view catalog-page min-h-screen bg-[#fbfaf7] font-sans text-slate-800 pb-20">
    <!-- Shared public catalog hero -->
    <header class="catalog-hero relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-brass-900 text-white">
      <div aria-hidden="true" class="catalog-hero-glow catalog-glow-brass pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brass-500/15 blur-3xl"></div>
      <div aria-hidden="true" class="catalog-hero-glow catalog-glow-blue pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" class="catalog-breadcrumb mb-6">
          <ol class="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-widest text-white/70">
            <li><RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink></li>
            <li aria-hidden="true" class="text-white/40">/</li>
            <li><RouterLink :to="{ name: 'events-catalog' }" class="transition-colors hover:text-white">Workshops &amp; Bootcamps</RouterLink></li>
            <li aria-hidden="true" class="text-white/40">/</li>
            <li aria-current="page" class="max-w-xs truncate font-semibold text-brass-200">
              {{ event?.title || 'Event Details' }}
            </li>
          </ol>
        </nav>

        <div v-if="eventsStore.loading && !event" role="status" class="py-16 text-center">
          <LoadingSpinner text="Loading workshop details..." />
        </div>

        <div v-else-if="eventsStore.error && !event" role="alert" class="py-12 text-center">
          <p class="text-sm text-white/80">{{ eventsStore.error }}</p>
          <RouterLink :to="{ name: 'events-catalog' }" class="catalog-cta mt-5 inline-flex rounded-xl px-5 py-2.5 text-sm font-bold">
            Return to Events Catalog
          </RouterLink>
        </div>

        <div v-else-if="!event" role="alert" class="py-12 text-center">
          <EmptyState
            title="Event not found"
            description="The workshop or bootcamp you are looking for does not exist or has passed."
          >
            <RouterLink :to="{ name: 'events-catalog' }" class="catalog-cta mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold">
              Return to Events Catalog
            </RouterLink>
          </EmptyState>
        </div>

        <div v-else class="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div class="space-y-5 lg:col-span-8">
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="catalog-badge-on-dark rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
                In-Person {{ event.type }}
              </span>

              <span v-if="event.is_full" class="catalog-badge-on-dark rounded-full px-3 py-0.5 text-xs font-bold">
                Fully Booked
              </span>
              <span v-else-if="event.available_seats_count <= 5" class="catalog-badge-on-dark animate-pulse rounded-full px-3 py-0.5 text-xs font-bold">
                Only {{ event.available_seats_count }} Seats Remaining!
              </span>
              <span v-else class="catalog-badge-on-dark rounded-full px-3 py-0.5 text-xs font-semibold">
                {{ event.available_seats_count }} Seats Open
              </span>

              <span v-if="event.has_accommodation" class="catalog-badge-on-dark rounded-full px-3 py-0.5 text-xs font-semibold">
                Residence Lodging Available
              </span>
            </div>

            <h1 class="max-w-4xl font-serif text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              {{ event.title }}
            </h1>

            <p class="max-w-3xl text-base font-light leading-relaxed text-white/75 sm:text-lg">
              {{ event.description }}
            </p>

            <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-white/15 pt-4 text-xs text-white/75 sm:text-sm">
              <div class="flex items-center gap-3">
                <span class="catalog-icon-tile-dark flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" aria-hidden="true">
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </span>
                <div>
                  <div class="text-xs font-medium text-white/60">Dates &amp; Schedule</div>
                  <div class="font-semibold text-white">{{ formatDateRange(event.start_date, event.end_date) }}</div>
                </div>
              </div>

              <div class="flex max-w-sm items-center gap-3">
                <span class="catalog-icon-tile-dark flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" aria-hidden="true">
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </span>
                <div>
                  <div class="text-xs font-medium text-white/60">Venue Campus</div>
                  <div class="line-clamp-1 font-semibold text-white" :title="event.venue">{{ event.venue }}</div>
                </div>
              </div>

              <div class="flex items-center gap-3">
                <span class="catalog-icon-tile-dark flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" aria-hidden="true">
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </span>
                <div>
                  <div class="text-xs font-medium text-white/60">Cohort Cap</div>
                  <div class="font-semibold text-white">{{ event.capacity }} Attendees Max</div>
                </div>
              </div>
            </div>
          </div>

          <div class="hidden lg:col-span-4 lg:block">
            <div class="catalog-card group overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm">
              <div class="relative aspect-video overflow-hidden bg-navy-950">
                <img
                  src="https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=800&q=80"
                  :alt="event.title"
                  class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-transparent" aria-hidden="true"></div>
              </div>
              <div class="flex items-center justify-between border-t border-slate-100 bg-white px-4 py-4 text-xs text-slate-600">
                <span class="flex items-center gap-1.5 font-medium text-brass-700">
                  <span class="h-2 w-2 animate-pulse rounded-full bg-brass-500" aria-hidden="true"></span>
                  Live Masterclass Stage
                </span>
                <span class="text-slate-500">BMAS Kilimani Studios</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Overview & booking -->
    <main v-if="event" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <div class="space-y-8 lg:col-span-8">
          <section class="catalog-card space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            <h2 class="flex items-center gap-2 font-serif text-xl font-bold text-slate-900 sm:text-2xl">
              <span class="catalog-icon-tile h-6 w-2.5 rounded-full" aria-hidden="true"></span>
              Intensive Overview &amp; Repertoire
            </h2>

            <div class="space-y-4 overflow-x-auto text-sm leading-relaxed text-slate-600 sm:text-base">
              <p class="whitespace-pre-line">{{ event.description }}</p>
            </div>

            <div class="space-y-2 rounded-xl border border-brass-200 bg-brass-50/60 p-4 sm:p-5">
              <h3 class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brass-800">
                <svg class="h-4 w-4 text-brass-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Daily Studio Routine
              </h3>
              <p class="text-xs leading-relaxed text-slate-700 sm:text-sm">
                Intensive sessions run daily from 09:00 AM to 05:00 PM with master lecture demonstrations, small ensemble clinics, individual clinician critiques, and an evening participant showcase recital on the final day.
              </p>
            </div>

            <div class="border-t border-slate-100 pt-6">
              <h3 class="mb-4 font-serif text-base font-bold text-slate-900">
                What's Included in Your Workshop Registration
              </h3>
              <div class="grid grid-cols-1 gap-3 text-xs text-slate-700 sm:grid-cols-2 sm:text-sm">
                <div class="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                  <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700" aria-hidden="true">✓</span>
                  <span>Full access to daily masterclasses &amp; clinics</span>
                </div>
                <div class="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                  <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700" aria-hidden="true">✓</span>
                  <span>Sheet music binders &amp; rehearsal audio recordings</span>
                </div>
                <div class="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                  <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700" aria-hidden="true">✓</span>
                  <span>One-on-one clinician feedback sessions</span>
                </div>
                <div class="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                  <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700" aria-hidden="true">✓</span>
                  <span>Certificate of attendance &amp; final concert showcase</span>
                </div>
              </div>
            </div>

            <div class="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-100 p-4 text-xs text-slate-600">
              <svg class="mt-0.5 h-5 w-5 shrink-0 text-brass-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <span class="mb-0.5 block font-bold text-slate-900">BMAS In-Person Refund Policy</span>
                Due to venue arrangements and clinician scheduling, refunds must be formally requested at least 7 days prior to the start date with supporting emergency/medical documentation.
              </div>
            </div>
          </section>
        </div>

        <!-- Booking panel -->
        <aside class="space-y-6 lg:sticky lg:top-6 lg:col-span-4">
          <div class="catalog-card space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
            <div class="flex items-center justify-between border-b border-slate-100 pb-4">
              <span class="text-xs font-extrabold uppercase tracking-wider text-brass-700">Reserve Seat</span>
              <span class="text-xs text-slate-500">Strict Capacity ({{ event.capacity }})</span>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-xs text-slate-500">
                <span>Occupancy</span>
                <span class="font-semibold text-slate-800">{{ event.occupied_seats_count }} of {{ event.capacity }} booked</span>
              </div>
              <div
                class="h-2 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                :aria-valuenow="event.occupied_seats_count"
                :aria-valuemin="0"
                :aria-valuemax="event.capacity"
                aria-label="Seat occupancy"
              >
                <div
                  class="h-2 rounded-full transition-all duration-500"
                  :class="event.is_full ? 'bg-rose-500' : 'bg-gradient-to-r from-brass-500 to-brass-300'"
                  :style="{ width: `${Math.min(100, (event.occupied_seats_count / event.capacity) * 100)}%` }"
                ></div>
              </div>
            </div>

            <div v-if="!event.is_full" class="space-y-4">
              <div role="radiogroup" aria-labelledby="attendance-package-label" class="space-y-4">
                <span id="attendance-package-label" class="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Select Your Attendance Package
                </span>

                <label
                  for="booking-training-only"
                  class="flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-4 transition-all"
                  :class="selectedBookingType === 'training_only'
                    ? 'border-brass-500 bg-brass-50 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-brass-300'"
                >
                  <span class="space-y-1">
                    <span class="flex items-center gap-2">
                      <input
                        id="booking-training-only"
                        type="radio"
                        name="booking_package"
                        value="training_only"
                        v-model="selectedBookingType"
                        class="text-brass-600 focus:ring-brass-500"
                      />
                      <span class="text-sm font-bold text-slate-900">Training Only</span>
                    </span>
                    <span class="block pl-5 text-xs text-slate-500">Non-residential participation. Meals &amp; lodging excluded.</span>
                  </span>
                  <span class="shrink-0 text-right text-base font-bold text-slate-900">KES {{ formatCurrency(event.training_fee_kes) }}</span>
                </label>

                <label
                  v-if="event.has_accommodation"
                  for="booking-training-lodging"
                  class="flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-4 transition-all"
                  :class="selectedBookingType === 'training_and_accommodation'
                    ? 'border-brass-500 bg-brass-50 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-brass-300'"
                >
                  <span class="space-y-1">
                    <span class="flex items-center gap-2">
                      <input
                        id="booking-training-lodging"
                        type="radio"
                        name="booking_package"
                        value="training_and_accommodation"
                        v-model="selectedBookingType"
                        class="text-brass-600 focus:ring-brass-500"
                      />
                      <span class="text-sm font-bold text-slate-900">Training + Lodging</span>
                    </span>
                    <span class="block pl-5 text-xs text-slate-500">Includes campus residence accommodation &amp; full board dining.</span>
                  </span>
                  <span class="shrink-0 text-right text-base font-bold text-slate-900">KES {{ formatCurrency(event.total_fee_with_accommodation_kes) }}</span>
                </label>
              </div>

              <div class="flex items-center justify-between border-t border-slate-100 pt-4">
                <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Registration Fee</span>
                <span class="font-serif text-2xl font-bold text-slate-900">
                  KES {{ formatCurrency(calculatedTotal) }}
                </span>
              </div>

              <div class="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                <svg class="h-4 w-4 shrink-0 text-brass-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Seat is placed on a <strong>15-minute exclusive hold</strong> upon proceeding.</span>
              </div>

              <button
                @click="handleHoldSeat"
                :disabled="isSubmitting"
                class="catalog-cta flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold disabled:opacity-50"
              >
                <span v-if="isSubmitting">Placing Exclusive Hold...</span>
                <span v-else>Hold Seat &amp; Register Now</span>
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>

            <div v-else class="space-y-4">
              <div class="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-center">
                <span class="block text-xs font-extrabold uppercase tracking-wider text-rose-700">All Seats Allocated</span>
                <p class="text-xs leading-relaxed text-slate-700">
                  This cohort has reached maximum capacity. Join the waitlist to receive immediate automated alerts if holds expire or cancellations occur.
                </p>
              </div>

              <div v-if="waitlistJoined" role="status" class="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                <span class="block text-sm font-bold text-emerald-800">✓ You Are on the Priority Waitlist!</span>
                <p class="text-xs text-slate-700">
                  You will receive an instant email and SMS alert if a seat is released for your booking.
                </p>
              </div>

              <div v-else class="space-y-3">
                <label for="waitlist-preference" class="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Waitlist Preference
                </label>
                <select
                  id="waitlist-preference"
                  v-model="selectedBookingType"
                  class="catalog-input w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brass-500/20"
                >
                  <option value="training_only">Training Only</option>
                  <option v-if="event.has_accommodation" value="training_and_accommodation">Training + Lodging</option>
                </select>

                <button
                  @click="handleJoinWaitlist"
                  :disabled="isSubmitting"
                  class="catalog-secondary flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold disabled:opacity-50"
                >
                  <span v-if="isSubmitting">Joining Queue...</span>
                  <span v-else>Join Priority Waitlist</span>
                </button>
              </div>
            </div>

            <div v-if="actionError" role="alert" class="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {{ actionError }}
            </div>
          </div>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { useEventsStore } from '../../stores/events';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import EmptyState from '../../components/ui/EmptyState.vue';

const route = useRoute();
const router = useRouter();
const eventsStore = useEventsStore();
const authStore = useAuthStore();

const selectedBookingType = ref('training_only');
const isSubmitting = ref(false);
const actionError = ref(null);
const waitlistJoined = ref(false);

const event = computed(() => eventsStore.currentEvent);

const calculatedTotal = computed(() => {
  if (!event.value) return 0;
  if (selectedBookingType.value === 'training_and_accommodation' && event.value.has_accommodation) {
    return event.value.total_fee_with_accommodation_kes;
  }
  return event.value.training_fee_kes;
});

onMounted(async () => {
  await eventsStore.fetchEvent(route.params.slug);
});

async function handleHoldSeat() {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: route.fullPath } });
    return;
  }

  isSubmitting.value = true;
  actionError.value = null;

  try {
    const res = await eventsStore.bookSeat(event.value.slug, selectedBookingType.value);
    if (res.order && res.order.uuid) {
      router.push({ name: 'checkout', query: { order: res.order.uuid } });
    }
  } catch (err) {
    actionError.value = err.response?.data?.message || err.message || 'Failed to place seat hold.';
    // Refresh event to sync occupancy status
    await eventsStore.fetchEvent(event.value.slug);
  } finally {
    isSubmitting.value = false;
  }
}

async function handleJoinWaitlist() {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: route.fullPath } });
    return;
  }

  isSubmitting.value = true;
  actionError.value = null;

  try {
    await eventsStore.joinWaitlist(event.value.slug, selectedBookingType.value);
    waitlistJoined.value = true;
  } catch (err) {
    actionError.value = err.response?.data?.message || err.message || 'Failed to join waitlist.';
  } finally {
    isSubmitting.value = false;
  }
}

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
  .catalog-page :is(h1, h2, h3, h4, h5, h6, p, span, a, li, ol, ul, div, small, strong, label, button, input, select, option, nav, section, article, aside, time) {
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

  .catalog-hero .catalog-badge-on-dark {
    background-color: rgb(255 255 255 / 0.08) !important;
    border-color: rgb(255 255 255 / 0.24) !important;
    color: color-mix(in srgb, var(--brand-primary, #d49b38) 72%, #ffffff) !important;
  }

  .catalog-hero .catalog-icon-tile-dark {
    background-color: rgb(255 255 255 / 0.08) !important;
    border-color: rgb(255 255 255 / 0.18) !important;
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

  .catalog-page button.catalog-secondary {
    background-color: #ffffff !important;
    background-image: none !important;
    border-color: #e7e2d8 !important;
    color: #172033 !important;
    box-shadow: none !important;
  }

  .catalog-page :is(input, select).catalog-input {
    background-color: #ffffff !important;
    border-color: #e7e2d8 !important;
    color: #172033 !important;
    box-shadow: none !important;
  }
}
</style>
