import { defineStore } from 'pinia'

let nextId = 1

const defaultTitles = {
  success: 'All set',
  error: 'Something went wrong',
  warning: 'Please note',
  info: 'Good to know',
}

export const useUiStore = defineStore('ui', {
  state: () => ({
    toasts: [],
    sidebarOpen: false,
  }),

  actions: {
    toast(message, type = 'success', timeout = 4000, options = {}) {
      const id = nextId++
      const normalizedType = defaultTitles[type] ? type : 'info'
      const title = options.title || defaultTitles[normalizedType]

      this.toasts.push({
        id,
        type: normalizedType,
        title,
        message: message || '',
        timeout,
      })

      if (timeout) setTimeout(() => this.dismiss(id), timeout)
      return id
    },
    notify(payload) {
      if (!payload) return null
      if (typeof payload === 'string') {
        return this.toast(payload)
      }
      const {
        type = 'info',
        title = '',
        message = '',
        detail = '',
        timeout = 4000,
      } = payload

      return this.toast(detail || message, type, timeout, { title })
    },
    dismiss(id) {
      this.toasts = this.toasts.filter((t) => t.id !== id)
    },
    toggleSidebar(value) {
      this.sidebarOpen = typeof value === 'boolean' ? value : !this.sidebarOpen
    },
  },
})
