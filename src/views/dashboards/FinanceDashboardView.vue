<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useDashboardStore } from '@/stores/dashboard'
import { useUiStore } from '@/stores/ui'
import { formatKes } from '@/lib/pricing'

const auth = useAuthStore()
const dashboardStore = useDashboardStore()
const ui = useUiStore()

const fromDate = ref('')
const toDate = ref('')
const exportLoading = ref(false)
const activePreset = ref(30)

function eastAfricaDate(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Nairobi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

onMounted(async () => {
  // Default to the last 30 calendar days in Africa/Nairobi (EAT).
  const today = eastAfricaDate(new Date())
  const thirtyDaysAgo = new Date(`${today}T00:00:00+03:00`)
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  fromDate.value = eastAfricaDate(thirtyDaysAgo)
  toDate.value = today
  await applyFilters()
})

async function applyFilters() {
  try {
    await dashboardStore.fetchFinanceMetrics({
      from: fromDate.value || undefined,
      to: toDate.value || undefined,
    })
  } catch (err) {
    ui.toast(dashboardStore.error || 'Failed to load finance metrics.', 'error')
  }
}

function setPreset(days) {
  const today = new Date()
  const todayInEat = eastAfricaDate(today)
  const past = new Date(`${todayInEat}T00:00:00+03:00`)
  past.setDate(past.getDate() - days)
  activePreset.value = days
  fromDate.value = eastAfricaDate(past)
  toDate.value = todayInEat
  applyFilters()
}

async function handleExportCsv() {
  exportLoading.value = true
  try {
    await dashboardStore.downloadFinanceCsv({
      from: fromDate.value || undefined,
      to: toDate.value || undefined,
    })
  } catch (err) {
    ui.toast('Failed to export finance ledger. Please try again.', 'error')
  } finally {
    exportLoading.value = false
  }
}

function formatMoney(amount) {
  // Dashboard analytics expose KES minor units (cents).
  return formatKes(amount)
}

function formatDatetime(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString('en-KE', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Nairobi',
  })
}
</script>

