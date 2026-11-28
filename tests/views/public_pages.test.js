import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { reactive } from 'vue'
import { useCmsStore } from '@/stores/cms'
import { useExamsStore } from '@/stores/exams'
import PublicFooter from '@/components/layout/PublicFooter.vue'
import CmsPageView from '@/views/public/CmsPageView.vue'
import ContactView from '@/views/public/ContactView.vue'
import CertificateVerificationView from '@/views/public/CertificateVerificationView.vue'

const routeState = reactive({ path: '/', params: {}, query: {}, meta: {} })
const replace = vi.fn()

vi.mock('vue-router', () => ({
  useRoute: vi.fn(() => routeState),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace })),
  RouterLink: {
    props: ['to'],
    template: '<a><slot /></a>',
  },
}))

const globalStubs = {
  RouterLink: {
    props: ['to'],
    template: '<a><slot /></a>',
  },
}

describe('Modernized public pages', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    routeState.path = '/'
    routeState.params = {}
    routeState.meta = {}
  })

  it('does not present a fake newsletter subscription in the footer', () => {
    const wrapper = mount(PublicFooter, { global: { stubs: globalStubs } })

    expect(wrapper.text()).not.toContain('Subscribe to Academy News')
    expect(wrapper.find('form').exists()).toBe(false)
    expect(wrapper.find('a[href^="mailto:admissions@"]').exists()).toBe(true)
    expect(wrapper.find('footer').classes()).toContain('landing-site-footer')
  })

  it('labels every contact field and exposes accessible submit feedback', async () => {
    const cms = useCmsStore()
    vi.spyOn(cms, 'submitInquiry').mockResolvedValue({ message: 'Thanks, we will be in touch.' })

    const wrapper = mount(ContactView, { global: { stubs: globalStubs } })
    const ids = ['contact-name', 'contact-email', 'contact-phone', 'contact-subject', 'contact-message']

    for (const id of ids) {
      expect(wrapper.find(`label[for="${id}"]`).exists()).toBe(true)
      expect(wrapper.find(`#${id}`).exists()).toBe(true)
    }

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(cms.submitInquiry).toHaveBeenCalledTimes(1)
    expect(wrapper.find('[role="status"]').text()).toContain('Message received')
  })

  it('reloads CMS content when the route slug changes', async () => {
    const cms = useCmsStore()
    const fetchPage = vi.spyOn(cms, 'fetchPage')
      .mockResolvedValueOnce({ title: 'Terms', content: 'First version' })
      .mockResolvedValueOnce({ title: 'Privacy', content: 'Second version' })

    routeState.meta = { slug: 'terms' }
    const wrapper = mount(CmsPageView, { global: { stubs: globalStubs } })
    await flushPromises()

    expect(fetchPage).toHaveBeenLastCalledWith('terms')
    expect(wrapper.text()).toContain('First version')

    routeState.params = { slug: 'privacy' }
    await flushPromises()

    expect(fetchPage).toHaveBeenLastCalledWith('privacy')
    expect(wrapper.text()).toContain('Second version')
  })

  it('handles verification failures without unhandled rejections and syncs the URL', async () => {
    const exams = useExamsStore()
    vi.spyOn(exams, 'verifyCertificate').mockImplementation(async () => {
      exams.error = 'Credential not found.'
      throw new Error('Credential not found.')
    })

    routeState.params = { code: 'BMAS-CERT-OLD' }
    const wrapper = mount(CertificateVerificationView, { global: { stubs: globalStubs } })
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('Credential not found.')

    await wrapper.find('input').setValue('BMAS-CERT-NEW')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(replace).toHaveBeenCalledWith({
      name: 'certificate.verify',
      params: { code: 'BMAS-CERT-NEW' },
    })
  })
})
