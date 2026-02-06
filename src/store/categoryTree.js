/**
 * 分类树状态管理
 * 职责：管理分类树数据缓存、TTL 控制、提供节点查询方法
 * 使用者：首页、分类详情页
 */
import { defineStore } from 'pinia'
import { getCategoryList } from '@/services/category'

// 缓存 TTL：20 分钟（毫秒）
const CACHE_TTL = 20 * 60 * 1000

// Storage key
const STORAGE_KEY = 'CATEGORY_TREE_CACHE'

export const useCategoryTreeStore = defineStore('categoryTree', {
  state: () => ({
    tree: [], // 分类树数组（接口返回的 data）
    loadedAt: 0 // 时间戳
  }),

  getters: {
    /**
     * 判断缓存是否有效（未过期）
     */
    isCacheValid: (state) => {
      if (!state.tree || state.tree.length === 0) return false
      if (!state.loadedAt) return false
      const now = Date.now()
      return (now - state.loadedAt) < CACHE_TTL
    }
  },

  actions: {
    /**
     * 确保分类树已加载（带缓存和 TTL 控制）
     * @param {boolean} force - 是否强制刷新（忽略缓存）
     */
    async ensureLoaded(force = false) {
      // 如果缓存有效且不强制刷新，直接返回
      if (!force && this.isCacheValid) {
        console.log('[CategoryTreeStore] 使用缓存数据，无需请求')
        return
      }

      try {
        console.log('[CategoryTreeStore] 请求分类树接口...')
        const res = await getCategoryList({ type: 1 })
        
        // 校验响应结构：{code, msg, data}
        if (res && res.code === 200 && Array.isArray(res.data)) {
          this.tree = res.data
          this.loadedAt = Date.now()
          
          // 同步写入 storage（兜底）
          try {
            uni.setStorageSync(STORAGE_KEY, {
              tree: this.tree,
              loadedAt: this.loadedAt
            })
            console.log('[CategoryTreeStore] 数据已缓存到 storage')
          } catch (storageError) {
            console.warn('[CategoryTreeStore] 写入 storage 失败', storageError)
          }
          
          console.log('[CategoryTreeStore] 分类树加载成功，共', this.tree.length, '个一级分类')
        } else {
          console.warn('[CategoryTreeStore] 接口返回格式异常', res)
          throw new Error('接口返回格式异常')
        }
      } catch (error) {
        console.error('[CategoryTreeStore] 加载分类树失败', error)
        throw error
      }
    },

    /**
     * 从 storage 恢复数据（启动时调用）
     */
    hydrateFromStorage() {
      try {
        const cached = uni.getStorageSync(STORAGE_KEY)
        if (cached && cached.tree && Array.isArray(cached.tree) && cached.loadedAt) {
          // 检查 storage 中的缓存是否过期
          const now = Date.now()
          if ((now - cached.loadedAt) < CACHE_TTL) {
            this.tree = cached.tree
            this.loadedAt = cached.loadedAt
            console.log('[CategoryTreeStore] 从 storage 恢复缓存数据，共', this.tree.length, '个一级分类')
            return true
          } else {
            console.log('[CategoryTreeStore] storage 缓存已过期，将重新请求')
            // 清除过期缓存
            uni.removeStorageSync(STORAGE_KEY)
            this.tree = []
            this.loadedAt = 0
            return false
          }
        }
      } catch (error) {
        console.warn('[CategoryTreeStore] 读取 storage 失败', error)
      }
      return false
    },

    /**
     * 根据 ID 查找分类节点
     * @param {string|number} id - 分类 ID
     * @returns {Object|null} 分类节点
     */
    getNodeById(id) {
      if (!this.tree || this.tree.length === 0) return null
      return this.tree.find(node => String(node.id) === String(id)) || null
    },

    /**
     * 根据根分类 ID 获取其子分类列表（children）
     * @param {string|number} rootId - 一级分类 ID
     * @returns {Array} 子分类数组
     */
    getChildrenByRootId(rootId) {
      const node = this.getNodeById(rootId)
      if (!node) {
        console.warn('[CategoryTreeStore] 未找到 ID 为', rootId, '的分类节点')
        return []
      }
      return Array.isArray(node.children) ? node.children : []
    }
  }
})
