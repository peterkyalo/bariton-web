import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

import GuestLayout from '@/layouts/GuestLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'
import StudentLayout from '@/layouts/StudentLayout.vue'
import StaffLayout from '@/layouts/StaffLayout.vue'

import LoginView from '@/views/auth/LoginView.vue'
import RegisterView from '@/views/auth/RegisterView.vue'
import TwoFactorChallengeView from '@/views/auth/TwoFactorChallengeView.vue'
import ForgotPasswordView from '@/views/auth/ForgotPasswordView.vue'
import ResetPasswordView from '@/views/auth/ResetPasswordView.vue'
import VerifyEmailView from '@/views/auth/VerifyEmailView.vue'
import GuardianConfirmView from '@/views/auth/GuardianConfirmView.vue'

import ProfileView from '@/views/profile/ProfileView.vue'

import StudentDashboardView from '@/views/dashboards/StudentDashboardView.vue'
import InstructorDashboardView from '@/views/dashboards/InstructorDashboardView.vue'
import FinanceDashboardView from '@/views/dashboards/FinanceDashboardView.vue'
import CoordinatorDashboardView from '@/views/dashboards/CoordinatorDashboardView.vue'
import AdminDashboardView from '@/views/dashboards/AdminDashboardView.vue'

import UsersView from '@/views/admin/UsersView.vue'
import SettingsView from '@/views/admin/SettingsView.vue'
import ActivityLogView from '@/views/admin/ActivityLogView.vue'
import NotificationLogView from '@/views/admin/NotificationLogView.vue'
import NotificationTemplatesView from '@/views/admin/NotificationTemplatesView.vue'

import CourseCatalogView from '@/views/catalog/CourseCatalogView.vue'
import CourseDetailView from '@/views/catalog/CourseDetailView.vue'
import StudentCoursesView from '@/views/student/StudentCoursesView.vue'
import LessonPlayerView from '@/views/student/LessonPlayerView.vue'
import InstructorCoursesView from '@/views/instructor/InstructorCoursesView.vue'
import InstructorCourseCurriculumView from '@/views/instructor/InstructorCourseCurriculumView.vue'
import CourseListView from '@/views/admin/courses/CourseListView.vue'
import CourseEditorView from '@/views/admin/courses/CourseEditorView.vue'

import CheckoutView from '@/views/checkout/CheckoutView.vue'
import StudentOrdersView from '@/views/student/StudentOrdersView.vue'
import StudentAssignmentView from '@/views/student/StudentAssignmentView.vue'
import InstructorGradingQueueView from '@/views/instructor/InstructorGradingQueueView.vue'
import InstructorGradingView from '@/views/instructor/InstructorGradingView.vue'
import FinanceCashEntryView from '@/views/finance/FinanceCashEntryView.vue'
import FinancePaymentsView from '@/views/finance/FinancePaymentsView.vue'
import FinanceRefundsView from '@/views/finance/FinanceRefundsView.vue'
import FinanceCreditNotesView from '@/views/finance/FinanceCreditNotesView.vue'
import FinanceEventRefundsView from '@/views/finance/FinanceEventRefundsView.vue'

import StudentExamView from '@/views/student/StudentExamView.vue'
import StudentCertificatesView from '@/views/student/StudentCertificatesView.vue'
import CertificateVerificationView from '@/views/public/CertificateVerificationView.vue'
import InstructorExamGradingQueueView from '@/views/instructor/InstructorExamGradingQueueView.vue'
import InstructorExamGradingView from '@/views/instructor/InstructorExamGradingView.vue'
import AdminCertificatesView from '@/views/admin/AdminCertificatesView.vue'

import EventsCatalogView from '@/views/events/EventsCatalogView.vue'
import EventDetailView from '@/views/events/EventDetailView.vue'
import StudentEventBookingsView from '@/views/student/StudentEventBookingsView.vue'
import CoordinatorEventAttendeesView from '@/views/coordinator/CoordinatorEventAttendeesView.vue'
import CoordinatorEventsManageView from '@/views/coordinator/CoordinatorEventsManageView.vue'

import TutoringPackagesView from '@/views/tutoring/TutoringPackagesView.vue'
import StudentTutoringView from '@/views/student/StudentTutoringView.vue'
import InstructorTutoringScheduleView from '@/views/instructor/InstructorTutoringScheduleView.vue'
import AdminTutoringPackagesView from '@/views/admin/tutoring/AdminTutoringPackagesView.vue'

