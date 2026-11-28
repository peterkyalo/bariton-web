import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useOrdersStore } from '@/stores/orders'
import CheckoutView from '@/views/checkout/CheckoutView.vue'

const { routerPush } = vi.hoisted(() => ({ routerPush: vi.fn() }))

vi.mock('vue-router', () => ({
  useRoute: () => ({ query: { order: 'order-1' }, params: {} }),
  useRouter: () => ({ push: routerPush }),
  RouterLink: { props: ['to'], template: '<a><slot /></a>' },
}))

const mockOrder = {
  uuid: 'order-1',
  order_number: 'BMAS-1001',
  status: 'pending',
  items: [
    {
      id: 1,
      item_type: 'course_bundle',
      title: 'Conservatory Piano Foundations',
      price_kes: 2100000,
      meta: { course_id: 12, enrollment_uuid: 'enrollment-1' },
    },
  ],
  total_kes: 2100000,
  vat_kes: 0,
  vat_rate_percent: 0,
  total_usd_cents: 16154,
  exchange_rate_used: 130,
}

const paidOrder = {
  ...structuredClone(mockOrder),
  status: 'paid',
  payment_method: 'stripe',
  paid_at: '2026-11-28T10:30:00Z',
  receipt: { uuid: 'receipt-1', receipt_number: 'BMAS-RCT-000013' },
}

describe('Checkout payment flow', () => {
  let pinia
  let fetchedOrder

  beforeEach(async () => {
    fetchedOrder = mockOrder
    vi.clearAllMocks()
    pinia = createPinia()
    setActivePinia(pinia)

    useAuthStore().user = { id: 1, name: 'Test Student', email: 'student@bmas.test' }
    const ordersStore = useOrdersStore()
    vi.spyOn(ordersStore, 'fetchOrder').mockImplementation(async () => {
      ordersStore.activeOrder = structuredClone(fetchedOrder)
      return ordersStore.activeOrder
    })

    await new Promise((resolve) => setTimeout(resolve, 0))
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  async function mountCheckout() {
    const wrapper = mount(CheckoutView, { global: { plugins: [pinia] } })
    await flushPromises()
    return wrapper
  }

  it('uses one summary action with the same amount as the highlighted total', async () => {
    const wrapper = await mountCheckout()

    const action = wrapper.get('[data-testid="checkout-primary-action"]')
    const total = wrapper.get('[data-testid="checkout-total"]')

    expect(total.text()).toContain('Amount to pay')
    expect(total.text()).toContain('KES 21,000.00')
    expect(action.text()).toBe('Pay KES 21,000.00 with M-Pesa')
    expect(wrapper.text()).not.toContain('Place order')
    expect(wrapper.findAll('button').filter((button) => button.text().includes('Pay KES'))).toHaveLength(1)
  })

  it('starts M-Pesa from the summary action after validating the phone number', async () => {
    const ordersStore = useOrdersStore()
    const initiateSpy = vi.spyOn(ordersStore, 'initiateMpesa').mockResolvedValue({ message: 'Prompt sent' })
    const pollSpy = vi.spyOn(ordersStore, 'pollOrderStatus').mockResolvedValue({ status: 'polling' })

    const wrapper = await mountCheckout()
    await wrapper.find('#phone').setValue('712345678')
    await wrapper.get('[data-testid="checkout-primary-action"]').trigger('click')
    await flushPromises()

    expect(initiateSpy).toHaveBeenCalledWith('order-1', '712345678')
    expect(pollSpy).toHaveBeenCalledWith('order-1')
  })

  it('changes the single action for in-person cash and enforces terms consent', async () => {
    const wrapper = await mountCheckout()
    wrapper.vm.activeMethod = 'cash'
    await wrapper.vm.$nextTick()

    const action = wrapper.get('[data-testid="checkout-primary-action"]')
    expect(action.text()).toBe('Confirm In-Person Order')

    wrapper.vm.agreeTerms = false
    await action.trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('Please agree to the enrollment terms and conditions to proceed.')
    expect(routerPush).not.toHaveBeenCalled()

    wrapper.vm.agreeTerms = true
    await action.trigger('click')
    await flushPromises()

    expect(routerPush).toHaveBeenCalledWith({ name: 'student.orders' })
  })

  it('shows the PayPal charge in USD on the summary action', async () => {
    const wrapper = await mountCheckout()
    wrapper.vm.activeMethod = 'paypal'
    await wrapper.vm.$nextTick()

    expect(wrapper.get('[data-testid="checkout-primary-action"]').text()).toBe('Pay $161.54 USD via PayPal')
  })

  it('replaces the payment form with a confirmation panel once the order is paid', async () => {
    fetchedOrder = paidOrder

    const wrapper = await mountCheckout()
    const pageText = wrapper.text()

    expect(pageText).toContain('Payment Confirmed')
    expect(pageText).toContain('You’re enrolled and ready to learn.')
    expect(pageText).toContain('Card (Stripe)')
    expect(pageText).toContain('BMAS-RCT-000013')
    expect(pageText).toContain('Amount paid')
    expect(wrapper.find('[data-testid="checkout-primary-action"]').exists()).toBe(false)
    expect(pageText).not.toContain('Choose a payment method')
    expect(wrapper.get('[data-testid="paid-start-learning"]').text()).toBe('Start Learning')
    expect(wrapper.get('[data-testid="paid-download-receipt"]').text()).toBe('Download PDF Receipt')
  })

  it('opens the purchased enrollment player from Start Learning', async () => {
    fetchedOrder = paidOrder

    const wrapper = await mountCheckout()
    await wrapper.get('[data-testid="paid-start-learning"]').trigger('click')

    expect(routerPush).toHaveBeenCalledWith({
      name: 'student.player',
      params: { uuid: 'enrollment-1' },
    })
  })

  it('downloads the receipt PDF from the confirmation panel', async () => {
    fetchedOrder = paidOrder
    const ordersStore = useOrdersStore()
    const downloadSpy = vi.spyOn(ordersStore, 'downloadReceiptPdf').mockResolvedValue()

    const wrapper = await mountCheckout()
    await wrapper.get('[data-testid="paid-download-receipt"]').trigger('click')
    await flushPromises()

    expect(downloadSpy).toHaveBeenCalledWith('receipt-1', 'BMAS-RCT-000013')
    expect(wrapper.text()).not.toContain('We could not download the receipt PDF')
  })
})
