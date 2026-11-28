<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="public-page">
    <section class="landing-hero landing-text-on-dark py-20 lg:py-24">
      <div class="landing-container text-center">
        <span class="landing-eyebrow landing-eyebrow-on-dark">Our Story</span>
        <h1 class="mt-5 text-4xl sm:text-5xl lg:text-6xl">About Bariton Music Academy</h1>
        <p class="mx-auto mt-5 max-w-2xl text-base text-slate-200/90 leading-relaxed">
          Conservatory discipline, African musical heritage, and a modern studio education — taught by working musicians in Nairobi.
        </p>
        <nav class="mt-7 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-300" aria-label="Breadcrumb">
          <RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink>
          <span aria-hidden="true">/</span>
          <span class="landing-breadcrumb-current font-semibold" aria-current="page">About</span>
        </nav>
      </div>
    </section>

    <section class="landing-section bg-white">
      <div class="landing-container">
        <div class="mx-auto mb-12 max-w-2xl text-center">
          <span class="landing-eyebrow">Why Bariton</span>
          <h2 class="landing-section-title mt-4">A complete conservatory pathway</h2>
          <p class="landing-lede mt-3">
            Every discipline is designed to take a player from foundational technique to confident, creden­tiated performance.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <article class="landing-card flex h-full flex-col p-7">
            <span class="landing-icon-tile flex h-12 w-12 items-center justify-center rounded-xl" aria-hidden="true">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 3v10.55A4 4 0 1014 17V7h4V3h-6z" />
              </svg>
            </span>
            <h3 class="mt-5 text-lg">Skilled Instructors</h3>
            <p class="landing-muted mt-2 text-sm leading-relaxed">Concert performers, orchestral soloists, and award-winning recording producers.</p>
          </article>

          <article class="landing-card flex h-full flex-col p-7">
            <span class="landing-icon-tile flex h-12 w-12 items-center justify-center rounded-xl" aria-hidden="true">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 10.5V5a2 2 0 00-4 0v9.5M11 7.5H9a2 2 0 00-2 2v5M15 8h2a2 2 0 012 2v5a5 5 0 01-5 5h-2a5 5 0 01-5-5V9.5" />
              </svg>
            </span>
            <h3 class="mt-5 text-lg">Online Classes</h3>
            <p class="landing-muted mt-2 text-sm leading-relaxed">HD video streams, interactive fingering diagrams, and printable practice sheet music.</p>
          </article>

          <article class="landing-card flex h-full flex-col p-7">
            <span class="landing-icon-tile flex h-12 w-12 items-center justify-center rounded-xl" aria-hidden="true">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 11l9-8 9 8M5 10v10h14V10M9 20v-6h6v6" />
              </svg>
            </span>
            <h3 class="mt-5 text-lg">Home Projects</h3>
            <p class="landing-muted mt-2 text-sm leading-relaxed">Structured weekly repertoire assignments with video jury submissions and rubrics.</p>
          </article>

          <article class="landing-card flex h-full flex-col p-7">
            <span class="landing-icon-tile flex h-12 w-12 items-center justify-center rounded-xl" aria-hidden="true">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 004 21.5v-16zM4 18.5A2.5 2.5 0 016.5 16H20" />
              </svg>
            </span>
            <h3 class="mt-5 text-lg">Book Library</h3>
            <p class="landing-muted mt-2 text-sm leading-relaxed">Downloadable licensed sheet music, etude collections, and harmonic analysis charts.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-container">
        <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div class="overflow-hidden rounded-3xl border border-[var(--landing-line)] shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1514119412350-e174d90d280e?auto=format&fit=crop&w=1200&q=80"
              alt="Bariton Music Academy campus in Nairobi"
              class="h-[360px] w-full object-cover lg:h-[460px]"
            />
          </div>

          <div>
            <span class="landing-eyebrow">Our Heritage</span>
            <h2 class="landing-section-title mt-4">Conservatory discipline meets African musical heritage</h2>
            <p class="landing-muted mt-5 leading-relaxed">
              Bariton Music Academy was founded in Nairobi, Kenya, to bridge the gap between world-class classical conservatory rigor and the rich harmonic traditions of contemporary African jazz and gospel music.
            </p>
            <p class="landing-muted mt-4 leading-relaxed">
              Our campus on Argwings Kodhek Road features acoustically isolated teaching rooms, grand pianos, and recording infrastructure that connects students with global performance opportunities.
            </p>

            <div class="mt-8 grid grid-cols-2 gap-4">
              <div class="landing-panel p-5">
                <span class="block text-2xl font-semibold text-[var(--landing-brass-dark)]">1,200+</span>
                <span class="landing-muted mt-1 block text-xs font-medium">Graduated Musicians</span>
              </div>
              <div class="landing-panel p-5">
                <span class="block text-2xl font-semibold text-[var(--landing-brass-dark)]">100%</span>
                <span class="landing-muted mt-1 block text-xs font-medium">Verifiable Credentials</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="pb-16 lg:pb-24">
      <div class="landing-container">
        <div class="landing-panel flex flex-col items-start gap-6 p-8 sm:flex-row sm:items-center sm:justify-between lg:p-10">
          <div>
            <h2 class="text-2xl">Find your place in the conservatory</h2>
            <p class="landing-muted mt-2 text-sm">Explore instrument syllabi, masterclasses, and one-to-one tutoring.</p>
          </div>
          <div class="flex flex-wrap gap-3">
            <RouterLink to="/courses" class="landing-btn-primary px-5 py-2.5 text-sm">Browse Courses</RouterLink>
            <RouterLink to="/contact" class="landing-btn-outline px-5 py-2.5 text-sm">Talk to Admissions</RouterLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
