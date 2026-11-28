<script setup>
import { RouterLink } from 'vue-router'

const testimonials = [
  {
    name: 'Grace Mwangi',
    role: 'Conservatory Piano Graduate',
    quote: 'The module progression and rubric feedback gave me the discipline I needed to prepare for international competitions. Having my certificate verifiable online made university admission seamless.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80',
  },
  {
    name: 'Emmanuel Kiprotich',
    role: 'Music Director, Nairobi',
    quote: 'The African Gospel Keyboard workshop opened my eyes to passing chords and modulation techniques. The one-to-one tutoring sessions were worth every shilling.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80',
  },
  {
    name: 'Cynthia Ndinda',
    role: 'Vocal Performance Student',
    quote: 'Studying with Dr. Sarah eliminated vocal strain and extended my upper register. The resumable video uploads made submitting assignments convenient.',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=240&q=80',
  },
  {
    name: 'Kevin Otieno',
    role: 'Orchestral Cello Student',
    quote: 'The thumb position tutorials and Bach Prelude video feedback were game changing. Having masterclasses here in Nairobi is a blessing for classical musicians in Kenya.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80',
  },
]
</script>

<template>
  <div class="public-page">
    <section class="landing-hero landing-text-on-dark py-20 lg:py-24">
      <div class="landing-container text-center">
        <span class="landing-eyebrow landing-eyebrow-on-dark">Student Reviews</span>
        <h1 class="mt-5 text-4xl sm:text-5xl lg:text-6xl">Testimonials</h1>
        <p class="mx-auto mt-5 max-w-2xl text-base text-slate-200/90 leading-relaxed">
          Stories from the musicians, directors, and graduates who studied at Bariton.
        </p>
        <nav class="mt-7 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-300" aria-label="Breadcrumb">
          <RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink>
          <span aria-hidden="true">/</span>
          <span class="landing-breadcrumb-current font-semibold" aria-current="page">Testimonials</span>
        </nav>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-container">
        <div class="mx-auto mb-12 max-w-2xl text-center">
          <span class="landing-eyebrow">Alumni Voices</span>
          <h2 class="landing-section-title mt-4">What our students say</h2>
          <p class="landing-lede mt-3">Real outcomes from conservatory grades, masterclasses, and private tutoring.</p>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
          <figure v-for="testimonial in testimonials" :key="testimonial.name" class="landing-card flex h-full flex-col p-8">
            <div class="flex items-center gap-4">
              <img :src="testimonial.avatar" :alt="testimonial.name" loading="lazy" class="h-14 w-14 rounded-full border-2 border-[var(--landing-brass)] object-cover" />
              <figcaption>
                <h3 class="text-base">{{ testimonial.name }}</h3>
                <p class="landing-muted text-sm">{{ testimonial.role }}</p>
              </figcaption>
            </div>

            <div class="mt-5 flex items-center gap-1 text-[var(--landing-brass-dark)]" aria-label="Rated 5 out of 5 stars">
              <svg v-for="star in 5" :key="star" aria-hidden="true" class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>

            <blockquote class="landing-muted mt-5 flex-1 text-sm leading-relaxed">“{{ testimonial.quote }}”</blockquote>
          </figure>
        </div>

        <div class="mt-14 text-center">
          <RouterLink to="/courses" class="landing-btn-primary inline-flex px-6 py-3 text-sm">Start Your Journey</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
