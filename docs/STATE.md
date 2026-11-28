# Bariton Web Frontend State & Architecture

**Current Phase Completed**: Phase 9 (CMS engine, public website templates, and light workspaces for all role dashboards).  
**Platform Status**: All 9 Phases Complete. 174 Vitest tests pass across 29 suites and 97 Pest backend tests pass across 815 assertions; production build succeeds.
**Last Updated**: November 2026

---

## 1. Stack & Architecture
- **Framework**: Vue 3 (Composition API `<script setup>`), Vite 8
- **Routing**: Vue Router 4 with navigation guards enforcing authentication, permissions, and 2FA compliance.
- **State Management**: Pinia (`useAuthStore`, `useCoursesStore`, `useOrdersStore`, `useAssignmentsStore`, `useExamsStore`, `useEventsStore`, `useTutoringStore`, `useDashboardStore`, `useNotificationTemplateStore`, `useUsersStore`, `useSettingsStore`, `useAuditStore`, `useUiStore`).
- **Styling**: Tailwind CSS v4 via `@tailwindcss/vite` with Bariton bespoke luxury brand system.
- **HTTP Client**: Axios with `withCredentials: true`, CSRF bootstrap, 419 session refresh, 423 2FA interceptor, and global notifications. Structured toasts use white cards with status icons/titles/progress; public catalog failures use a shared retry panel (`PublicErrorState.vue`) instead of a bare "Server Error" line.
- **Pricing & Currency**: `src/lib/pricing.js` supporting dual currency display (KES & USD with rounding up to the next cent) and bundle upgrade calculation.

---

## 2. Views & Screens Implemented by Phase

### Phase 1 & 2: Authentication, Catalog & Media Streaming
- `/login`, `/register`, `/two-factor-challenge`, `/forgot-password`, `/reset-password`, `/verify-email`.
- `/profile`: User details, password change, TOTP QR setup with recovery codes, data export requests, and account erasure requests.
- `/courses`: Public catalog with search, level filters, dual pricing (KES & USD), and bundle savings badges.
- `/courses/:slug`: Course detail view displaying syllabus by level, module pricing, bundle price with savings, and free preview player.
- `/student/courses/:uuid/player`: Lesson player supporting YouTube videos (with 90% watch time tracking), custom HTML5 audio player, and Sheet Music / PDF score viewer.

### Phase 3: Checkout, Multi-Gateway Payments & Refunds
- `/checkout`: Multi-gateway enrollment checkout with:
  - Safaricom M-Pesa STK Push with real-time polling.
  - Card payment (Stripe in KES) with 3D Secure simulation.
  - PayPal international checkout charging in USD.
  - Office cash instructions with order reference.
  - 30-minute order countdown expiry timer.
- `/student/orders`: Student order history with receipt links, "Request Refund" modal (enforcing 14-day window and completion policies), and Credit Notes download ledger.
- `/finance/cash-entry`: Bursar cash reception search and manual payment registration.
- `/finance/payments`: Complete payment transactions ledger with gateway and status filters.
- `/finance/refunds`: Finance Manager review queue for student refund requests with approval/rejection modal and Credit Note issuance.
- `/finance/credit-notes`: Sequential statutory Credit Notes registry with PDF downloads.

### Phase 4 & 5: Assignments, Exams, Certificates & Validation Path
- `/student/assignments/:uuid`: Resumable chunked video/audio uploader with progress indicators.
- `/instructor/grading`: Faculty assignment grading queue with audio/video media player, criteria rubrics, and automated score calculations.
- `/student/courses/:slug/exam`: Conservatory examination suite with server-enforced countdown timer, debounced answer auto-saving, performance recording pause with 15-minute upload grace period, and instant grading.
- `/student/certificates`: Student digital certificate credentials showcase with PDF downloads.
- `/verify/:code`: Public digital credential verification page at `/verify/:code` displaying verified status, holder name, course title, and dynamic revocation/replaced alerts with zero private data exposure.
- Contextual "Skills Assessment Studio" view when student is enrolled via the validation path (`path_type === 'validation'`), excluding instructional lessons and providing upgrade difference pricing.

