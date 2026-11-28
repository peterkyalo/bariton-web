<script setup>
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()

const appearances = {
  success: {
    label: 'Success',
    icon: 'M5 13l4 4L19 7',
    iconClass: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    labelClass: 'text-emerald-700',
    barClass: 'bg-emerald-500',
  },
  error: {
    label: 'Action needed',
    icon: 'M12 8v4m0 4h.01M12 3 2 20h20L12 3Z',
    iconClass: 'bg-rose-50 text-rose-600 ring-rose-100',
    labelClass: 'text-rose-700',
    barClass: 'bg-rose-500',
  },
  warning: {
    label: 'Please note',
    icon: 'M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z',
    iconClass: 'bg-amber-50 text-amber-700 ring-amber-100',
    labelClass: 'text-amber-700',
    barClass: 'bg-amber-500',
  },
  info: {
    label: 'Good to know',
    icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    iconClass: 'bg-brass-50 text-brass-700 ring-brass-100',
    labelClass: 'text-brass-700',
    barClass: 'bg-brass-500',
  },
}

function appearance(type) {
  return appearances[type] || appearances.info
}
</script>

<template>
  <div
    class="notification-host pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col gap-3 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[24rem]"
    aria-live="polite"
    aria-atomic="false"
  >
    <TransitionGroup
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-y-3 opacity-0 sm:translate-x-4 sm:translate-y-0"
      enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-3 opacity-0 sm:translate-x-4"
    >
      <article
        v-for="toast in ui.toasts"
        :key="toast.id"
        :role="toast.type === 'error' ? 'alert' : 'status'"
        class="pointer-events-auto relative overflow-hidden rounded-2xl border border-slate-200 bg-white/95 p-4 text-slate-900 shadow-[0_20px_55px_-20px_rgba(15,23,42,0.55)] backdrop-blur-sm"
      >
        <div class="flex items-start gap-3">
          <div
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1"
            :class="appearance(toast.type).iconClass"
            aria-hidden="true"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="appearance(toast.type).icon" />
            </svg>
          </div>

          <div class="min-w-0 flex-1">
            <p
              class="text-[10px] font-bold uppercase tracking-[0.16em]"
              :class="appearance(toast.type).labelClass"
            >
              {{ appearance(toast.type).label }}
            </p>
            <p class="mt-0.5 text-sm font-semibold leading-snug text-slate-900">{{ toast.title }}</p>
            <p v-if="toast.message && toast.message !== toast.title" class="mt-1 text-xs leading-relaxed text-slate-600">
              {{ toast.message }}
            </p>
          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            class="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            @click="ui.dismiss(toast.id)"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <span
          v-if="toast.timeout"
          class="notification-progress absolute bottom-0 left-0 h-0.5 rounded-full"
          :class="appearance(toast.type).barClass"
          :style="{ animationDuration: `${toast.timeout}ms` }"
          aria-hidden="true"
        ></span>
      </article>
    </TransitionGroup>
  </div>
</template>

<style scoped>
@keyframes notification-progress {
  from { width: 100%; }
  to { width: 0%; }
}

.notification-progress {
  animation: notification-progress linear forwards;
}

@media (prefers-reduced-motion: reduce) {
  .notification-progress {
    animation: none;
    width: 0;
  }
}
</style>
