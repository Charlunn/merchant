/**
 * 通知状态 Store
 * 职责：管理通知列表、本地已读/关闭状态与详情缓存
 * 使用者：首页通知区、通知详情页
 */
import { defineStore } from 'pinia'
import { useAuthStore } from '@/store/auth'
import {
  dismissMerchantNotification,
  fetchMerchantNotificationDetail,
  fetchMerchantNotifications,
  markMerchantNotificationRead,
  normalizeNotification
} from '@/services/notification'

const STORAGE_PREFIX = 'merchant_notification_state'

function safeArray(value) {
  return Array.isArray(value) ? value : []
}

function getStorageKey(scopeKey) {
  return `${STORAGE_PREFIX}_${scopeKey || 'guest'}`
}

function uniqueIds(list = []) {
  return Array.from(new Set(safeArray(list).map(item => String(item)).filter(Boolean)))
}

function resolveScopeKey() {
  try {
    const authStore = useAuthStore()
    return authStore.userInfo?.merchantId || authStore.userId || 'guest'
  } catch (error) {
    return 'guest'
  }
}

function sortNotifications(list = []) {
  return [...safeArray(list)].sort((a, b) => {
    if (Number(Boolean(a.isRead)) !== Number(Boolean(b.isRead))) {
      return Number(Boolean(a.isRead)) - Number(Boolean(b.isRead))
    }
    if (Number(a.priority || 0) !== Number(b.priority || 0)) {
      return Number(b.priority || 0) - Number(a.priority || 0)
    }
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  })
}

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    items: [],
    loading: false,
    loaded: false,
    lastFetchedAt: 0,
    readIds: [],
    dismissedIds: [],
    currentScopeKey: 'guest'
  }),

  getters: {
    visibleItems(state) {
      return sortNotifications(
        state.items.filter(item => !state.dismissedIds.includes(String(item.id)) && !item.isClosed)
      )
    },
    unreadCount() {
      return this.visibleItems.filter(item => !item.isRead).length
    },
    homeItems() {
      return this.visibleItems.slice(0, 3)
    }
  },

  actions: {
    hydrateLocalState(scopeKey = resolveScopeKey()) {
      this.currentScopeKey = scopeKey || 'guest'

      try {
        const localState = uni.getStorageSync(getStorageKey(this.currentScopeKey)) || {}
        this.readIds = uniqueIds(localState.readIds)
        this.dismissedIds = uniqueIds(localState.dismissedIds)
      } catch (error) {
        console.warn('[notification-store] hydrate local state failed', error)
        this.readIds = []
        this.dismissedIds = []
      }
    },

    persistLocalState() {
      try {
        uni.setStorageSync(getStorageKey(this.currentScopeKey), {
          readIds: uniqueIds(this.readIds),
          dismissedIds: uniqueIds(this.dismissedIds)
        })
      } catch (error) {
        console.warn('[notification-store] persist local state failed', error)
      }
    },

    applyLocalState(items = []) {
      return safeArray(items).map((item) => {
        const normalized = normalizeNotification(item)
        const id = String(normalized.id)
        return {
          ...normalized,
          isRead: normalized.isRead || this.readIds.includes(id),
          isClosed: normalized.isClosed || this.dismissedIds.includes(id)
        }
      })
    },

    setItems(items = []) {
      this.items = sortNotifications(this.applyLocalState(items))
      this.loaded = true
    },

    clear() {
      this.items = []
      this.loading = false
      this.loaded = false
      this.lastFetchedAt = 0
      this.readIds = []
      this.dismissedIds = []
      this.currentScopeKey = 'guest'
    },

    async fetchList(params = {}) {
      this.hydrateLocalState()
      this.loading = true
      try {
        const { list } = await fetchMerchantNotifications({
          pageNum: 1,
          pageSize: 20,
          ...params
        })
        this.setItems(list)
        this.lastFetchedAt = Date.now()
        return this.items
      } finally {
        this.loading = false
      }
    },

    async ensureList(params = {}) {
      if (this.loaded) return this.items
      return this.fetchList(params)
    },

    async refresh(params = {}) {
      return this.fetchList(params)
    },

    async markAsRead(id) {
      const targetId = String(id || '')
      if (!targetId) return

      if (!this.readIds.includes(targetId)) {
        this.readIds = [...this.readIds, targetId]
        this.persistLocalState()
      }

      this.items = this.items.map((item) => (
        String(item.id) === targetId
          ? { ...item, isRead: true }
          : item
      ))

      await markMerchantNotificationRead(targetId)
    },

    async dismiss(id) {
      const targetId = String(id || '')
      if (!targetId) return

      if (!this.dismissedIds.includes(targetId)) {
        this.dismissedIds = [...this.dismissedIds, targetId]
        this.persistLocalState()
      }

      this.items = this.items.map((item) => (
        String(item.id) === targetId
          ? { ...item, isClosed: true }
          : item
      ))

      await dismissMerchantNotification(targetId)
    },

    async getById(id) {
      const targetId = String(id || '')
      if (!targetId) return null

      this.hydrateLocalState()

      const existing = this.items.find(item => String(item.id) === targetId)
      if (existing) return existing

      const detail = await fetchMerchantNotificationDetail(targetId)
      const merged = this.applyLocalState([detail])[0]
      this.items = sortNotifications([...this.items.filter(item => String(item.id) !== targetId), merged])
      return merged
    }
  }
})