### Phase 6: Physical Bootcamps & Workshops
- `/events`: Public bootcamps and workshops schedule showing venue, start/end dates, pricing (training-only vs training + accommodation), and real-time seat availability meters.
- `/events/:slug`: Detailed event overview with countdown hold timers (15m online hold, 48h cash hold) and direct checkout.
- `/student/events`: Student bootcamps dashboard displaying held seats, confirmed tickets, accommodation status, waitlist positions, and refund request modals.
- `/coordinator/events`: Coordinator check-in desk with real-time attendee search, accommodation tracking, and on-site attendance marking.

### Phase 7: One-on-One Tutoring
- `/tutoring`: Public private coaching packs showcase (1 session, 5 sessions, 10 sessions mentorship bundle) with session counts, validity, and direct checkout.
- `/student/tutoring`: Student tutoring portal with remaining credit balances, interactive slot booking calendar (stepping by 60m lesson + 15m buffer in Africa/Nairobi time), mode selector (Zoom, Google Meet, Nairobi Studio), reschedule modal with emergency notice waiver, and attendance feedback history.
- `/instructor/tutoring`: Faculty teaching studio with 7-day recurring weekly availability editor, blackout dates / vacation manager, student roster, inline meeting link updates, attendance marking (`Attended` / `Missed`), and session cancellation with automatic credit restoration to student.

### Phase 8: Dashboards, Reports & Notification Templates
- `/admin`: Executive administration dashboard with date range filter, quick presets, gross revenue cards (KES & USD), gateway breakdowns (M-Pesa, Stripe, PayPal, Cash), product category revenue, enrollment path counters, exam pass rate %, event occupancy %, tutoring utilization, and **Executive CSV Export**.
- `/finance`: Finance Directorate dashboard with gross settled inflows, over-the-counter cash totals, pending refund requests, credit notes issued, daily collections summary, recent payments ledger, and **Finance Ledger CSV Export**.
- `/instructor`: Faculty teaching hub with assignment grading queue counters, exam review counters, upcoming 1-on-1 tutoring sessions, and assigned courses.
- `/coordinator`: Physical events command center with scheduled events count, confirmed attendees, on-site check-in meters, event capacity progress bars, and accommodation trackers.
- `/admin/notification-templates`: Message templates editor for automated emails and SMS with token pills, character counters, and live test dispatch.
- `/profile`: Interactive Notification Preferences card allowing students to toggle optional event reminders, tutoring reminders, and grading feedback while protecting mandatory security and payment notices.

### Phase 9: CMS Engine & Public Website Template Integration
- `/`: Public conservatory landing page matching `index.html` (Hero carousel, 4 Services cards, About section, Category grid, Popular Courses with pricing & enrollment, Faculty team, Testimonials, Footer). Dynamic navbar shows "Sign In / Join Now" for guests, and "My Dashboard" for authenticated users.
- `/about`: Academy heritage and philosophy page matching `about.html` with statistics and faculty highlights.
- `/courses`: Courses catalog matching `courses.html` with level filters, curriculum search, and module counts.
- `/team`: Conservatory faculty directory matching `team.html` with instructor specializations and social handles.
- `/testimonials`: Student testimonials showcase matching `testimonial.html` with star ratings and reviews.
- `/contact`: Contact page matching `contact.html` with working interactive contact inquiry form wired to `POST /api/v1/contact` and Google Map embed.
- `/404`: Branded luxury error page matching `404.html` with direct return home and explore courses buttons.
- `/terms` & `/privacy`: Statutory legal pages dynamically rendered from the CMS engine.
- `/p/:slug`: Dynamic public page renderer for any custom page created in the CMS studio.
- `/admin/cms/pages`: Admin CMS management studio with category filters, search, publication toggles, modal page creation, and page deletion.
- `/admin/cms/pages/:id`: Rich page editor with live preview, hero banner settings, custom sections JSON editor, and markdown content area.
- `/admin/cms/inquiries`: Contact inquiries inbox with ticket status workflow (`pending`, `in_progress`, `resolved`, `archived`) and internal admin notes.

---

