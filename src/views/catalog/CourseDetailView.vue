<template>
  <div class="course-detail-view catalog-page min-h-screen bg-[#fbfaf7] font-sans text-slate-800 pb-20">
    <!-- Shared public catalog hero -->
    <header class="catalog-hero relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-brass-900 text-white">
      <div aria-hidden="true" class="catalog-hero-glow catalog-glow-brass pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brass-500/15 blur-3xl"></div>
      <div aria-hidden="true" class="catalog-hero-glow catalog-glow-blue pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" class="catalog-breadcrumb mb-6">
          <ol class="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-widest text-white/70">
            <li><RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink></li>
            <li aria-hidden="true" class="text-white/40">/</li>
            <li><RouterLink to="/courses" class="transition-colors hover:text-white">Courses</RouterLink></li>
            <li aria-hidden="true" class="text-white/40">/</li>
            <li aria-current="page" class="max-w-xs truncate font-semibold text-brass-200">
              {{ course?.title || 'Course Details' }}
            </li>
          </ol>
        </nav>

        <div v-if="coursesStore.loading && !course" role="status" class="py-16 text-center">
          <LoadingSpinner text="Loading conservatory syllabus..." />
        </div>

        <div v-else-if="coursesStore.error && !course" role="alert" class="py-12 text-center">
          <p class="text-sm text-white/80">{{ coursesStore.error }}</p>
          <RouterLink to="/courses" class="catalog-cta mt-5 inline-flex rounded-xl px-5 py-2.5 text-sm font-bold">
            Return to Catalog
          </RouterLink>
        </div>

        <div v-else-if="!course" role="alert" class="py-12 text-center">
          <EmptyState
            title="Course not found"
            description="The course you are looking for does not exist or has been archived."
          >
            <RouterLink to="/courses" class="catalog-cta mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold">
              Return to Catalog
            </RouterLink>
          </EmptyState>
        </div>

        <div v-else class="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div class="space-y-5 lg:col-span-8">
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="catalog-badge-on-dark inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider">
                <span class="h-1.5 w-1.5 rounded-full bg-brass-300" aria-hidden="true"></span>
                Conservatory Performance Path
              </span>

              <span
                v-if="course.requires_sequential_levels"
                class="catalog-badge-on-dark inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold"
              >
                <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Sequential Level Progression
              </span>

              <span v-if="course.is_open_for_validation" class="catalog-badge-on-dark inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold">
                ✓ Certification Exam Included
              </span>
            </div>

            <h1 class="max-w-4xl font-serif text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              {{ course.title }}
            </h1>

            <p v-if="course.short_description" class="max-w-3xl text-base font-light leading-relaxed text-white/75 sm:text-lg">
              {{ course.short_description }}
            </p>
            <div
              v-else-if="course.description"
              class="prose prose-invert rich-text-content max-w-3xl overflow-x-auto text-sm text-white/75 sm:text-base"
              v-html="renderRichText(course.description, { dark: true })"
            ></div>

            <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-white/15 pt-4 text-xs text-white/75 sm:text-sm">
              <div v-if="course.instructors?.length" class="flex items-center gap-2">
                <div class="catalog-icon-tile-dark flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold">
                  {{ course.instructors[0].name.charAt(0) }}
                </div>
                <div>
                  <span class="block text-xs text-white/60">Instructor</span>
                  <span class="font-medium text-white">{{ course.instructors.map(i => i.name).join(', ') }}</span>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <div class="catalog-icon-tile-dark flex h-8 w-8 items-center justify-center rounded-full">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <div>
                  <span class="block text-xs text-white/60">Structure</span>
                  <span class="font-medium text-white">{{ course.modules?.length || 0 }} Progressive Modules</span>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <div class="catalog-icon-tile-dark flex h-8 w-8 items-center justify-center rounded-full">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <span class="block text-xs text-white/60">Pace &amp; Credential</span>
                  <span class="font-medium text-white">Self-Paced • Verifiable Certificate</span>
                </div>
              </div>

              <div class="flex items-center gap-1.5 font-semibold text-brass-300">
                <div class="flex text-sm text-brass-300" aria-hidden="true">★★★★★</div>
                <span class="text-xs text-white/60">(4.9/5 • Conservatory Cohort)</span>
              </div>
            </div>
          </div>

          <!-- Course visual preview -->
          <div class="lg:col-span-4">
            <div class="catalog-card group relative overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm">
              <div class="relative aspect-video overflow-hidden bg-navy-950">
                <iframe
                  v-if="playingHeroVideo && heroYoutubeId"
                  :src="`https://www.youtube.com/embed/${heroYoutubeId}?autoplay=1&rel=0`"
                  class="h-full w-full"
                  frameborder="0"
                  referrerpolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen
                ></iframe>
                <template v-else>
                  <img
                    :src="courseOverviewImageUrl"
                    :alt="course.title"
                    class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-transparent" aria-hidden="true"></div>

                  <button
                    v-if="firstPreviewLesson"
                    type="button"
                    @click="playHeroOrModalPreview"
                    class="absolute inset-0 m-auto flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-brass-500/90 text-navy-950 shadow-xl transition-all hover:scale-110 hover:bg-brass-400"
                    title="Watch Free Preview"
                    data-testid="hero-preview-play-btn"
                  >
                    <svg class="ml-0.5 h-6 w-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </button>
                </template>
              </div>

              <div class="flex items-center justify-between border-t border-slate-100 bg-white px-4 py-4 text-xs text-slate-600">
                <button
                  v-if="firstPreviewLesson"
                  type="button"
                  @click="watchPreview(firstPreviewLesson)"
                  class="flex cursor-pointer items-center gap-1.5 font-medium text-brass-700 hover:text-brass-800"
                >
                  <svg class="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
                  </svg>
                  <span>{{ firstPreviewLesson.title || 'Watch Free Course Preview' }}</span>
                </button>
                <span v-else class="flex items-center gap-1.5 font-medium text-brass-700">
                  Conservatory Curriculum
                </span>
                <span class="text-slate-500">Lifetime Online Access</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Main content & pricing -->
    <main v-if="course" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <div class="space-y-10 lg:col-span-8">
          <!-- Quick overview -->
          <section class="catalog-card space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            <h2 class="flex items-center gap-2 font-serif text-xl font-bold text-slate-900 sm:text-2xl">
              <span class="catalog-icon-tile flex h-6 w-2.5 rounded-full" aria-hidden="true"></span>
              Course Overview &amp; Performance Goals
            </h2>

            <div
              v-if="explicitCourseCoverUrl && !descriptionHasInlineImage"
              class="max-h-80 overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <img
                :src="explicitCourseCoverUrl"
                :alt="`${course.title} overview image`"
                class="h-full max-h-80 w-full object-cover"
                data-testid="course-overview-image"
              />
            </div>

            <div
              class="prose prose-slate rich-text-content max-w-none overflow-x-auto text-sm leading-relaxed text-slate-600 sm:text-base"
              v-html="renderRichText(course.description || course.short_description, { dark: false })"
            ></div>

            <div v-if="course.attachments?.length" class="space-y-2 border-t border-slate-100 pt-4">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500">Course Preview Media &amp; Resources</h3>
              <MaterialList :attachments="course.attachments" :dark="false" />
            </div>

            <div class="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:grid-cols-3">
              <div class="flex items-center gap-2.5">
                <span class="catalog-icon-tile flex h-7 w-7 items-center justify-center rounded-lg font-bold">1</span>
                <div>
                  <span class="block font-bold text-slate-800">Structured Mastery</span>
                  <span>Progressive difficulty levels</span>
                </div>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="catalog-icon-tile flex h-7 w-7 items-center justify-center rounded-lg font-bold">2</span>
                <div>
                  <span class="block font-bold text-slate-800">Direct Mentorship</span>
                  <span>Instructor feedback on tasks</span>
                </div>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="catalog-icon-tile flex h-7 w-7 items-center justify-center rounded-lg font-bold">3</span>
                <div>
                  <span class="block font-bold text-slate-800">Graduation</span>
                  <span>Verifiable BMAS certificate</span>
                </div>
              </div>
            </div>
          </section>

          <!-- Curriculum -->
          <section class="space-y-6">
            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 class="font-serif text-2xl font-bold text-slate-900">Curriculum &amp; Level Modules</h2>
                <p class="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Enroll in the complete bundle or register for individual level modules at your own pace.
                </p>
              </div>
              <div class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
                {{ course.modules?.length || 0 }} Modules • {{ totalLessonsCount }} Lessons Total
              </div>
            </div>

            <div class="space-y-5">
              <div
                v-for="(module, mIdx) in course.modules"
                :key="module.id"
                class="catalog-card overflow-hidden rounded-2xl border border-slate-200/80 transition-all duration-200 hover:border-brass-300"
              >
                <div class="flex flex-col gap-4 border-b border-slate-200/70 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div class="flex min-w-0 flex-1 items-center gap-3.5">
                    <img
                      v-if="resolveExplicitModuleCoverUrl(module)"
                      :src="resolveExplicitModuleCoverUrl(module)"
                      :alt="module.title"
                      class="h-12 w-14 shrink-0 rounded-xl border border-slate-200 object-cover sm:w-16"
                    />
                    <div v-else class="catalog-icon-tile flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl">
                      <span class="text-[8px] font-bold uppercase leading-none tracking-wider">Lvl</span>
                      <span class="font-serif text-sm font-extrabold leading-tight">{{ String(module.order || mIdx + 1).padStart(2, '0') }}</span>
                    </div>

                    <div class="min-w-0 flex-1">
                      <div class="mb-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                        <span :class="['rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider', levelBadgeClass(module.level)]">
                          Level {{ module.order || mIdx + 1 }} • {{ module.level }}
                        </span>
                        <span aria-hidden="true">•</span>
                        <span class="font-medium">{{ module.lessons?.length || 0 }} {{ (module.lessons?.length || 0) === 1 ? 'Lesson' : 'Lessons' }}</span>
                        <template v-if="formatModuleDuration(module)">
                          <span aria-hidden="true">•</span>
                          <span>{{ formatModuleDuration(module) }}</span>
                        </template>
                        <template v-if="module.attachments?.length">
                          <span aria-hidden="true">•</span>
                          <span class="font-medium text-brass-700">{{ module.attachments.length }} {{ module.attachments.length === 1 ? 'Resource' : 'Resources' }}</span>
                        </template>
                      </div>

                      <h3 class="truncate font-serif text-base font-bold text-slate-900 sm:text-lg">
                        {{ module.title }}
                      </h3>
                    </div>
                  </div>

                  <div class="flex shrink-0 items-center justify-between gap-3.5 border-t border-slate-200/60 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                    <template v-if="isModuleOwned(module.id) && course.upgrade_pricing?.enrollment_uuid">
                      <span class="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                        ✓ Unlocked
                      </span>
                      <RouterLink
                        :to="`/student/courses/${course.upgrade_pricing.enrollment_uuid}/player?module=${module.id}`"
                        class="catalog-cta inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                      >
                        <span>Study Module</span>
                        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </RouterLink>
                    </template>
                    <template v-else>
                      <div class="text-left sm:text-right">
                        <div class="flex items-baseline gap-1.5 sm:justify-end">
                          <span class="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                            KES {{ module.price_formatted }}
                          </span>
                          <span class="text-[11px] font-medium text-slate-400">
                            (${{ module.price_usd_formatted }})
                          </span>
                        </div>
                        <span class="block text-[10px] leading-tight text-slate-400">
                          Single module • Credited to bundle
                        </span>
                      </div>

                      <button
                        type="button"
                        @click="enrollInModule(module)"
                        data-testid="buy-single-module-btn"
                        class="catalog-cta inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                      >
                        <span>Buy Module</span>
                        <svg class="h-3.5 w-3.5 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </template>
                  </div>
                </div>

                <div v-if="module.description" class="border-b border-slate-100 bg-white px-5 py-4">
                  <div
                    :class="[
                      'relative transition-all duration-300',
                      isModuleDescriptionLong(module.description) && !expandedModuleDescriptions[module.id] ? 'max-h-44 overflow-hidden' : ''
                    ]"
                  >
                    <div class="overflow-x-auto">
                      <div
                        class="prose prose-slate rich-text-content module-rich-text max-w-none text-xs leading-relaxed text-slate-600 sm:text-sm"
                        v-html="renderRichText(module.description, { dark: false })"
                      ></div>
                    </div>

                    <div
                      v-if="isModuleDescriptionLong(module.description) && !expandedModuleDescriptions[module.id]"
                      class="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/90 to-transparent"
                      aria-hidden="true"
                    ></div>
                  </div>

                  <button
                    v-if="isModuleDescriptionLong(module.description)"
                    type="button"
                    @click="toggleModuleDescription(module.id)"
                    class="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brass-700 hover:text-brass-800"
                  >
                    <span>{{ expandedModuleDescriptions[module.id] ? 'Show less' : 'Read full syllabus' }}</span>
                    <svg
                      :class="['h-3.5 w-3.5 transition-transform duration-200', expandedModuleDescriptions[module.id] ? 'rotate-180' : '']"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                <div class="space-y-4 bg-white p-5">
                  <div v-if="module.attachments?.length" class="space-y-2.5 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5">
                    <div class="flex items-center justify-between">
                      <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Module Preview Media &amp; Resources
                      </span>
                      <span class="text-[11px] text-slate-400">{{ module.attachments.length }} item(s)</span>
                    </div>
                    <MaterialList :attachments="module.attachments" :dark="false" />
                  </div>

                  <div class="space-y-2">
                    <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Lessons ({{ module.lessons?.length || 0 }})
                    </div>

                    <div
                      v-if="!module.lessons?.length"
                      class="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-center text-xs italic text-slate-400"
                    >
                      Lessons for this module are being finalized.
                    </div>

                    <div v-else class="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200/70 bg-slate-50/40">
                      <div
                        v-for="(lesson, lIdx) in module.lessons"
                        :key="lesson.id"
                        class="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-brass-50/40"
                      >
                        <div class="flex min-w-0 items-center gap-3">
                          <span class="w-5 shrink-0 text-center font-mono text-[11px] font-semibold text-slate-400">
                            {{ String(lIdx + 1).padStart(2, '0') }}
                          </span>

                          <span :class="['flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border', typeIconClass(lesson.type)]">
                            <svg v-if="lesson.type === 'youtube'" class="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                            </svg>
                            <svg v-else-if="lesson.type === 'audio'" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                            </svg>
                            <svg v-else-if="lesson.type === 'richtext' || lesson.type === 'text'" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                          </span>

                          <div class="min-w-0">
                            <div class="flex items-center gap-2 text-xs font-semibold text-slate-800 sm:text-sm">
                              <span class="truncate">{{ lesson.title }}</span>
                              <span v-if="lesson.is_preview" class="shrink-0 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                Preview
                              </span>
                            </div>
                            <div class="text-[11px] text-slate-400">
                              {{ formatDuration(lesson.duration_seconds) }} • {{ capitalize(lesson.type) }}
                            </div>
                          </div>
                        </div>

                        <div class="shrink-0">
                          <RouterLink
                            v-if="isModuleOwned(module.id) && course.upgrade_pricing?.enrollment_uuid"
                            :to="`/student/courses/${course.upgrade_pricing.enrollment_uuid}/player?lesson=${lesson.uuid}`"
                            class="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-500 hover:text-white"
                          >
                            <svg class="h-3 w-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                            <span>Open Lesson</span>
                          </RouterLink>
                          <button
                            v-else-if="lesson.is_preview"
                            type="button"
                            @click="watchPreview(lesson)"
                            class="inline-flex cursor-pointer items-center gap-1 rounded-md bg-brass-100 px-2.5 py-1 text-[11px] font-semibold text-brass-800 hover:bg-brass-500 hover:text-navy-950"
                          >
                            <svg class="h-3 w-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                            <span>Preview</span>
                          </button>
                          <span v-else class="inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <svg class="h-3.5 w-3.5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            <span class="hidden sm:inline">Enrolled</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- Purchase & validation -->
        <aside class="space-y-6 lg:sticky lg:top-6 lg:col-span-4">
          <div class="catalog-card relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
            <div class="flex items-center justify-between border-b border-slate-100 pb-4">
              <span class="text-xs font-bold uppercase tracking-wider text-brass-700">
                All-Inclusive Conservatory Bundle
              </span>
              <span v-if="course.pricing?.bundle_savings_kes > 0" class="catalog-badge rounded-full px-2.5 py-0.5 text-xs font-extrabold">
                Save KES {{ course.pricing.bundle_savings_formatted }}
              </span>
            </div>

            <div class="space-y-1 py-4">
              <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Tuition Fee</div>
              <div class="font-serif text-3xl font-extrabold text-slate-900">
                KES {{ course.pricing?.bundle_price_formatted }}
              </div>
              <div class="text-xs font-medium text-slate-600">
                ${{ course.pricing?.bundle_price_usd_formatted }} USD
              </div>

              <div class="mt-2 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <div class="flex justify-between gap-3">
                  <span>Individual levels sum:</span>
                  <span class="text-right line-through">
                    KES {{ course.pricing?.total_modules_formatted }} (${{ course.pricing?.total_modules_usd_formatted }})
                  </span>
                </div>
                <div v-if="course.pricing?.bundle_savings_kes > 0" class="flex justify-between gap-3 font-semibold text-emerald-700">
                  <span>Bundle savings discount:</span>
                  <span class="text-right">- KES {{ course.pricing.bundle_savings_formatted }} (-${{ course.pricing.bundle_savings_usd_formatted }})</span>
                </div>
              </div>
            </div>

            <div
              v-if="course.upgrade_pricing?.is_enrolled && course.upgrade_pricing?.enrollment_uuid"
              class="mb-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5"
            >
              <div class="flex items-center justify-between text-xs">
                <span class="font-bold uppercase tracking-wide text-emerald-800">✓ Enrolled in Course</span>
                <span class="font-bold text-brass-700">
                  {{ Math.round(Number(course.upgrade_pricing.progress_percent || 0)) }}% Complete
                </span>
              </div>
              <div class="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  class="h-full bg-gradient-to-r from-emerald-500 to-brass-500 transition-all duration-500"
                  :style="{ width: `${course.upgrade_pricing.progress_percent || 0}%` }"
                ></div>
              </div>
            </div>

            <div
              v-if="course.upgrade_pricing?.is_validation_path"
              class="mb-4 space-y-1.5 rounded-xl border border-brass-200 bg-brass-50 p-3.5"
            >
              <div class="text-xs font-bold uppercase tracking-wide text-brass-800">⭐ Skills Track Credit Available</div>
              <p class="text-xs text-slate-700">
                <strong class="text-slate-900">KES {{ (course.upgrade_pricing.total_paid_kes / 100).toLocaleString() }}</strong> already credited toward this course.
              </p>
              <div class="flex items-baseline justify-between border-t border-brass-200 pt-2 text-xs">
                <span class="font-medium text-slate-600">Upgrade Balance:</span>
                <span class="text-base font-bold text-slate-900">KES {{ course.upgrade_pricing.upgrade_price_formatted }}</span>
              </div>
            </div>

            <div
              v-else-if="course.upgrade_pricing?.has_owned_modules && !isFullyEnrolled"
              class="mb-4 space-y-1.5 rounded-xl border border-brass-200 bg-brass-50 p-3.5"
            >
              <div class="text-xs font-bold uppercase tracking-wide text-brass-800">⭐ Module Credit Applied</div>
              <p class="text-xs text-slate-700">
                You already own module(s) in this course with <strong class="text-slate-900">KES {{ (course.upgrade_pricing.total_paid_kes / 100).toLocaleString() }}</strong> previously paid.
              </p>
              <div class="flex items-baseline justify-between border-t border-brass-200 pt-2 text-xs">
                <span class="font-medium text-slate-600">Upgrade Balance:</span>
                <span class="text-base font-bold text-slate-900">KES {{ course.upgrade_pricing.upgrade_price_formatted }}</span>
              </div>
            </div>

            <div class="space-y-3 pt-1">
              <RouterLink
                v-if="course.upgrade_pricing?.is_enrolled && course.upgrade_pricing?.enrollment_uuid"
                :to="`/student/courses/${course.upgrade_pricing.enrollment_uuid}/player`"
                class="catalog-cta flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold sm:text-sm"
              >
                <span>Continue Learning in Player</span>
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </RouterLink>

              <button
                v-if="authStore.isAuthenticated && !isFullyEnrolled"
                @click="openPurchaseModal"
                class="catalog-cta flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold sm:text-sm"
              >
                <span>{{ course.upgrade_pricing?.has_owned_modules || course.upgrade_pricing?.is_validation_path ? 'Upgrade to Full Course' : 'Enroll in Full Course' }}</span>
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>

              <RouterLink
                v-else-if="!authStore.isAuthenticated"
                to="/register"
                class="catalog-cta block w-full rounded-xl px-5 py-2.5 text-center text-xs font-bold sm:text-sm"
              >
                Register to Enroll
              </RouterLink>

              <ul class="space-y-2 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
                <li class="flex items-center gap-2">
                  <span class="font-bold text-brass-600" aria-hidden="true">✓</span>
                  <span>Lifetime access to all lessons &amp; future updates</span>
                </li>
                <li class="flex items-center gap-2">
                  <span class="font-bold text-brass-600" aria-hidden="true">✓</span>
                  <span>High-resolution sheet music &amp; play-along audio stems</span>
                </li>
                <li class="flex items-center gap-2">
                  <span class="font-bold text-brass-600" aria-hidden="true">✓</span>
                  <span>Instructor assignment grading &amp; personalized feedback</span>
                </li>
                <li class="flex items-center gap-2">
                  <span class="font-bold text-brass-600" aria-hidden="true">✓</span>
                  <span>Official verifiable Bariton Music Academy certificate</span>
                </li>
              </ul>
            </div>
          </div>

          <div
            v-if="course.is_open_for_validation && !course.upgrade_pricing?.is_validation_path"
            class="catalog-card space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
          >
            <div class="flex items-center justify-between">
              <span class="catalog-badge rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
                Direct Validation Track
              </span>
              <span class="text-xs text-slate-400">Assessments Only</span>
            </div>

            <div>
              <h3 class="font-serif text-base font-bold text-slate-900">Professional Skills Validation</h3>
              <p class="mt-1 text-xs leading-relaxed text-slate-600">
                Skip instructional lessons and take module performance assessments plus the final examination directly to earn your official <strong>Certificate of Skills Validation</strong>.
              </p>
            </div>

            <div class="flex items-baseline justify-between border-t border-slate-100 pt-2">
              <div>
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">Assessment Fee</span>
                <span class="font-serif text-2xl font-bold text-slate-900">
                  KES {{ course.validation_pricing?.price_kes_formatted }}
                </span>
                <span class="ml-1 text-xs text-slate-500">
                  (${{ course.validation_pricing?.price_usd_formatted }} USD)
                </span>
              </div>
            </div>

            <button
              @click="enrollInValidationTrack"
              class="catalog-secondary w-full cursor-pointer rounded-xl border px-4 py-2.5 text-center text-xs font-bold uppercase tracking-wider"
            >
              Take Practical Assessments Only
            </button>
            <p class="text-center text-[10px] text-slate-400">
              Credit can be upgraded to the complete instructional bundle anytime.
            </p>
          </div>
        </aside>
      </div>
    </main>

    <!-- Free preview lesson modal -->
    <Modal :open="showPreviewModal" :show="showPreviewModal" @close="closePreviewModal" max-width="max-w-3xl">
      <div v-if="previewLesson" class="space-y-4">
        <div class="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-brass-300">Free Conservatory Preview</span>
            <h3 class="font-serif text-xl font-bold text-white">{{ previewLesson.title }}</h3>
          </div>
          <button @click="closePreviewModal" class="cursor-pointer p-1 text-slate-400 hover:text-white" aria-label="Close preview">
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div v-if="previewLesson.type === 'youtube'" class="aspect-video w-full overflow-hidden rounded-xl bg-black shadow-lg">
          <iframe
            :src="`https://www.youtube.com/embed/${extractYouTubeId(previewLesson.youtube_video_id)}?autoplay=1&rel=0`"
            class="h-full w-full"
            frameborder="0"
            referrerpolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        </div>

        <div v-else-if="previewLesson.type === 'richtext' || previewLesson.type === 'text'" class="catalog-preview-surface max-h-96 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900/90 p-6">
          <div class="prose prose-invert rich-text-content max-w-none overflow-x-auto text-sm" v-html="renderRichText(previewLesson.content, { dark: true })"></div>
        </div>

        <div v-else-if="previewLesson.type === 'audio'" class="catalog-preview-surface space-y-4 rounded-xl border border-brass-500/30 bg-slate-900/90 p-6 text-center">
          <p class="text-xs font-medium text-brass-300">Free Audio Masterclass Preview</p>
          <audio :src="resolveMediaUrl(previewLesson.stream_url)" controls class="w-full"></audio>
        </div>

        <div v-else-if="previewLesson.type === 'pdf'" class="space-y-3">
          <PdfViewer
            v-if="previewLesson.stream_url"
            :src="resolveMediaUrl(previewLesson.stream_url)"
            :title="previewLesson.file_name || previewLesson.title"
            :file-size-bytes="previewLesson.file_size_bytes"
            :dark="true"
            :default-open="true"
            height-class="h-[520px]"
          />
        </div>

        <p v-if="previewLesson.summary" class="text-sm leading-relaxed text-slate-300">
          {{ previewLesson.summary }}
        </p>

        <div class="flex justify-end border-t border-white/10 pt-3">
          <button
            @click="closePreviewModal"
            class="cursor-pointer rounded-lg bg-brass-500 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-brass-400"
          >
            Close Preview
          </button>
        </div>
      </div>
    </Modal>
  </div>
