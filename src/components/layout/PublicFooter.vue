<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <footer class="landing-site-footer text-slate-300 border-t mt-auto">
    <!-- Main Footer Columns -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
        <!-- Col 1: Brand & Philosophy -->
        <div class="space-y-4">
          <RouterLink to="/" class="flex items-center gap-3 group">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-400 flex items-center justify-center text-slate-950 shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <svg aria-hidden="true" class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
              </svg>
            </div>
            <div>
              <span class="text-xl font-bold tracking-wider text-white group-hover:text-amber-400 transition-colors block leading-none">
                BARITON
              </span>
              <span class="text-[10px] font-bold tracking-[0.2em] uppercase text-amber-400 block mt-1">
                Music Academy
              </span>
            </div>
          </RouterLink>

          <p class="text-[13px] text-slate-300/90 leading-relaxed">
            East Africa's premier music conservatory offering accredited progressive grades, physical weekend bootcamps, masterclasses, and verifiable international credentials.
          </p>

          <!-- Verified contact routes (no placeholder social profiles) -->
          <div class="flex flex-wrap items-center gap-2 pt-2">
            <a href="tel:+254712345678" class="landing-btn-outline inline-flex items-center gap-1.5 px-3 py-1.5 text-xs" aria-label="Call the conservatory on +254 712 345 678">
              <svg aria-hidden="true" class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11 11 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              Call Admissions
            </a>
            <RouterLink to="/contact" class="landing-btn-outline inline-flex items-center gap-1.5 px-3 py-1.5 text-xs">
              Visit Campus
            </RouterLink>
          </div>
        </div>

        <!-- Col 2: Quick Links -->
        <div>
          <h4 class="text-xs font-bold uppercase tracking-widest text-white mb-4 flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Curriculum & Links
          </h4>
          <ul class="space-y-2.5 text-xs">
            <li>
              <RouterLink to="/about" class="hover:text-amber-400 transition-colors inline-flex items-center gap-1.5">
                <span class="text-amber-500/70">›</span> About Our Academy
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/courses" class="hover:text-amber-400 transition-colors inline-flex items-center gap-1.5">
                <span class="text-amber-500/70">›</span> Conservatory Courses
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/events" class="hover:text-amber-400 transition-colors inline-flex items-center gap-1.5">
                <span class="text-amber-500/70">›</span> Physical Bootcamps & Workshops
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/tutoring" class="hover:text-amber-400 transition-colors inline-flex items-center gap-1.5">
                <span class="text-amber-500/70">›</span> 1-on-1 Faculty Tutoring
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/team" class="hover:text-amber-400 transition-colors inline-flex items-center gap-1.5">
                <span class="text-amber-500/70">›</span> Conservatory Faculty
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/testimonials" class="hover:text-amber-400 transition-colors inline-flex items-center gap-1.5">
                <span class="text-amber-500/70">›</span> Student Success Stories
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/terms" class="hover:text-amber-400 transition-colors inline-flex items-center gap-1.5">
                <span class="text-amber-500/70">›</span> Terms of Enrollment
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/privacy" class="hover:text-amber-400 transition-colors inline-flex items-center gap-1.5">
                <span class="text-amber-500/70">›</span> Privacy Policy
              </RouterLink>
            </li>
          </ul>
        </div>

        <!-- Col 3: Contact & Audition Desk -->
        <div>
          <h4 class="text-xs font-bold uppercase tracking-widest text-white mb-4 flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Conservatory Campus
          </h4>
          <ul class="space-y-3 text-xs">
            <li class="flex items-start gap-2.5">
              <svg aria-hidden="true" class="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Argwings Kodhek Road, Kilimani, Nairobi, Kenya</span>
            </li>
            <li class="flex items-center gap-2.5">
              <svg aria-hidden="true" class="w-4 h-4 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <a href="tel:+254712345678" class="hover:text-amber-400 transition-colors">+254 712 345 678</a>
            </li>
            <li class="flex items-center gap-2.5">
              <svg aria-hidden="true" class="w-4 h-4 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <a href="mailto:admissions@bmas.com" class="hover:text-amber-400 transition-colors">admissions@bmas.com</a>
            </li>
            <li class="flex items-center gap-2.5 text-slate-500 pt-1">
              <svg aria-hidden="true" class="w-4 h-4 text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Mon - Fri: 8:00 AM - 6:00 PM EAT · Sat: 9:00 AM - 4:00 PM</span>
            </li>
          </ul>
        </div>

        <!-- Col 4: Newsletter & Payments -->
        <div>
          <h4 class="text-xs font-bold uppercase tracking-widest text-white mb-4 flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Recital & Masterclass Alerts
          </h4>
          <p class="text-xs text-slate-400 mb-4 leading-relaxed">
            Ask our admissions team for the monthly recital calendar, guest soloist invitations, and audition dates.
          </p>

          <a
            href="mailto:admissions@bmas.com?subject=Academy%20Updates%20Request"
            class="landing-btn-primary inline-flex w-full items-center justify-center px-5 py-2.5 text-xs"
          >
            Request Academy Updates
          </a>

          <!-- Verified Payment Badges -->
          <div class="pt-5 border-t border-slate-900 mt-4">
            <div class="text-[10px] uppercase font-semibold tracking-wider text-slate-500 mb-2">Supported Gateways</div>
            <div class="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <span class="px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-emerald-400 font-bold">M-PESA</span>
              <span class="px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-amber-300 font-bold">VISA</span>
              <span class="px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-rose-400 font-bold">Mastercard</span>
              <span class="px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-sky-400 font-bold">PayPal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>
