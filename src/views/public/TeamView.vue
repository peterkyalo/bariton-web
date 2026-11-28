<script setup>
import { RouterLink } from 'vue-router'

const instructors = [
  {
    name: 'Maestro David Ochieng',
    designation: 'Chair of Piano & Composition',
    specialty: 'Classical Repertoire & Polyphony',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Dr. Sarah Wanjiku',
    designation: 'Director of Vocal Studies',
    specialty: 'Bel Canto & Contemporary Vocals',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Prof. Brian Otieno',
    designation: 'Principal Strings Instructor',
    specialty: 'Violin, Viola & Chamber Music',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Angela Muthoni',
    designation: 'Instructor of Gospel & Jazz Harmony',
    specialty: 'East African Gospel Progressions',
    image: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80',
  },
]
</script>

<template>
  <div class="public-page">
    <section class="landing-hero landing-text-on-dark py-20 lg:py-24">
      <div class="landing-container text-center">
        <span class="landing-eyebrow landing-eyebrow-on-dark">Master Faculty</span>
        <h1 class="mt-5 text-4xl sm:text-5xl lg:text-6xl">Our Team</h1>
        <p class="mx-auto mt-5 max-w-2xl text-base text-slate-200/90 leading-relaxed">
          Learn with performers, composers, and educators who bring international stage experience into every studio.
        </p>
        <nav class="mt-7 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-300" aria-label="Breadcrumb">
          <RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink>
          <span aria-hidden="true">/</span>
          <span class="landing-breadcrumb-current font-semibold" aria-current="page">Team</span>
        </nav>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-container">
        <div class="mx-auto mb-12 max-w-2xl text-center">
          <span class="landing-eyebrow">Instructors</span>
          <h2 class="landing-section-title mt-4">Expert conservatory instructors</h2>
          <p class="landing-lede mt-3">A faculty shaped by the concert stage, the recording studio, and the classrooms of Nairobi.</p>
        </div>

        <div class="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          <article v-for="instructor in instructors" :key="instructor.name" class="landing-card group flex h-full flex-col overflow-hidden">
            <div class="aspect-[4/5] overflow-hidden bg-[var(--landing-night)]">
              <img
                :src="instructor.image"
                :alt="instructor.name"
                loading="lazy"
                class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div class="flex flex-1 flex-col p-6 text-center">
              <h3 class="text-lg">{{ instructor.name }}</h3>
              <p class="mt-2 text-xs font-semibold uppercase tracking-wider text-[var(--landing-brass-dark)]">{{ instructor.designation }}</p>
              <p class="landing-muted mt-2 text-sm">{{ instructor.specialty }}</p>
            </div>
          </article>
        </div>

        <div class="mt-14 text-center">
          <RouterLink to="/courses" class="landing-btn-primary inline-flex px-6 py-3 text-sm">Explore Their Courses</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