</template>

<script setup>
import { computed, reactive, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCoursesStore } from '../../stores/courses';
import { useAuthStore } from '../../stores/auth';
import { useUiStore } from '../../stores/ui';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import Modal from '../../components/ui/Modal.vue';
import MaterialList from '../../components/ui/MaterialList.vue';
import PdfViewer from '../../components/ui/PdfViewer.vue';
import {
  renderRichText,
  resolveMediaUrl,
  extractYouTubeId,
  extractFirstImageUrl,
  getYouTubeThumbnail,
} from '../../lib/richText';

const route = useRoute();
const router = useRouter();
const coursesStore = useCoursesStore();
const authStore = useAuthStore();
const uiStore = useUiStore();

const course = computed(() => coursesStore.currentCourse);
const showPreviewModal = ref(false);
const previewLesson = ref(null);
const playingHeroVideo = ref(false);
const expandedModuleDescriptions = reactive({});

const firstPreviewLesson = computed(() => {
  if (!course.value) return null;

  // 1. Explicit preview lesson
  if (course.value.modules) {
    for (const mod of course.value.modules) {
      if (mod.lessons) {
        const prev = mod.lessons.find(l => l.is_preview);
        if (prev) return prev;
      }
    }
  }

  // 2. Course-level YouTube attachment
  const courseYt = (course.value.attachments || []).find(a => a.kind === 'youtube' && a.youtube_video_id);
  if (courseYt) {
    return {
      id: `att-${courseYt.id}`,
      title: courseYt.title || `${course.value.title} — Course Preview`,
      type: 'youtube',
      youtube_video_id: courseYt.youtube_video_id,
      is_preview: true,
    };
  }

  // 3. Module-level YouTube attachment or first YouTube lesson
  if (course.value.modules) {
    for (const mod of course.value.modules) {
      const modYt = (mod.attachments || []).find(a => a.kind === 'youtube' && a.youtube_video_id);
      if (modYt) {
        return {
          id: `mod-att-${modYt.id}`,
          title: modYt.title || `${mod.title} — Preview`,
          type: 'youtube',
          youtube_video_id: modYt.youtube_video_id,
          is_preview: true,
        };
      }
      const ytLesson = (mod.lessons || []).find(l => l.type === 'youtube' && l.youtube_video_id);
      if (ytLesson) return ytLesson;
    }
  }

  return null;
});

