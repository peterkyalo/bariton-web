<template>
  <div class="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-serif font-bold text-slate-950 tracking-tight">
          My Enrolled Courses
        </h1>
        <p class="text-sm text-slate-600 mt-1">
          Continue your study, review sheet music, practice with masterclasses, and complete assignments.
        </p>
      </div>

      <router-link to="/courses" class="btn btn-secondary text-xs flex items-center gap-2 self-start sm:self-auto">
        <span>Browse Course Catalog</span>
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </router-link>
    </div>

    <div v-if="coursesStore.loading" class="flex justify-center py-20">
      <LoadingSpinner text="Loading your courses..." />
    </div>

    <div v-else-if="coursesStore.studentEnrollments.length === 0" class="py-16">
      <EmptyState
        title="No enrollments yet"
        description="You have not enrolled in any courses yet. Discover our conservatory offerings in the catalog."
      >
        <router-link to="/courses" class="btn btn-primary mt-4">
          Explore Courses
        </router-link>
      </EmptyState>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="enrollment in coursesStore.studentEnrollments"
        :key="enrollment.id"
        data-testid="enrolled-course-card"
        class="card rounded-2xl bg-white border border-slate-200 hover:border-amber-400 transition-all flex flex-col justify-between overflow-hidden"
      >
        <div>
          <!-- Course Cover Thumbnail -->
          <div class="h-40 bg-slate-100 relative overflow-hidden border-b border-slate-200">
            <img
              v-if="resolveEnrollmentCover(enrollment)"
              :src="resolveEnrollmentCover(enrollment)"
              :alt="enrollment.course?.title"
              class="w-full h-full object-cover"
            />
            <div v-else class="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 text-4xl">
              🎼
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 px-5 pt-4">
            <span class="rounded-full border border-amber-200 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
              {{ enrollment.path_type === 'validation' ? 'Skills Validation Track' : 'Conservatory Track' }}
            </span>
            <span
              class="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold"
              :class="enrollment.status === 'completed' ? 'text-emerald-700' : 'text-slate-700'"
            >
              {{ enrollment.status === 'completed' ? '✓ Completed' : 'In Progress' }}
            </span>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 px-5 pt-2 text-[11px] font-medium text-slate-600">
            <span>{{ getUnlockedModulesCount(enrollment) }}/{{ enrollment.modules?.length || 0 }} Modules Unlocked</span>
            <span>{{ getCompletedLessonsCount(enrollment) }}/{{ getTotalLessonsCount(enrollment) }} Lessons Completed</span>
          </div>

          <div class="p-5 space-y-4">
            <div>
              <h3 class="text-xl font-serif font-bold text-slate-950">
                {{ enrollment.course?.title }}
              </h3>
              <p class="text-xs text-slate-600 mt-1 line-clamp-2">
                {{ enrollment.course?.short_description || stripRichTextToPlain(enrollment.course?.description) }}
              </p>
            </div>

            <!-- Unlocked Module Pills -->
            <div v-if="enrollment.modules?.length" class="space-y-1.5 pt-1">
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Enrolled Curriculum Modules
              </span>
              <div class="space-y-1 max-h-32 overflow-y-auto pr-1">
                <router-link
                  v-for="mod in enrollment.modules"
                  :key="mod.id"
                  data-testid="enrolled-module-pill"
                  :to="mod.is_unlocked ? `/student/courses/${enrollment.uuid}/player?module=${mod.id}` : `/courses/${enrollment.course?.slug}`"
                  class="flex items-center justify-between rounded-lg border bg-white px-2.5 py-1.5 text-xs transition-colors"
                  :class="mod.is_unlocked ? 'border-slate-200 text-slate-800 hover:border-amber-400' : 'border-dashed border-slate-300 text-slate-500'"
                >
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="shrink-0 rounded border border-amber-200 bg-white px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                      {{ mod.level }}
                    </span>
                    <span class="truncate">{{ mod.title }}</span>
                  </div>
                  <span v-if="mod.is_unlocked" class="ml-2 shrink-0 text-[11px] font-bold text-emerald-700">
                    {{ mod.progress_percent || 0 }}%
                  </span>
                  <span v-else class="ml-2 shrink-0 text-[10px] text-slate-500">Locked</span>
                </router-link>
              </div>
            </div>

            <!-- Progress Bar -->
            <div class="space-y-1.5 pt-1">
              <div class="flex justify-between text-xs">
                <span class="text-slate-600">Overall Course Progress</span>
                <span class="font-bold text-amber-700">{{ Math.round(Number(enrollment.progress_percent || 0)) }}%</span>
              </div>
              <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-gold-500 to-amber-300 transition-all duration-500"
                  :style="{ width: `${enrollment.progress_percent || 0}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div class="p-5 pt-0 flex items-center gap-2">
          <router-link
            :to="`/student/courses/${enrollment.uuid}/player`"
            class="btn btn-primary flex-1 text-center py-2.5 font-bold text-xs flex items-center justify-center gap-2"
          >
            <span>{{ enrollment.path_type === 'validation' ? 'Go to Assessment Studio' : 'Continue Learning' }}</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useCoursesStore } from '../../stores/courses';
import LoadingSpinner from '../../components/ui/LoadingSpinner.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import { resolveMediaUrl, extractFirstImageUrl, stripRichTextToPlain } from '../../lib/richText';

const coursesStore = useCoursesStore();

function resolveEnrollmentCover(enrollment) {
  const c = enrollment?.course;
  if (!c) return '';
  const explicit = resolveMediaUrl(c.thumbnail_url || c.thumbnail_path || '');
  if (explicit) return explicit;
  const fromDesc = extractFirstImageUrl(c.description || '');
  if (fromDesc) return fromDesc;
  if (Array.isArray(enrollment.modules)) {
    for (const m of enrollment.modules) {
      const mCover = resolveMediaUrl(m.image_url || m.image_path || '') || extractFirstImageUrl(m.description || '');
      if (mCover) return mCover;
    }
  }
  return '';
}

function getUnlockedModulesCount(enrollment) {
  if (!Array.isArray(enrollment?.modules)) return 0;
  return enrollment.modules.filter(m => m.is_unlocked).length;
}

function getTotalLessonsCount(enrollment) {
  if (!Array.isArray(enrollment?.modules)) return 0;
  return enrollment.modules
    .filter(m => m.is_unlocked)
    .reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
}

function getCompletedLessonsCount(enrollment) {
  if (!Array.isArray(enrollment?.modules)) return 0;
  let done = 0;
  for (const m of enrollment.modules) {
    if (!m.is_unlocked || !Array.isArray(m.lessons)) continue;
    for (const l of m.lessons) {
      if ((enrollment.progress_map?.[l.id]?.status || l.progress?.status) === 'completed') {
        done++;
      }
    }
  }
  return done;
}

onMounted(() => {
  coursesStore.fetchStudentEnrollments();
});
</script>
