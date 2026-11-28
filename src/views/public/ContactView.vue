<script setup>
import { ref, reactive } from 'vue'
import { RouterLink } from 'vue-router'
import { useCmsStore } from '@/stores/cms'

const cmsStore = useCmsStore()

const submitting = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const form = reactive({
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
})

async function handleSubmit() {
  submitting.value = true
  successMessage.value = ''
  errorMessage.value = ''

  try {
    const res = await cmsStore.submitInquiry({ ...form })
    successMessage.value = res.message || 'Your inquiry has been received.'
    form.name = ''
    form.email = ''
    form.phone = ''
    form.subject = ''
    form.message = ''
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Failed to submit your inquiry. Please check your inputs.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="public-page">
    <section class="landing-hero landing-text-on-dark py-20 lg:py-24">
      <div class="landing-container text-center">
        <span class="landing-eyebrow landing-eyebrow-on-dark">Get In Touch</span>
        <h1 class="mt-5 text-4xl sm:text-5xl lg:text-6xl">Contact Us</h1>
        <p class="mx-auto mt-5 max-w-2xl text-base text-slate-200/90 leading-relaxed">
          Speak with our admissions team about auditions, syllabi, masterclasses, and studio tours.
        </p>
        <nav class="mt-7 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-300" aria-label="Breadcrumb">
          <RouterLink to="/" class="transition-colors hover:text-white">Home</RouterLink>
          <span aria-hidden="true">/</span>
          <span class="landing-breadcrumb-current font-semibold" aria-current="page">Contact</span>
        </nav>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-container">
        <div class="mx-auto mb-12 max-w-2xl text-center">
          <span class="landing-eyebrow">Admissions Desk</span>
          <h2 class="landing-section-title mt-4">We Are Here to Assist Your Musical Journey</h2>
          <p class="landing-lede mt-3">Visit the campus, call the bursar, or send a message — we reply within one business day.</p>
        </div>

        <div class="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div class="space-y-6">
            <div class="landing-panel h-full p-8">
              <h3 class="text-xl">Campus Information</h3>
              <p class="landing-muted mt-3 text-sm leading-relaxed">
                Visit our conservatory in Kilimani, Nairobi, for a guided studio tour, piano audition consult, or admission assessment.
              </p>

              <div class="mt-7 space-y-5">
                <div class="flex items-start gap-4">
                  <span class="landing-icon-tile flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" aria-hidden="true">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </span>
                  <div>
                    <h4 class="text-sm font-semibold">Conservatory Hall</h4>
                    <p class="landing-muted mt-1 text-sm">Argwings Kodhek Rd, Kilimani, Nairobi, Kenya</p>
                  </div>
                </div>

                <div class="flex items-start gap-4">
                  <span class="landing-icon-tile flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" aria-hidden="true">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11 11 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </span>
                  <div>
                    <h4 class="text-sm font-semibold">Telephone / WhatsApp</h4>
                    <a href="tel:+254712345678" class="landing-muted mt-1 block text-sm hover:text-[var(--landing-brass-dark)]">+254 712 345 678</a>
                  </div>
                </div>

                <div class="flex items-start gap-4">
                  <span class="landing-icon-tile flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" aria-hidden="true">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </span>
                  <div>
                    <h4 class="text-sm font-semibold">Email Inquiries</h4>
                    <a href="mailto:admissions@bmas.com" class="landing-muted mt-1 block text-sm hover:text-[var(--landing-brass-dark)]">admissions@bmas.com</a>
                  </div>
                </div>

                <div class="flex items-start gap-4">
                  <span class="landing-icon-tile flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" aria-hidden="true">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                  <div>
                    <h4 class="text-sm font-semibold">Visiting Hours</h4>
                    <p class="landing-muted mt-1 text-sm">Mon - Fri: 8:00 AM - 6:00 PM EAT<br />Sat: 9:00 AM - 4:00 PM</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="landing-panel overflow-hidden">
              <div class="border-b border-[var(--landing-line)] p-6">
                <h3 class="text-lg font-semibold">Kilimani Conservatory Location</h3>
                <p class="landing-muted mt-1 text-sm">Accessible via Ring Road Kilimani and Ngong Road.</p>
              </div>
              <iframe
                title="Map showing the Bariton Music Academy campus in Kilimani, Nairobi"
                class="h-[320px] w-full border-0"
                src="https://maps.google.com/maps?q=Kilimani,%20Nairobi,%20Kenya&t=&z=14&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>

          <div class="landing-panel p-8">
            <h3 class="text-xl">Send an Inquiry</h3>
            <p class="landing-muted mt-2 text-sm">Our admissions team reviews every request within one business day.</p>

            <div v-if="successMessage" class="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900" role="status" aria-live="polite">
              <span aria-hidden="true" class="text-lg leading-none">✓</span>
              <div>
                <p class="font-semibold">Message received</p>
                <p class="mt-1 text-xs">{{ successMessage }}</p>
              </div>
            </div>

            <div v-if="errorMessage" class="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900" role="alert" aria-live="assertive">
              {{ errorMessage }}
            </div>

            <form class="mt-6 space-y-5" @submit.prevent="handleSubmit">
              <div>
                <label for="contact-name" class="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--landing-ink)]">Your Full Name</label>
                <input id="contact-name" v-model="form.name" type="text" required placeholder="e.g. Wanjiku Kamau" class="landing-input w-full px-4 py-2.5 text-sm" />
              </div>

              <div class="grid gap-5 sm:grid-cols-2">
                <div>
                  <label for="contact-email" class="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--landing-ink)]">Email Address</label>
                  <input id="contact-email" v-model="form.email" type="email" required placeholder="you@example.com" class="landing-input w-full px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label for="contact-phone" class="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--landing-ink)]">Phone / WhatsApp</label>
                  <input id="contact-phone" v-model="form.phone" type="tel" placeholder="+254 7..." class="landing-input w-full px-4 py-2.5 text-sm" />
                </div>
              </div>

              <div>
                <label for="contact-subject" class="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--landing-ink)]">Subject</label>
                <input id="contact-subject" v-model="form.subject" type="text" required placeholder="e.g. Piano Masterclass Auditions" class="landing-input w-full px-4 py-2.5 text-sm" />
              </div>

              <div>
                <label for="contact-message" class="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--landing-ink)]">Your Message</label>
                <textarea id="contact-message" v-model="form.message" rows="4" required placeholder="Tell us about your background and the course you are interested in..." class="landing-input w-full px-4 py-2.5 text-sm"></textarea>
              </div>

              <button type="submit" :disabled="submitting" class="landing-btn-primary inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60">
                <span>{{ submitting ? 'Sending Message...' : 'Send Message' }}</span>
                <svg v-if="!submitting" aria-hidden="true" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
