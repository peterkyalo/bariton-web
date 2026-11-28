<script setup>
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <div class="landing-container flex min-h-[70vh] items-center justify-center py-14">
    <section class="landing-panel relative w-full max-w-xl overflow-hidden p-8 text-center sm:p-12">
      <div class="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-brass-400 to-transparent" aria-hidden="true"></div>

      <span class="landing-eyebrow">403 · Access control</span>
      <div class="landing-icon-tile mx-auto mt-6 mb-5 flex h-16 w-16 items-center justify-center text-3xl" aria-hidden="true">
        ⛔
      </div>
      <h1 class="text-3xl font-bold sm:text-4xl">Access Restricted</h1>
      <p class="landing-muted mx-auto mt-3 max-w-md text-sm leading-relaxed">
        You do not possess the required RBAC permissions to access this screen.
      </p>

      <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <RouterLink :to="auth.homeRoute" class="landing-btn-primary inline-flex items-center justify-center px-6 py-3 text-xs">
          Return to My Portal
        </RouterLink>
        <RouterLink to="/" class="landing-btn-outline inline-flex items-center justify-center px-6 py-3 text-xs">
          Back to Public Site
        </RouterLink>
      </div>

      <p class="landing-muted mt-7 text-[11px]">
        If you believe this is a mistake, contact the conservatory office for assistance.
      </p>
    </section>
  </div>
</template>
