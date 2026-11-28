<script setup>
import PublicHeader from '@/components/layout/PublicHeader.vue'
import PublicFooter from '@/components/layout/PublicFooter.vue'
</script>

<template>
  <div class="public-shell min-h-screen w-full flex flex-col antialiased">
    <PublicHeader />
    <main class="flex-1 w-full">
      <slot></slot>
    </main>
    <PublicFooter />
  </div>
</template>