<template>
  <div class="dashboard-light space-y-8">
    <!-- Header Hero Banner -->
    <div class="dashboard-hero glass p-6 sm:p-8 border-brass-400/20 rounded-2xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
      <div>
        <div class="dashboard-badge dashboard-badge-success inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
          Finance Directorate · Ledger & Cash Operations
        </div>
        <h1 class="dashboard-page-title text-2xl sm:text-3xl font-semibold tracking-tight text-white">
          Financial Ledger: {{ auth.user?.name }}
        </h1>
        <p class="dashboard-page-subtitle text-xs text-ink-300 mt-1 max-w-2xl">
          Track real-time multi-channel inflows across M-Pesa STK push, card payments via Stripe, USD PayPal orders, cash receipts recorded at Nairobi reception, and refund credit notes.
        </p>
      </div>

      <div class="flex items-center gap-3">
        <button
          type="button"
          @click="handleExportCsv"
          :disabled="exportLoading"
          class="dashboard-btn dashboard-btn-primary px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-xs shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>{{ exportLoading ? 'Exporting...' : 'Export Payments CSV' }}</span>
        </button>
      </div>
    </div>

    <!-- Date Filters Bar -->
    <div class="glass p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
      <div class="flex items-center gap-2 flex-wrap">
        <span class="text-ink-400 font-semibold uppercase text-[11px]">Period:</span>
        <button
          v-for="preset in [7, 30, 90]"
          :key="preset"
          type="button"
          :aria-pressed="activePreset === preset ? 'true' : 'false'"
          @click="setPreset(preset)"
          :class="activePreset === preset
            ? 'px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-medium'
            : 'px-2.5 py-1 rounded bg-white/[0.05] hover:bg-white/10 text-ink-200'"
        >
          Last {{ preset }} Days
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
        <div class="flex items-center gap-2">
          <span class="text-ink-400">From:</span>
          <input type="date" v-model="fromDate" aria-label="From date" @change="activePreset = null" class="bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-white" />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-ink-400">To:</span>
          <input type="date" v-model="toDate" aria-label="To date" @change="activePreset = null" class="bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-white" />
        </div>
        <button type="button" @click="applyFilters" class="dashboard-btn px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-medium">Filter</button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="dashboardStore.loading" class="py-16 text-center text-ink-400" role="status" aria-live="polite">
      <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-400 mx-auto mb-3" aria-hidden="true"></div>
      Loading financial ledger and payment settlements...
    </div>

    <!-- Load failure with retry -->
    <div
      v-else-if="dashboardStore.error"
      class="rounded-2xl border border-rose-300 bg-rose-50 p-6 text-center"
      role="alert"
    >
      <p class="text-sm font-semibold">Unable to load the financial ledger</p>
      <p class="text-xs mt-1">{{ dashboardStore.error }}</p>
      <button
        type="button"
        class="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold hover:bg-slate-100"
        @click="applyFilters"
      >
        Try again
      </button>
    </div>

    <!-- Metrics Content -->
    <div v-else-if="dashboardStore.financeMetrics" class="space-y-8">
      <!-- 4 Financial KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="glass p-5 rounded-2xl border-emerald-500/30">
          <p class="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Gross Settled Revenue</p>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-2xl sm:text-3xl font-semibold text-white">
              {{ formatMoney(dashboardStore.financeMetrics.summary.total_revenue_kes) }}
            </span>
          </div>
          <p class="text-[11px] text-ink-400 mt-1">Confirmed payments in selected period</p>
        </div>

        <div class="glass p-5 rounded-2xl">
          <p class="text-xs font-semibold text-ink-400 uppercase tracking-wider">Cash Over-The-Counter</p>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-2xl sm:text-3xl font-semibold text-amber-400">
              {{ formatMoney(dashboardStore.financeMetrics.summary.cash_total_kes) }}
            </span>
          </div>
          <p class="text-[11px] text-ink-400 mt-1">
            {{ dashboardStore.financeMetrics.summary.cash_entries_count }} manual cash receipts recorded
          </p>
        </div>

        <div class="glass p-5 rounded-2xl">
          <p class="text-xs font-semibold text-ink-400 uppercase tracking-wider">Pending Refunds</p>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-2xl sm:text-3xl font-semibold text-rose-400">
              {{ dashboardStore.financeMetrics.summary.pending_refunds_count }}
            </span>
            <span class="text-xs text-ink-500">requests</span>
          </div>
          <p class="text-[11px] text-ink-400 mt-1">
            Total {{ formatMoney(dashboardStore.financeMetrics.summary.pending_refunds_amount_kes) }} awaiting decision
          </p>
        </div>

        <div class="glass p-5 rounded-2xl">
          <p class="text-xs font-semibold text-ink-400 uppercase tracking-wider">Credit Notes Issued</p>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-2xl sm:text-3xl font-semibold text-indigo-400">
              {{ dashboardStore.financeMetrics.summary.credit_notes_count }}
            </span>
            <span class="text-xs text-ink-500">credit notes</span>
          </div>
          <p class="text-[11px] text-ink-400 mt-1">
            Total {{ formatMoney(dashboardStore.financeMetrics.summary.credit_notes_total_kes) }} credited
          </p>
        </div>
      </div>

      <!-- Daily Revenue Inflow Table -->
      <div class="glass p-6 rounded-2xl space-y-4">
        <h3 class="text-sm font-bold text-white uppercase tracking-wider">Daily Collections Summary</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-ink-300">
            <thead class="bg-slate-950/70 text-ink-400 uppercase border-b border-white/10">
              <tr>
                <th scope="col" class="py-3 px-4">Date</th>
                <th scope="col" class="py-3 px-4">Transactions</th>
                <th scope="col" class="py-3 px-4 text-right">Daily Inflow (KES)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/5">
              <tr v-if="dashboardStore.financeMetrics.daily_totals.length === 0">
                <td colspan="3" class="py-6 text-center text-ink-500">No settled transactions in this period.</td>
              </tr>
              <tr v-for="daily in dashboardStore.financeMetrics.daily_totals" :key="daily.date" class="hover:bg-white/[0.02]">
                <td class="py-3 px-4 font-mono text-white">{{ daily.date }}</td>
                <td class="py-3 px-4">{{ daily.transaction_count }} payments</td>
                <td class="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                  {{ formatMoney(daily.total_kes) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Recent Payments Ledger -->
      <div class="glass p-6 rounded-2xl space-y-4">
        <div class="flex justify-between items-center">
          <h3 class="text-sm font-bold text-white uppercase tracking-wider">Recent Payment Transactions</h3>
          <RouterLink to="/finance/payments" class="text-xs text-brass-400 hover:underline">View Full Ledger</RouterLink>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-ink-300">
            <thead class="bg-slate-950/70 text-ink-400 uppercase border-b border-white/10">
              <tr>
                <th scope="col" class="py-3 px-4">Date & Time</th>
                <th scope="col" class="py-3 px-4">Student</th>
                <th scope="col" class="py-3 px-4">Receipt #</th>
                <th scope="col" class="py-3 px-4">Method</th>
                <th scope="col" class="py-3 px-4">Amount</th>
                <th scope="col" class="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/5">
              <tr v-if="(dashboardStore.financeMetrics.recent_payments || []).length === 0">
                <td colspan="6" class="py-8 text-center text-ink-500">No payment transactions in this period.</td>
              </tr>
              <tr v-for="p in dashboardStore.financeMetrics.recent_payments" :key="p.id" class="hover:bg-white/[0.02]">
                <td class="py-3 px-4 font-mono text-ink-400">{{ formatDatetime(p.created_at) }}</td>
                <td class="py-3 px-4 text-white font-medium">{{ p.order?.user?.name || 'Student' }}</td>
                <td class="py-3 px-4 font-mono text-brass-400">{{ p.receipt?.receipt_number || 'Pending' }}</td>
                <td class="py-3 px-4 uppercase font-bold text-[11px]">{{ p.gateway || p.payment_method || '—' }}</td>
                <td class="py-3 px-4 font-mono font-bold text-white">{{ formatMoney(p.amount_kes) }}</td>
                <td class="py-3 px-4">
                  <span
                    :class="['successful', 'completed'].includes(p.status) ? 'text-emerald-400' : 'text-amber-400'"
                    class="font-semibold uppercase text-[10px]"
                  >
                    {{ p.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Quick Navigation Links -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <RouterLink to="/finance/cash-entry" class="glass p-5 glass-hover block rounded-2xl border-emerald-500/20">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-white">Cash Reception</span>
          <span class="text-emerald-400">💵</span>
        </div>
        <p class="text-[11px] text-ink-400 mt-2">Record physical cash payments received at the academy Nairobi counter and issue sequential tax receipts.</p>
      </RouterLink>

      <RouterLink to="/finance/payments" class="glass p-5 glass-hover block rounded-2xl">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-white">All Payments Ledger</span>
          <span class="text-brass-300">📋</span>
        </div>
        <p class="text-[11px] text-ink-400 mt-2">Search transaction records by M-Pesa code, Stripe intent, PayPal capture, or receipt number.</p>
      </RouterLink>

      <RouterLink to="/finance/refunds" class="glass p-5 glass-hover block rounded-2xl">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-white">Refund Approvals</span>
          <span class="text-rose-400">↩</span>
        </div>
        <p class="text-[11px] text-ink-400 mt-2">Review student refund requests with proof documents and policy window compliance.</p>
      </RouterLink>

      <RouterLink to="/finance/credit-notes" class="glass p-5 glass-hover block rounded-2xl">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-white">Credit Notes</span>
          <span class="text-purple-400">🧾</span>
        </div>
        <p class="text-[11px] text-ink-400 mt-2">View issued credit notes and download official signed PDFs for tax compliance.</p>
      </RouterLink>
    </div>
  </div>
</template>
