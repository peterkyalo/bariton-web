<script setup>
import { onMounted, computed, ref, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useExamsStore } from '@/stores/exams'

const route = useRoute()
const router = useRouter()
const examsStore = useExamsStore()
const searchCode = ref('')

const code = computed(() => route.params.code || '')

async function runVerification(value) {
  if (!value) return
  try {
    await examsStore.verifyCertificate(value)
  } catch {
    // The store exposes the message in examsStore.error; keep the UI stable.
  }
}

async function handleSearch() {
  const value = searchCode.value.trim()
  if (!value) return

  await runVerification(value)

  if (value !== code.value) {
    router.replace({ name: 'certificate.verify', params: { code: value } })
  }
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

watch(code, (value) => {
  if (value) {
    searchCode.value = value
    runVerification(value)
  }
})

onMounted(() => {
  if (code.value) {
    searchCode.value = code.value
    runVerification(code.value)
  }
})
</script>

<template>
  <div class="public-page">
    <section class="landing-hero landing-text-on-dark py-16 lg:py-20">
      <div class="landing-container text-center">
        <span class="landing-eyebrow landing-eyebrow-on-dark">Academic Registry</span>
        <h1 class="mt-5 text-4xl sm:text-5xl">Official Credential Verification</h1>
        <p class="mx-auto mt-5 max-w-2xl text-base text-slate-200/90 leading-relaxed">
          Authenticate a Bariton Music Academy diploma or certificate in seconds.
        </p>
        <nav class="mt-7 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-300" aria-label="Breadcrumb">
          <RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink>
          <span aria-hidden="true">/</span>
          <span class="landing-breadcrumb-current font-semibold" aria-current="page">Verify</span>
        </nav>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-container max-w-4xl">
        <form class="landing-panel flex flex-col gap-3 p-5 sm:flex-row sm:items-center" @submit.prevent="handleSearch">
          <label class="sr-only" for="certificate-code">Certificate code</label>
          <input
            id="certificate-code"
            v-model="searchCode"
            type="text"
            placeholder="e.g. BMAS-CERT-ABC12345"
            class="landing-input min-w-0 flex-1 px-4 py-3 text-sm tracking-wide"
          />
          <button
            type="submit"
            :disabled="examsStore.loading"
            class="landing-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg v-if="!examsStore.loading" aria-hidden="true" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span>{{ examsStore.loading ? 'Verifying...' : 'Verify Credential' }}</span>
          </button>
        </form>

        <div v-if="examsStore.loading" class="mt-8 text-center" role="status" aria-live="polite">
          <span class="landing-muted text-sm">Checking the academic registry...</span>
        </div>

        <div
          v-else-if="examsStore.error"
          class="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center"
          role="alert"
          aria-live="assertive"
        >
          <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-xl text-rose-700" aria-hidden="true">✕</span>
          <h2 class="mt-4 text-xl">Credential Not Recognized</h2>
          <p class="landing-muted mt-2 text-sm">{{ examsStore.error }}</p>
        </div>

        <article
          v-else-if="examsStore.verificationResult"
          class="landing-panel mt-8 overflow-hidden"
        >
          <div
            class="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4 sm:px-8"
            :class="{
              'border-emerald-200 bg-emerald-50 text-emerald-900': examsStore.verificationResult.status === 'issued',
              'border-rose-200 bg-rose-50 text-rose-900': examsStore.verificationResult.status === 'revoked',
              'border-[var(--landing-brass)] bg-[var(--landing-brass-wash)] text-[var(--landing-ink)]': examsStore.verificationResult.status === 'replaced',
            }"
            role="status"
          >
            <div class="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider">
              <span aria-hidden="true" class="text-base">
                {{ examsStore.verificationResult.status === 'issued' ? '✓' : examsStore.verificationResult.status === 'revoked' ? '⚠' : '↻' }}
              </span>
              <span>
                {{
                  examsStore.verificationResult.status === 'issued'
                    ? 'Official Credential Verified & Valid'
                    : examsStore.verificationResult.status === 'revoked'
                      ? 'Certificate Revoked / Null and Void'
                      : 'Certificate Superseded / Reissued'
                }}
              </span>
            </div>
            <code class="rounded bg-white/70 px-2 py-1 text-xs font-semibold tracking-wide">{{ examsStore.verificationResult.certificate_code }}</code>
          </div>

          <div class="space-y-6 p-6 sm:p-8">
            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <span class="block text-xs font-semibold uppercase tracking-wider text-[var(--landing-muted)]">Holder Name</span>
                <span class="mt-1 block text-2xl font-semibold">{{ examsStore.verificationResult.holder_name }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold uppercase tracking-wider text-[var(--landing-muted)]">Course Title</span>
                <span class="mt-1 block text-xl font-semibold text-[var(--landing-brass-dark)]">{{ examsStore.verificationResult.course_title }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold uppercase tracking-wider text-[var(--landing-muted)]">Issue Date</span>
                <span class="mt-1 block text-sm font-medium">{{ formatDate(examsStore.verificationResult.issued_at) }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold uppercase tracking-wider text-[var(--landing-muted)]">Credential Track</span>
                <span
                  class="mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold"
                  :class="examsStore.verificationResult.path_type === 'validation'
                    ? 'bg-[var(--landing-brass-wash)] text-[var(--landing-brass-dark)]'
                    : 'bg-emerald-50 text-emerald-800'"
                >
                  {{ examsStore.verificationResult.path_type === 'validation' ? 'Skills Validation Track (Assessment Only)' : 'Standard Conservatory Track' }}
                </span>
                <p class="landing-muted mt-2 text-xs leading-relaxed">
                  {{ examsStore.verificationResult.assessment_note || (examsStore.verificationResult.path_type === 'validation' ? 'The holder completed assessment examinations only.' : 'The holder fulfilled all instructional curriculum requirements and examinations.') }}
                </p>
              </div>
            </div>

            <div
              v-if="examsStore.verificationResult.status === 'revoked'"
              class="rounded-xl border border-rose-200 bg-rose-50 p-4"
            >
              <span class="block text-xs font-bold uppercase tracking-wider text-rose-800">Official Revocation Notice</span>
              <p class="mt-1 text-sm text-rose-900">Reason: {{ examsStore.verificationResult.revocation_reason || 'Academic audit revocation.' }}</p>
              <p class="mt-1 text-xs text-rose-800">Revoked on: {{ formatDate(examsStore.verificationResult.revoked_at) }}</p>
            </div>

            <div
              v-if="examsStore.verificationResult.status === 'replaced'"
              class="rounded-xl border border-[var(--landing-brass)] bg-[var(--landing-brass-wash)] p-4"
            >
              <span class="block text-xs font-bold uppercase tracking-wider">Reissued Credential</span>
              <p class="landing-muted mt-1 text-sm">
                This record was superseded. The current certificate is
                <RouterLink
                  v-if="examsStore.verificationResult.replaced_by_code"
                  :to="{ name: 'certificate.verify', params: { code: examsStore.verificationResult.replaced_by_code } }"
                  class="font-semibold underline"
                >
                  {{ examsStore.verificationResult.replaced_by_code }}
                </RouterLink>.
              </p>
            </div>
          </div>

          <div class="border-t border-[var(--landing-line)] bg-[var(--landing-canvas)] px-6 py-3 text-center text-[11px] text-[var(--landing-muted)]">
            Digital Credential Verification • Compliant with Kenya Data Protection Act 2019
          </div>
        </article>

        <div v-else class="landing-panel mt-8 p-10 text-center">
          <span class="landing-icon-tile mx-auto flex h-12 w-12 items-center justify-center rounded-xl" aria-hidden="true">✦</span>
          <h2 class="mt-4 text-lg">Verify a conservatory credential</h2>
          <p class="landing-muted mx-auto mt-2 max-w-md text-sm">
            Enter the certificate code printed on the document or supplied by the graduate.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
