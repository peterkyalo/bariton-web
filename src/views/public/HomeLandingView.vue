<template>
  <div class="public-page landing-page min-h-screen bg-[var(--landing-canvas)] text-[var(--landing-ink)] antialiased">
    <!-- Hero Carousel Slider -->
    <section
      class="landing-hero relative overflow-hidden min-h-[600px] lg:min-h-[660px] flex items-center"
      aria-label="Academy highlights"
      @mouseenter="pauseSlides"
      @mouseleave="resumeSlides"
      @focusin="pauseSlides"
      @focusout="resumeSlides"
    >
      <!-- Carousel Slide -->
      <transition name="fade" mode="out-in">
        <div :key="currentSlideIndex" class="absolute inset-0 z-0">
          <img :src="resolveMediaUrl(currentSlide.image)" :alt="currentSlide.title" class="w-full h-full object-cover object-center transform scale-105 transition-transform duration-1000 ease-out" />
          <div class="landing-hero-overlay absolute inset-0"></div>
        </div>
      </transition>

      <!-- Slide Content -->
      <div class="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <div class="max-w-3xl">
          <!-- Animated Badge -->
          <span class="landing-eyebrow landing-eyebrow-on-dark mb-7">
            <span class="w-1.5 h-1.5 rounded-full bg-[var(--landing-brass)] animate-pulse"></span>
            {{ currentSlide.badge }}
          </span>

          <h1 class="landing-text-on-dark text-4xl sm:text-5xl lg:text-6xl font-semibold mb-6">
            {{ currentSlide.title }}
          </h1>

          <p class="text-base sm:text-lg lg:text-xl text-white/80 mb-9 leading-relaxed max-w-2xl font-normal">
            {{ currentSlide.subtitle }}
          </p>

          <div class="flex flex-wrap items-center gap-3 sm:gap-4">
            <router-link :to="currentSlide.cta_primary_link || '/courses'" class="landing-btn-primary inline-flex items-center justify-center px-7 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base">
              {{ currentSlide.cta_primary_text || 'Explore Courses' }}
            </router-link>
            <router-link :to="currentSlide.cta_secondary_link || '/register'" class="landing-btn-ghost inline-flex items-center justify-center px-7 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base">
              {{ currentSlide.cta_secondary_text || 'Join Now' }}
            </router-link>
          </div>
        </div>
      </div>

      <!-- Slider Controls & Indicators -->
      <div class="absolute bottom-6 left-0 right-0 z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between" role="group" aria-label="Hero carousel controls">
        <!-- Dots -->
        <div class="flex items-center gap-2">
          <button
            v-for="(slide, idx) in slides"
            :key="slide.id"
            type="button"
            @click="setSlide(idx)"
            class="h-2.5 rounded-full landing-hero-dot"
            :class="idx === currentSlideIndex ? 'w-8 landing-hero-dot-active' : 'w-2.5 hover:bg-white/70'"
            :aria-label="`Show slide ${idx + 1}: ${slide.title}`"
            :aria-current="idx === currentSlideIndex ? 'true' : undefined"
          ></button>
        </div>

        <!-- Arrows -->
        <div class="flex items-center gap-2">
          <button type="button" @click="prevSlide" aria-label="Previous slide" class="landing-btn-ghost w-10 h-10 inline-flex items-center justify-center">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <button type="button" @click="nextSlide" aria-label="Next slide" class="landing-btn-ghost w-10 h-10 inline-flex items-center justify-center">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </section>

    <!-- Services Highlights -->
    <section class="py-16 lg:py-20 bg-[var(--landing-canvas)] relative z-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          <div v-for="(service, sIdx) in servicesList" :key="sIdx" class="landing-card h-full rounded-2xl p-7 lg:p-8 flex flex-col group">
            <div class="landing-icon-tile w-14 h-14 rounded-xl flex items-center justify-center mb-6 shrink-0">
              <svg v-if="sIdx === 0" class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-5.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg>
              <svg v-else-if="sIdx === 1" class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              <svg v-else-if="sIdx === 2" class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              <svg v-else class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
            </div>
            <h3 class="text-xl mb-2">{{ service.title }}</h3>
            <p class="landing-lede text-sm leading-relaxed">{{ service.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- About Section -->
    <section class="py-20 lg:py-24 bg-[var(--landing-surface)]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <!-- Image -->
          <div class="lg:col-span-6">
            <div class="relative rounded-3xl overflow-hidden shadow-xl border border-[var(--landing-line)]">
              <img :src="resolveMediaUrl(aboutBlock.image) || 'https://images.unsplash.com/photo-1514119412350-e174d90d280e?auto=format&fit=crop&w=800&q=80'" alt="Conservatory Rehearsal" class="w-full h-[400px] lg:h-[480px] object-cover object-center" />
              <div class="landing-photo-overlay absolute inset-0"></div>
              <!-- Floating Pill -->
              <div class="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-6 sm:right-6 bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-[var(--landing-line)] shadow-lg flex items-center justify-between gap-4">
                <div class="min-w-0">
                  <span class="block text-[11px] uppercase font-bold tracking-wider text-[var(--landing-brass-dark)]">Kilimani, Nairobi Campus</span>
                  <span class="block text-sm font-semibold text-[var(--landing-ink)] truncate">Acoustic Recital Hall & Coaching Studios</span>
                </div>
                <div class="shrink-0 font-semibold text-xl text-[var(--landing-brass-dark)] tabular-nums">★ 4.9</div>
              </div>
            </div>
          </div>

          <!-- Narrative Text -->
          <div class="lg:col-span-6 space-y-5">
            <span class="landing-eyebrow">
              {{ aboutBlock.tag || 'About Us' }}
            </span>
            <h2 class="landing-section-title max-w-xl">
              {{ aboutBlock.title || 'Welcome to Bariton Music Academy' }}
            </h2>
            <p class="landing-lede text-base">
              {{ aboutBlock.lead || 'Founded in Nairobi, Kenya, Bariton Music Academy is dedicated to nurturing world-class musical talent across classical disciplines, contemporary African jazz, and sacred gospel traditions.' }}
            </p>
            <p class="landing-lede text-base">
              {{ aboutBlock.body || 'Whether you are a beginner picking up your first instrument or an advanced musician preparing for international conservatory auditions, our modular curriculum and 1-on-1 tutoring ensure steady, measurable artistic growth.' }}
            </p>

            <!-- Checklist Features -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pt-2">
              <div v-for="(feat, fIdx) in (aboutBlock.features || defaultAboutFeatures)" :key="fIdx" class="flex items-center gap-2.5">
                <div class="landing-icon-tile w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" /></svg>
                </div>
                <span class="text-sm font-medium text-[var(--landing-ink)]">{{ feat }}</span>
              </div>
            </div>

            <div class="pt-3">
              <router-link to="/about" class="landing-btn-primary inline-flex items-center gap-2 px-7 py-3.5 text-sm">
                <span>Learn More About Us</span>
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Categories Section -->
    <section class="py-20 lg:py-24 bg-[var(--landing-canvas)]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12 lg:mb-14">
          <span class="landing-eyebrow mb-4">Categories</span>
          <h2 class="landing-section-title">Instrument Syllabi & Disciplines</h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          <router-link v-for="(cat, cIdx) in categoriesList" :key="cIdx" to="/courses" class="landing-card landing-card-on-dark group relative rounded-2xl overflow-hidden aspect-[4/5] flex items-end p-6">
            <img :src="resolveMediaUrl(cat.image)" :alt="cat.title" class="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-out" />
            <div class="landing-category-overlay absolute inset-0"></div>
            <div class="relative z-10 w-full">
              <span class="landing-badge-on-dark text-[11px] font-bold uppercase tracking-wider bg-black/35 backdrop-blur-sm px-2.5 py-1 rounded-md">{{ cat.count_text }}</span>
              <h3 class="landing-text-on-dark text-xl mt-2 group-hover:text-[var(--landing-brass)] transition-colors">{{ cat.title }}</h3>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Popular Courses Catalog Spotlight -->
    <section class="py-20 lg:py-24 bg-[var(--landing-surface)]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <span class="landing-eyebrow mb-4">Curriculum</span>
            <h2 class="landing-section-title">Featured Conservatory Courses</h2>
          </div>
          <router-link to="/courses" class="shrink-0 self-start md:self-end inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--landing-brass-dark)] hover:opacity-75">
            <span>Browse All Courses</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
          </router-link>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          <div v-for="course in featuredCourses" :key="course.id" class="landing-card relative h-full rounded-3xl overflow-hidden flex flex-col group">
            <router-link
              :to="`/courses/${course.slug}`"
              class="card-stretched-link"
              :aria-label="`Open course details for ${course.title}`"
            ></router-link>
            <div class="relative aspect-[16/10] overflow-hidden bg-[var(--landing-night)]">
              <img :src="resolveMediaUrl(course.thumbnail_url || course.thumbnail_path || course.image_url) || extractFirstImageUrl(course.description) || 'https://images.unsplash.com/photo-1520523839898-507127b31130?auto=format&fit=crop&w=600&q=80'" :alt="course.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div class="absolute top-4 right-4 bg-black/65 backdrop-blur-sm text-[var(--landing-brass)] text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                {{ course.level ? course.level.toUpperCase() : 'CONSERVATORY' }}
              </div>
            </div>
            <div class="p-6 flex-1 flex flex-col">
              <div>
                <div class="flex items-center justify-between text-xs font-medium text-[var(--landing-muted)] mb-3">
                  <span>{{ course.modules_count || 3 }} Modules</span>
                  <div class="flex items-center text-[var(--landing-brass-dark)] gap-1">
                    <span>★★★★★</span>
                    <span class="text-[var(--landing-muted)] text-[11px] tabular-nums">(128)</span>
                  </div>
                </div>
                <h3 class="text-xl mb-2 group-hover:text-[var(--landing-brass-dark)] transition-colors line-clamp-1">
                  {{ course.title }}
                </h3>
                <p class="landing-lede text-xs line-clamp-2">
                  {{ course.short_description || stripRichTextToPlain(course.description) }}
                </p>
              </div>
              <div class="mt-auto pt-5 border-t border-[var(--landing-line)] flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <span class="text-[10px] uppercase tracking-wider text-[var(--landing-muted)] font-bold block">Complete Bundle</span>
                  <span class="text-lg font-semibold text-[var(--landing-ink)] tabular-nums whitespace-nowrap">
                    {{ course.pricing ? 'KES ' + course.pricing.bundle_price_formatted : formatKes(course.price_kes || 1500000) }}
                  </span>
                </div>
                <router-link :to="`/courses/${course.slug}`" class="card-above-link landing-btn-primary shrink-0 px-5 py-2 text-xs">
                  Enroll Now
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Faculty Instructors Section -->
    <section class="py-20 lg:py-24 bg-[var(--landing-canvas)]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12 lg:mb-14">
          <span class="landing-eyebrow mb-4">Instructors</span>
          <h2 class="landing-section-title">Meet Our Master Faculty</h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          <div v-for="(inst, iIdx) in instructorsList" :key="iIdx" class="landing-card h-full rounded-2xl overflow-hidden flex flex-col group">
            <div class="aspect-[4/5] overflow-hidden bg-[var(--landing-night)] relative shrink-0">
              <img :src="resolveMediaUrl(inst.image)" :alt="inst.name" class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div class="p-6 text-center flex-1 flex flex-col justify-center">
              <h3 class="text-lg mb-1 group-hover:text-[var(--landing-brass-dark)] transition-colors">{{ inst.name }}</h3>
              <p class="text-xs font-semibold text-[var(--landing-brass-dark)] mb-1">{{ inst.designation }}</p>
              <p class="landing-lede text-xs">{{ inst.specialty }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials Section -->
    <section class="py-20 lg:py-24 bg-[var(--landing-surface)]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12 lg:mb-14">
          <span class="landing-eyebrow mb-4">Testimonials</span>
          <h2 class="landing-section-title">What Our Students Say</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          <div v-for="(t, tIdx) in testimonialsList" :key="tIdx" class="landing-card rounded-2xl p-7 lg:p-8 flex flex-col">
            <div class="flex-1">
              <div class="text-[var(--landing-brass-dark)] tracking-widest mb-5" role="img" aria-label="Five out of five stars">★★★★★</div>
              <p class="landing-lede text-sm italic">"{{ t.quote }}"</p>
            </div>
            <div class="flex items-center gap-3 mt-7 pt-5 border-t border-[var(--landing-line)]">
              <img :src="resolveMediaUrl(t.avatar)" :alt="t.name" class="w-12 h-12 rounded-full object-cover border-2 border-[var(--landing-brass)]/40 shrink-0" />
              <div class="min-w-0">
                <h4 class="text-sm font-semibold truncate">{{ t.name }}</h4>
                <p class="landing-lede text-xs truncate">{{ t.role }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCmsStore } from '@/stores/cms'
import { useCoursesStore } from '@/stores/courses'
import { resolveMediaUrl, extractFirstImageUrl, stripRichTextToPlain } from '@/lib/richText'

const auth = useAuthStore()
const cmsStore = useCmsStore()
const coursesStore = useCoursesStore()

const currentSlideIndex = ref(0)
let slideTimer = null

// Fallback slides
const fallbackSlides = [
  {
    id: 1,
    badge: 'Premier Music Conservatory & Masterclasses',
    title: 'The Best Online Music Learning Platform',
    subtitle: 'Master classical piano, contemporary jazz, African gospel, strings, and vocal technique with distinguished virtuoso instructors from Nairobi to the world.',
    cta_primary_text: 'Explore Courses',
    cta_primary_link: '/courses',
    cta_secondary_text: 'Join Now',
    cta_secondary_link: '/register',
    image: 'https://images.unsplash.com/photo-1520523839898-507127b31130?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 2,
    badge: '1-on-1 Mentorship & Residential Bootcamps',
    title: 'Get Educated in Music Online & In Nairobi',
    subtitle: 'Combine flexible online video curriculum with intimate 1-on-1 faculty coaching and immersive multi-day residential masterclasses in Kilimani.',
    cta_primary_text: 'Physical Bootcamps',
    cta_primary_link: '/events',
    cta_secondary_text: 'Book Tutoring',
    cta_secondary_link: '/tutoring',
    image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 3,
    badge: 'Verifiable Diplomas & Examinations',
    title: 'Earn Internationally Verifiable Credentials',
    subtitle: 'Complete rigorous jury assessments and receive tamper-proof cryptographic certificates that employers, universities, and performance venues can instantly verify.',
    cta_primary_text: 'Verify Certificate',
    cta_primary_link: '/verify',
    cta_secondary_text: 'Course Catalog',
    cta_secondary_link: '/courses',
    image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1600&q=80',
  },
]

const slides = computed(() => {
  return cmsStore.currentPage?.sections?.hero_slides || fallbackSlides
})

const currentSlide = computed(() => {
  return slides.value[currentSlideIndex.value] || slides.value[0] || fallbackSlides[0]
})

const servicesList = computed(() => {
  return (
    cmsStore.currentPage?.sections?.services || [
      {
        title: 'Skilled Instructors',
        description: 'Learn directly from concert pianists, orchestral cellists, veteran praise directors, and award-winning recording producers.',
      },
      {
        title: 'Online Classes',
        description: 'Multi-angle HD lesson streams with step-by-step fingering diagrams, printable sheet music, and practice stems.',
      },
      {
        title: 'Studio Masterclasses',
        description: 'Intimate physical weekend workshops and residential intensives with live rhythm sections and acoustic auditoriums.',
      },
      {
        title: 'Verifiable Diplomas',
        description: 'Cryptographically signed certificates of mastery and skills validation verifiable anywhere via unique codes.',
      },
    ]
  )
})

const aboutBlock = computed(() => {
  return cmsStore.currentPage?.sections?.about_block || {}
})

const defaultAboutFeatures = [
  'Distinguished Conservatory Faculty',
  'Flexible Online & Residential Paths',
  'Tamper-Proof Digital Certification',
  'M-Pesa & International Card Checkout',
  'Resumable HD Video Submissions',
  'Dedicated 1-on-1 Mentorship Studios',
]

const categoriesList = computed(() => {
  return (
    cmsStore.currentPage?.sections?.categories || [
      {
        title: 'Classical Piano',
        count_text: '12 Modules',
        image: 'https://images.unsplash.com/photo-1520523839898-507127b31130?auto=format&fit=crop&w=600&q=80',
      },
      {
        title: 'African Gospel & Jazz',
        count_text: '10 Modules',
        image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
      },
      {
        title: 'Strings & Orchestral Cello',
        count_text: '8 Modules',
        image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80',
      },
      {
        title: 'Vocal Technique & Production',
        count_text: '9 Modules',
        image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=600&q=80',
      },
    ]
  )
})

const instructorsList = computed(() => {
  return (
    cmsStore.currentPage?.sections?.instructors_spotlight || [
      {
        name: 'Maestro David Ochieng',
        designation: 'Chair of Piano & Composition',
        specialty: 'Classical Repertoire & Polyphony',
        image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      },
      {
        name: 'Dr. Sarah Wanjiku',
        designation: 'Director of Vocal Studies',
        specialty: 'Bel Canto & Contemporary Vocals',
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
      },
      {
        name: 'Prof. Brian Otieno',
        designation: 'Principal Strings Instructor',
        specialty: 'Violin, Viola & Chamber Music',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      },
      {
        name: 'Angela Muthoni',
        designation: 'Instructor of Gospel & Jazz Harmony',
        specialty: 'East African Gospel Progressions',
        image: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80',
      },
    ]
  )
})

const testimonialsList = computed(() => {
  return (
    cmsStore.currentPage?.sections?.testimonials || [
      {
        name: 'Grace Mwangi',
        role: 'Conservatory Piano Graduate',
        quote: 'The module progression and rubric feedback gave me the discipline I needed to prepare for international competitions. Having my certificate verifiable online made university admission seamless.',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      },
      {
        name: 'Emmanuel Kiprotich',
        role: 'Music Director, Nairobi',
        quote: 'The African Gospel Keyboard workshop opened my eyes to passing chords and modulation techniques. The 1-on-1 tutoring sessions with Angela were worth every single shilling.',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
      },
      {
        name: 'Cynthia Ndinda',
        role: 'Vocal Performance Student',
        quote: 'Studying with Dr. Sarah completely eliminated vocal strain and extended my upper register by a major third. The resumable video uploads made submitting assignments so convenient.',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&q=80',
      },
    ]
  )
})

const featuredCourses = computed(() => {
  if (coursesStore.catalog && coursesStore.catalog.length > 0) {
    return coursesStore.catalog.slice(0, 3)
  }
  return [
    {
      id: 1,
      title: 'Classical Piano Mastery: Bach to Chopin',
      slug: 'classical-piano-mastery',
      description: 'Comprehensive polyphonic technique, expressive rubato, and concert repertoire mastery.',
      level: 'intermediate',
      price_kes: 1500000,
      modules_count: 12,
      image_url: 'https://images.unsplash.com/photo-1520523839898-507127b31130?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 2,
      title: 'African Contemporary Gospel Keyboard',
      slug: 'african-contemporary-gospel-keyboard',
      description: 'Master passing chords, tritones, dominant substitutions, and traditional worship patterns.',
      level: 'advanced',
      price_kes: 1200000,
      modules_count: 10,
      image_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 3,
      title: 'Conservatory Cello Performance & Technique',
      slug: 'conservatory-cello-performance',
      description: 'Bach solo suites, tone production, vibrato control, and thumb position mastery.',
      level: 'all_levels',
      price_kes: 1800000,
      modules_count: 8,
      image_url: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80',
    },
  ]
})

function formatKes(centsOrKes) {
  const kes = centsOrKes > 100000 ? centsOrKes / 100 : centsOrKes
  return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(kes)
}

function nextSlide() {
  currentSlideIndex.value = (currentSlideIndex.value + 1) % slides.value.length
}

function prevSlide() {
  currentSlideIndex.value = (currentSlideIndex.value - 1 + slides.value.length) % slides.value.length
}

function setSlide(idx) {
  currentSlideIndex.value = idx
}

function pauseSlides() {
  if (slideTimer) {
    clearInterval(slideTimer)
    slideTimer = null
  }
}

function resumeSlides() {
  const prefersReducedMotion = typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (slideTimer || prefersReducedMotion) return
  slideTimer = setInterval(nextSlide, 7000)
}

onMounted(async () => {
  cmsStore.fetchPage('home').catch(() => {})
  coursesStore.fetchCatalog().catch(() => {})
  resumeSlides()
})

onUnmounted(() => {
  if (slideTimer) clearInterval(slideTimer)
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.7s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