## 3. Automated Tests & Build Verification
- **Test Runner**: Vitest 5.x (Frontend) & Pest PHP 3.x (Backend)
- **Frontend Test Files**: 29 passed (29)
- **Frontend Unit & Component Tests**: 169 passed (169), including dedicated view test suites for:
  - Finance Operations (`FinanceCashEntryView.vue`, `FinancePaymentsView.vue`, `FinanceRefundsView.vue`)
  - Academic Assessment & Credentials (`CertificateVerificationView.vue`, `StudentCertificatesView.vue`, `InstructorGradingQueueView.vue`, `StudentAssignmentView.vue`)
  - Physical Bootcamps & Workshops (`EventsCatalogView.vue`, `StudentEventBookingsView.vue`, `CoordinatorEventAttendeesView.vue`) — hero contrast, fully clickable bootcamp cards, booking roster
  - One-on-One Tutoring & Shifts (`TutoringPackagesView.vue`, `StudentTutoringView.vue`, `InstructorTutoringScheduleView.vue`)
  - Multi-Role Dashboards & CMS Engine (`AdminDashboardView.vue`, `FinanceDashboardView.vue`, `ContactView.vue`, `CmsPagesListView.vue`)
  - Dashboard Shells & Accessibility (`dashboard_shells.test.js`) — semantic shell classes, collapsible sidebar, Escape dismissal, nested-route active states, fixed independently scrolling sidebar without menu search, aligned account-menu rows, AdminLTE-style hide-on-scroll top bar, no redundant student portal branding, enhanced logged-in account chip, permission-aware notification bell
  - Light Dashboard Theme & Error States (`dashboard_theme_and_errors.test.js`) — public access-restricted card, dashboard error retry states
  - Public Landing Theme & Accessibility (`landing_page.test.js`) — readable dark hero cards, fully clickable featured course cards, carousel controls
  - Shared Card & Button System (`site_card_button_system.test.js`) — pointer/hover affordance, light student event cards, status text contrast, no hover washes at rest, notification bell and preference-card styling, rounded dashboard hero corners, readable course level/preview surfaces, neutralised navy enrolled-module pills
  - Checkout Flow (`checkout_flow.test.js`) — one amount-aware summary CTA, M-Pesa initiation from that CTA, cash terms validation and routing, PayPal USD charge label, paid-order confirmation panel, receipt download action, deep link into the purchased enrollment player
  - Student Course Contrast (`student_courses_contrast.test.js`) — light enrolled-course cards, readable curriculum module pills, lesson-player links
  - Lesson Player Navigation (`lesson_player_navigation.test.js`) — plain Previous/Next controls with high-contrast white-on-navy and white-on-deep-brass states, adjacent lesson selection, light Course Curriculum modules, readable media badges, no redundant Text badge, PDF lessons opened inline in light mode, resume to the most recently watched unfinished lesson with its saved position
  - Modernized Public Pages (`public_pages.test.js`) — footer contact actions, labelled contact fields, CMS slug changes, verification failures
  - Dashboard Data Contracts (`dashboard_data_contracts.test.js`) — minor-unit money, gateway/status fields, EAT date defaults, light coordinator shell
  - Notification UI (`notification_ui.test.js`) — structured toasts and friendly retry panels for catalog/tutoring load failures
- **Backend Pest Feature Tests**: 97 passed (97) across 815 assertions with 0 failures across all phases, end-to-end integration walkthroughs, CMS endpoints, signed lesson-media streaming with frame embedding and attachment download contracts, resume metadata, and security/contract regressions.
- **Pass Rate**: 100%
- **Production Build**: Clean bundle in `dist/` built in **~5s**; lesson PDFs are fetched from short-lived signed URLs and rendered with a bundled PDF.js worker, with zoom in/out/reset controls and a full-viewport Expand reader shared with the inline reader.

---

