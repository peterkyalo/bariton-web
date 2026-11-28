<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
  description: {
    type: String,
    default: 'This section is temporarily unavailable. Your progress is safe — please try again in a moment.',
  },
  retryLabel: { type: String, default: 'Try Again' },
  backHref: { type: String, default: '' },
  backLabel: { type: String, default: 'Back to Programs' },
})

const technicalMessage = computed(() => {
  const raw = (props.message || '').trim()
  if (!raw) return 'No additional details were provided.'
  if (['Server Error', 'Internal Server Error'].includes(raw)) {
    return 'The server could not complete this request. Please try again shortly.'
  }
  return raw
})
</script>

<template>
  <section
    role="alert"
    aria-live="assertive"
    class="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-rose-200/80 bg-white shadow-sm"
  >
    <div class="flex flex-col gap-5 p-6 sm:flex-row sm:items-start sm:p-8">
      <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100" aria-hidden="true">
        <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
        </svg>
      </div>

      <div class="min-w-0 flex-1">
        <p class="text-[11px] font-bold uppercase tracking-[0.18em] text-rose-600">Temporary Interruption</p>
        <h2 class="mt-1 font-serif text-xl font-bold text-slate-900">{{ title }}</h2>
        <p class="mt-2 text-sm leading-relaxed text-slate-600">{{ description }}</p>

        <div class="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p class="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">What happened</p>
          <p class="mt-1 break-words font-mono text-xs leading-relaxed text-slate-700">{{ technicalMessage }}</p>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-xl bg-brass-700 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brass-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brass-500 focus-visible:ring-offset-2"
            @click="$emit('retry')"
          >
            {{ retryLabel }}
          </button>
          <a
            v-if="backHref"
            :href="backHref"
            class="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brass-400 hover:text-brass-700"
          >
            {{ backLabel }}
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