const heroYoutubeId = computed(() => {
  if (firstPreviewLesson.value?.type === 'youtube' && firstPreviewLesson.value.youtube_video_id) {
    return extractYouTubeId(firstPreviewLesson.value.youtube_video_id);
  }
  return '';
});

const explicitCourseCoverUrl = computed(() => {
  if (!course.value) return '';
  const direct = resolveMediaUrl(course.value.thumbnail_url || course.value.thumbnail_path);
  if (direct) return direct;
  const imgAtt = (course.value.attachments || []).find(a => a.kind === 'image' && a.url);
  if (imgAtt) return resolveMediaUrl(imgAtt.url);
  return '';
});

const descriptionHasInlineImage = computed(() => {
  return Boolean(extractFirstImageUrl(course.value?.description));
});

const courseOverviewImageUrl = computed(() => {
  if (explicitCourseCoverUrl.value) return explicitCourseCoverUrl.value;
  const fromDesc = extractFirstImageUrl(course.value?.description);
  if (fromDesc) return fromDesc;
  if (course.value?.modules) {
    for (const mod of course.value.modules) {
      const modImg = resolveModuleImageUrl(mod);
      if (modImg) return modImg;
    }
  }
  if (heroYoutubeId.value) {
    return getYouTubeThumbnail(heroYoutubeId.value, 'hqdefault');
  }
  return 'https://images.unsplash.com/photo-1520523839898-507127b31130?auto=format&fit=crop&w=800&q=80';
});