## 4. Design System, Colors & Professional Typography Hierarchy
- **Typography Tokens**:
  - Site-wide `--font-sans`, `--font-display`, `--font-serif`, and `--font-mono` are intentionally mapped to `"Times New Roman", Times, serif` for a consistent conservatory voice.
  - Every page rendered by `GuestLayout` receives the `.public-shell` layer: `--landing-font-ui` (`Inter`/`Segoe UI`/system sans) for body, controls, and metadata, and `--landing-font-display` (Iowan Old Style/Palatino/Georgia serif) for headings, on a warm ivory/navy/brass canvas. Shared primitives (`.landing-container`, `.landing-panel`, `.landing-card`, `.landing-btn-*`) keep the landing, about, contact, team, testimonial, CMS, catalogue, and verification pages visually consistent. Every hero uses a dark navy/brass surface with enforced light text, and every card uses a white or explicitly dark surface with readable foreground text. Dashboard cards, including student bootcamp/workshop bookings, are normalized to white surfaces with black text and readable status colors; hover-only washes no longer appear at rest. Buttons and CTA links across the site share hover, focus, and disabled states, with a pointer cursor for every enabled control. All course and bootcamp cards include a stretched link so the whole card opens its detail page while nested CTAs stay clickable. Course level badges remain light, high-contrast islands even when they sit on dark course imagery. Enrolled-course cards and curriculum module pills stay on light surfaces with dark, readable text. The lesson player keeps its stage, lesson notes, syllabus, materials, and Course Curriculum modules on white/ivory surfaces with dark text and light type badges; plain Previous/Next lesson controls sit directly under the lesson stage with white-on-navy text, a white-on-deep-brass hover, and a readable disabled state. Lesson PDFs are fetched from their short-lived signed URL (with a short retry for transient local-server/network failures) and rendered with PDF.js onto light canvases with shared zoom controls, Previous page/Next page controls, and a viewport-sized full-screen reader, instead of relying on the browser's native PDF frame; Open in New Tab and Download are real anchors backed by the same same-origin blob once it is available (falling back to the signed URL, with `download=1` for attachments), so popup blocking cannot swallow them. Signed media responses allow frame embedding from the app shell, and lesson visits preserve the saved playback position so students resume where they stopped. Dashboards remain scoped to `.dashboard-light`.
  - Every page rendered by `StudentLayout` or `StaffLayout` receives the `.dashboard-light` layer: `--dashboard-font-ui` (modern system sans) for body and controls, `--dashboard-font-display` (Iowan Old Style/Palatino serif) for titles, tabular numerals for metrics, and white/black surfaces with brass accents. Shared primitives (`.dashboard-shell`, `.dashboard-sidebar`, `.dashboard-topbar`, `.dashboard-btn-*`, `.dashboard-badge-*`, `.dashboard-panel`, `.dashboard-table`) unify all five role dashboards. The shell borrows AdminLTE 4 patterns: a compact branded sidebar rail with colored active states, a control-bar accent, breadcrumb-style content headers, card headers with tool areas, and accent-coded KPI/info boxes. Buttons lift on hover, status badges carry colored dots, alerts use inset accent rails, and tables gain striped rows with a warm hover state. The right-side account chip pairs the avatar, presence dot, name, role, and rotating chevron in a rounded control. The notification bell is permission-aware: staff with `notifications.view` open the admin log, while students and other roles open their own notification preferences card with hash scrolling. Preference rows are light, labelled, and hoverable. The sidebar stays fixed with its own scroll region on desktop; rounded dashboard heroes and page headings use a restrained white-to-ivory gradient while keeping black text, and the top bar hides while scrolling down and reappears on scroll up. Checkout uses one amount-aware summary CTA per payment method instead of competing pay buttons, then swaps in a dedicated confirmation panel once payment is confirmed. That panel downloads the official PDF receipt and opens the purchased enrollment's lesson player directly. Redundant student portal branding was removed from the top bar. Error pages now use a polished ivory card instead of the old dark glass panel.
- **Color Palette & Aliases**:
  - **Midnight Sapphire / Ink Canvas**: `--color-ink-950` (`#070a16`), `--color-ink-900` (`#0b1020`), `--color-ink-850` (`#10162b`), `--color-ink-800` (`#151c36`).
  - **Navy Aliases**: `--color-navy-*` tokens mapped 1:1 to `--color-ink-*` to eliminate missing token fallbacks across 14+ views.
  - **Refined Slate**: Dark `--color-slate-*` (`slate-950`, `slate-900`, `slate-850`, `slate-800`) mapped to conservatory sapphire midnight tones.
  - **Acoustic Brass & Warm Gold**: `--color-brass-50` through `--color-brass-900` (`#dea644`, `#ecbd5c`, `#c8913a`), with `--color-gold-*` and `--color-amber-*` aliased directly to the bespoke metallic brass palette.
- **Light Dashboard Workspaces**: Student, instructor, finance, admin, and coordinator dashboards (plus all pages rendered inside `StudentLayout` / `StaffLayout`) are scoped under `.dashboard-light`, declared in the first CSS cascade layer so white surfaces and black text override the dark branded utilities. Brand colors remain as accents (borders, icons, progress fills). Admin/finance money is formatted from KES minor units via `formatKes()`, date presets use `Africa/Nairobi`, and the payments ledger reads `gateway` / `successful` from the API contract. Public pages use the separate warm `.public-shell` system.

