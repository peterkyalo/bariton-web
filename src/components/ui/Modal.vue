<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
  maxWidth: { type: String, default: 'max-w-lg' },
})

const emit = defineEmits(['close'])
const isOpen = computed(() => props.open || props.show)
const dialog = ref(null)
const titleId = `bariton-modal-title-${Math.random().toString(36).slice(2, 9)}`

function onKeydown(event) {
  if (event.key === 'Escape') emit('close')
}

watch(isOpen, async (open) => {
  if (open) {
    document.addEventListener('keydown', onKeydown)
    await nextTick()
    dialog.value?.focus()
  } else {
    document.removeEventListener('keydown', onKeydown)
  }
}, { immediate: true })

onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        class="dashboard-light fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-start justify-center p-4 sm:p-6"
      >
        <div class="fixed inset-0" aria-hidden="true" @click="$emit('close')"></div>

        <div
          ref="dialog"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="title ? titleId : undefined"
          tabindex="-1"
          class="relative glass w-full my-auto max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3rem)] flex flex-col overflow-hidden p-6 sm:p-7 border-white/10 shadow-2xl z-10 transition-all transform focus:outline-none"
          :class="maxWidth"
        >
          <div v-if="title" class="flex items-center justify-between pb-4 mb-4 border-b border-white/10 shrink-0">
            <h3 :id="titleId" class="text-lg font-semibold text-white">{{ title }}</h3>
            <button
              type="button"
              aria-label="Close dialog"
              class="w-8 h-8 rounded-lg flex items-center justify-center text-ink-400 hover:text-white hover:bg-white/5 transition cursor-pointer"
              @click="$emit('close')"
            >
              ✕
            </button>
          </div>

          <div class="overflow-y-auto flex-1 pr-1 overscroll-contain">
            <slot></slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