function resolveModuleImageUrl(module) {
  if (!module) return '';
  return (
    resolveMediaUrl(module.image_url || module.image_path) ||
    extractFirstImageUrl(module.description)
  );
}

/**
 * Resolve module header thumbnail without duplicating an image that is already rendered
 * inside the full-width module rich-text description right below the header.
 */
function resolveExplicitModuleCoverUrl(module) {
  if (!module) return '';
  return resolveMediaUrl(module.image_url || module.image_path);
}

function isModuleDescriptionLong(desc) {
  if (!desc || typeof desc !== 'string') return false;
  return desc.length > 420 || /!\[[^\]]*\]\([^)]+\)|<img\s/i.test(desc);
}

function toggleModuleDescription(moduleId) {
  expandedModuleDescriptions[moduleId] = !expandedModuleDescriptions[moduleId];
}

function formatModuleDuration(module) {
  if (!module?.lessons?.length) return '';
  const totalSecs = module.lessons.reduce((sum, l) => sum + Number(l.duration_seconds || 0), 0);
  if (totalSecs <= 0) return 'Self-paced';
  const mins = Math.max(1, Math.round(totalSecs / 60));
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
  }
  return `${mins} mins`;
}

function playHeroOrModalPreview() {
  if (heroYoutubeId.value) {
    playingHeroVideo.value = true;
  } else if (firstPreviewLesson.value) {
    watchPreview(firstPreviewLesson.value);
  }
}