import HomeLandingView from '@/views/public/HomeLandingView.vue'
import AboutView from '@/views/public/AboutView.vue'
import ContactView from '@/views/public/ContactView.vue'
import TeamView from '@/views/public/TeamView.vue'
import TestimonialView from '@/views/public/TestimonialView.vue'
import CmsPageView from '@/views/public/CmsPageView.vue'
import CmsPagesListView from '@/views/admin/CmsPagesListView.vue'
import CmsPageEditorView from '@/views/admin/CmsPageEditorView.vue'
import ContactInquiriesView from '@/views/admin/ContactInquiriesView.vue'

import ForbiddenView from '@/views/errors/ForbiddenView.vue'
import NotFoundView from '@/views/errors/NotFoundView.vue'

const routes = [
  // Landing / Home (matches index.html template)
  {
    path: '/',
    name: 'home',
    component: HomeLandingView,
    meta: { layout: GuestLayout },
  },
  {
    path: '/about',
    name: 'about',
    component: AboutView,
    meta: { layout: GuestLayout },
  },
  {
    path: '/contact',
    name: 'contact',
    component: ContactView,
    meta: { layout: GuestLayout },
  },
  {
    path: '/team',
    name: 'team',
    component: TeamView,
    meta: { layout: GuestLayout },
  },
  {
    path: '/testimonials',
    name: 'testimonials',
    component: TestimonialView,
    meta: { layout: GuestLayout },
  },
  {
    path: '/terms',
    name: 'terms',
    component: CmsPageView,
    meta: { layout: GuestLayout, slug: 'terms' },
  },
  {
    path: '/privacy',
    name: 'privacy',
    component: CmsPageView,
    meta: { layout: GuestLayout, slug: 'privacy' },
  },
  {
    path: '/p/:slug',
    name: 'cms.page',
    component: CmsPageView,
    meta: { layout: GuestLayout },
  },

  // Auth Routes (AuthLayout)
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { layout: AuthLayout, guest: true },
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
    meta: { layout: AuthLayout, guest: true },
  },
  {
    path: '/two-factor-challenge',
    name: 'auth.two-factor-challenge',
    component: TwoFactorChallengeView,
    meta: { layout: AuthLayout },
  },
  {
    path: '/forgot-password',
    name: 'forgot-password',
    component: ForgotPasswordView,
    meta: { layout: AuthLayout, guest: true },
  },
  {
    path: '/reset-password',
    name: 'reset-password',
    component: ResetPasswordView,
    meta: { layout: AuthLayout, guest: true },
  },
  {
    path: '/verify-email',
    name: 'verify-email',
    component: VerifyEmailView,
    meta: { layout: AuthLayout, auth: true },
  },
  {
    path: '/guardian/confirm',
    name: 'guardian.confirm',
    component: GuardianConfirmView,
    meta: { layout: AuthLayout },
  },

  // Authenticated User Profile
  {
    path: '/profile',
    name: 'profile',
    component: ProfileView,
    meta: {
      auth: true,
      layout: (auth) => (auth.isStaff ? StaffLayout : StudentLayout),
    },
  },

  // Role Dashboards
  {
    path: '/student',
    name: 'dashboard.student',
    component: StudentDashboardView,
    meta: { layout: StudentLayout, auth: true, permission: 'dashboard.student' },
  },
  {
    path: '/instructor',
    name: 'dashboard.instructor',
    component: InstructorDashboardView,
    meta: { layout: StaffLayout, auth: true, permission: 'dashboard.instructor' },
  },
  {
    path: '/finance',
    name: 'dashboard.finance',
    component: FinanceDashboardView,
    meta: { layout: StaffLayout, auth: true, permission: 'dashboard.finance' },
  },
  {
    path: '/coordinator',
    name: 'dashboard.coordinator',
    component: CoordinatorDashboardView,
    meta: { layout: StaffLayout, auth: true, permission: 'dashboard.coordinator' },
  },
  {
    path: '/admin',
    name: 'dashboard.admin',
    component: AdminDashboardView,
    meta: { layout: StaffLayout, auth: true, permission: 'dashboard.admin' },
  },

  // Admin Management Views
  {
    path: '/admin/courses',
    name: 'admin.courses',
    component: CourseListView,
    meta: { layout: StaffLayout, auth: true, permission: 'courses.manage-all' },
  },
  {
    path: '/admin/courses/create',
    name: 'admin.courses.create',
    component: CourseEditorView,
    meta: { layout: StaffLayout, auth: true, permission: 'courses.manage-all' },
  },
  {
    path: '/admin/courses/:id/edit',
    name: 'admin.courses.edit',
    component: CourseEditorView,
    meta: { layout: StaffLayout, auth: true, permission: 'courses.manage-all' },
  },
  {
    path: '/admin/users',
    name: 'admin.users',
    component: UsersView,
    meta: { layout: StaffLayout, auth: true, permission: 'users.view' },
  },
  {
    path: '/admin/settings',
    name: 'admin.settings',
    component: SettingsView,
    meta: { layout: StaffLayout, auth: true, permission: 'settings.view' },
  },
  {
    path: '/admin/activity',
    name: 'admin.activity',
    component: ActivityLogView,
    meta: { layout: StaffLayout, auth: true, permission: 'activity-log.view' },
  },
  {
    path: '/admin/notifications',
    name: 'admin.notifications',
    component: NotificationLogView,
    meta: { layout: StaffLayout, auth: true, permission: 'notifications.view' },
  },
  {
    path: '/admin/notification-templates',
    name: 'admin.notification-templates',
    component: NotificationTemplatesView,
    meta: { layout: StaffLayout, auth: true, permission: 'notifications.view' },
  },
  {
    path: '/admin/certificates',
    name: 'admin.certificates',
    component: AdminCertificatesView,
    meta: { layout: StaffLayout, auth: true, permission: 'courses.manage-all' },
  },
  {
    path: '/admin/tutoring/packages',
    name: 'admin.tutoring.packages',
    component: AdminTutoringPackagesView,
    meta: { layout: StaffLayout, auth: true, permission: 'tutoring.manage-packages' },
  },
  {
    path: '/admin/cms/pages',
    name: 'admin.cms.pages',
    component: CmsPagesListView,
    meta: { layout: StaffLayout, auth: true, permission: 'settings.view' },
  },
  {
    path: '/admin/cms/pages/:id',
    name: 'admin.cms.pages.edit',
    component: CmsPageEditorView,
    meta: { layout: StaffLayout, auth: true, permission: 'settings.view' },
  },
  {
    path: '/admin/cms/inquiries',
    alias: ['/admin/cms/contact-inquiries', '/admin/contact-inquiries'],
    name: 'admin.cms.inquiries',
    component: ContactInquiriesView,
    meta: { layout: StaffLayout, auth: true, permission: 'settings.view' },
  },

  // Instructor Courses
  {
    path: '/instructor/courses',
    name: 'instructor.courses',
    component: InstructorCoursesView,
    meta: { layout: StaffLayout, auth: true, permission: 'courses.teach' },
  },
  {
    path: '/instructor/courses/:id(\\d+)',
    name: 'instructor.courses.curriculum',
    component: InstructorCourseCurriculumView,
    meta: { layout: StaffLayout, auth: true, permission: 'courses.teach' },
  },
  {
    path: '/instructor/grading',
    name: 'instructor.grading',
    component: InstructorGradingQueueView,
    meta: { layout: StaffLayout, auth: true, permission: 'courses.teach' },
  },
  {
    path: '/instructor/grading/:uuid',
    name: 'instructor.grading.detail',
    component: InstructorGradingView,
    meta: { layout: StaffLayout, auth: true, permission: 'courses.teach' },
  },
  {
    path: '/instructor/exam-grading',
    name: 'instructor.exam-grading',
    component: InstructorExamGradingQueueView,
    meta: { layout: StaffLayout, auth: true, permission: 'courses.teach' },
  },
  {
    path: '/instructor/exam-grading/:uuid',
    name: 'instructor.exam-grading.detail',
    component: InstructorExamGradingView,
    meta: { layout: StaffLayout, auth: true, permission: 'courses.teach' },
  },
  {
    path: '/instructor/tutoring',
    name: 'instructor-tutoring-schedule',
    component: InstructorTutoringScheduleView,
    meta: { layout: StaffLayout, auth: true, permission: 'tutoring.manage-availability' },
  },

  // Student Enrolled Courses & Player
  {
    path: '/student/courses',
    name: 'student.courses',
    component: StudentCoursesView,
    meta: { layout: StudentLayout, auth: true, permission: 'courses.enroll' },
  },
  {
    path: '/student/courses/:uuid/player',
    name: 'student.player',
    component: LessonPlayerView,
    meta: { layout: StudentLayout, auth: true, permission: 'courses.enroll' },
  },
  {
    path: '/student/orders',
    name: 'student.orders',
    component: StudentOrdersView,
    meta: { layout: StudentLayout, auth: true, permission: 'courses.enroll' },
  },
  {
    path: '/student/assignments/:uuid',
    name: 'student.assignment',
    component: StudentAssignmentView,
    meta: { layout: StudentLayout, auth: true, permission: 'courses.enroll' },
  },
  {
    path: '/student/courses/:slug/exam',
    name: 'student.exam',
    component: StudentExamView,
    meta: { layout: StudentLayout, auth: true, permission: 'courses.enroll' },
  },
  {
    path: '/student/certificates',
    name: 'student.certificates',
    component: StudentCertificatesView,
    meta: { layout: StudentLayout, auth: true, permission: 'courses.enroll' },
  },
  {
    path: '/student/events',
    name: 'student-event-bookings',
    component: StudentEventBookingsView,
    meta: { layout: StudentLayout, auth: true, permission: 'events.book' },
  },
  {
    path: '/student/tutoring',
    name: 'student-tutoring',
    component: StudentTutoringView,
    meta: { layout: StudentLayout, auth: true, permission: 'tutoring.book' },
  },

  // Coordinator Event Attendance Management (Phase 6)
  {
    path: '/coordinator/events',
    name: 'coordinator-events',
    component: CoordinatorEventAttendeesView,
    meta: { layout: StaffLayout, auth: true, permission: 'events.manage' },
  },
  {
    path: '/coordinator/events/manage',
    name: 'coordinator-events-manage',
    component: CoordinatorEventsManageView,
    meta: { layout: StaffLayout, auth: true, permission: 'events.manage' },
  },

  // Checkout View
  {
    path: '/checkout',
    name: 'checkout',
    component: CheckoutView,
    meta: { layout: GuestLayout, auth: true },
  },

  // Finance Staff Operations
  {
    path: '/finance/cash-entry',
    name: 'finance.cash',
    component: FinanceCashEntryView,
    meta: { layout: StaffLayout, auth: true, permission: 'dashboard.finance' },
  },
  {
    path: '/finance/payments',
    name: 'finance.payments',
    component: FinancePaymentsView,
    meta: { layout: StaffLayout, auth: true, permission: 'dashboard.finance' },
  },
  {
    path: '/finance/refunds',
    name: 'finance.refunds',
    component: FinanceRefundsView,
    meta: { layout: StaffLayout, auth: true, permission: 'dashboard.finance' },
  },
  {
    path: '/finance/event-refunds',
    name: 'finance.event-refunds',
    component: FinanceEventRefundsView,
    meta: { layout: StaffLayout, auth: true, permission: 'dashboard.finance' },
  },
  {
    path: '/finance/credit-notes',
    name: 'finance.credit-notes',
    component: FinanceCreditNotesView,
    meta: { layout: StaffLayout, auth: true, permission: 'dashboard.finance' },
  },

  // Public Course Catalog
  {
    path: '/courses',
    name: 'courses.catalog',
    component: CourseCatalogView,
    meta: {
      layout: (auth) => (auth.isAuthenticated ? (auth.isStaff ? StaffLayout : StudentLayout) : GuestLayout),
    },
  },
  {
    path: '/courses/:slug',
    name: 'courses.detail',
    component: CourseDetailView,
    meta: {
      layout: (auth) => (auth.isAuthenticated ? (auth.isStaff ? StaffLayout : StudentLayout) : GuestLayout),
    },
  },

  // Public Physical Events & Bootcamps (Phase 6)
  {
    path: '/events',
    name: 'events-catalog',
    component: EventsCatalogView,
    meta: {
      layout: (auth) => (auth.isAuthenticated ? (auth.isStaff ? StaffLayout : StudentLayout) : GuestLayout),
    },
  },
  {
    path: '/events/:slug',
    name: 'event-detail',
    component: EventDetailView,
    meta: {
      layout: (auth) => (auth.isAuthenticated ? (auth.isStaff ? StaffLayout : StudentLayout) : GuestLayout),
    },
  },

  // Public 1-on-1 Tutoring Packages (Phase 7)
  {
    path: '/tutoring',
    name: 'tutoring-packages',
    component: TutoringPackagesView,
    meta: {
      layout: (auth) => (auth.isAuthenticated ? (auth.isStaff ? StaffLayout : StudentLayout) : GuestLayout),
    },
  },

  // Public Certificate Verification
  {
    path: '/verify/:code?',
    name: 'certificate.verify',
    component: CertificateVerificationView,
    meta: { layout: GuestLayout },
  },

  // Error States
  {
    path: '/403',
    name: 'forbidden',
    component: ForbiddenView,
    meta: { layout: GuestLayout },
  },
  {
    path: '/404',
    name: 'not-found.page',
    component: NotFoundView,
    meta: { layout: GuestLayout },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
    meta: { layout: GuestLayout },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth', top: 88 }
    }

    return { top: 0 }
  },
})

// Route Guards
router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore()

  // Initialize session user on first navigation
  await auth.init()

  // 1. Guest-only guard
  if (to.meta.guest && auth.isAuthenticated) {
    return next(auth.homeRoute)
  }

  // 2. Auth guard
  if (to.meta.auth && !auth.isAuthenticated) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }

  // 3. Permission guard
  if (to.meta.permission && !auth.can(to.meta.permission)) {
    return next({ name: 'forbidden' })
  }

  next()
})

export default router