const totalLessonsCount = computed(() => {
  if (!course.value?.modules) return 0;
  return course.value.modules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
});

const ownedModuleIdSet = computed(() => {
  return new Set(course.value?.upgrade_pricing?.owned_module_ids || []);
});

function isModuleOwned(moduleId) {
  return ownedModuleIdSet.value.has(moduleId);
}

const isFullyEnrolled = computed(() => {
  const mods = course.value?.modules || [];
  if (!mods.length || !course.value?.upgrade_pricing?.has_owned_modules) return false;
  return mods.every(m => ownedModuleIdSet.value.has(m.id));
});

function levelBadgeClass(level) {
  if (level === 'beginner') return 'catalog-badge catalog-level-badge is-beginner';
  if (level === 'intermediate') return 'catalog-badge catalog-level-badge is-intermediate';
  if (level === 'advanced') return 'catalog-badge catalog-level-badge is-advanced';
  return 'catalog-badge catalog-level-badge';
}

function typeIconClass(type) {
  if (type === 'youtube') return 'bg-rose-100 text-rose-600 border border-rose-200';
  if (type === 'audio') return 'bg-amber-100 text-amber-600 border border-amber-200';
  if (type === 'richtext' || type === 'text') return 'bg-emerald-100 text-emerald-600 border border-emerald-200';
  return 'bg-sky-100 text-sky-600 border border-sky-200';
}

function formatDuration(seconds) {
  if (!seconds) return 'Self-paced';
  const mins = Math.floor(seconds / 60);
  return `${mins} mins`;
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function watchPreview(lesson) {
  previewLesson.value = lesson;
  showPreviewModal.value = true;
}

function closePreviewModal() {
  showPreviewModal.value = false;
  previewLesson.value = null;
}

function openPurchaseModal() {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: route.fullPath } });
    return;
  }

  if (course.value?.upgrade_pricing?.has_owned_modules || course.value?.upgrade_pricing?.is_validation_path) {
    router.push({ path: '/checkout', query: { type: 'bundle_upgrade', id: course.value.id } });
  } else {
    router.push({ path: '/checkout', query: { type: 'course_bundle', id: course.value.id } });
  }
}

function enrollInValidationTrack() {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: route.fullPath } });
    return;
  }

  router.push({ path: '/checkout', query: { type: 'assessment_package', id: course.value.id } });
}

function enrollInModule(module) {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: route.fullPath } });
    return;
  }

  router.push({ path: '/checkout', query: { type: 'module', id: module.id } });
}

onMounted(async () => {
  const slug = route.params.slug;
  if (slug) {
    await coursesStore.fetchCourse(slug);
  }
});
</script>

<style scoped>
.module-rich-text :deep(img) {
  max-height: 240px;
  width: auto;
  object-fit: cover;
  border-radius: 0.75rem;
}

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

  .catalog-hero .catalog-eyebrow,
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
}
</style>
