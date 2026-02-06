/**
 * 分类树状态管理
 * 职责：缓存分类树数据，提供节点查询方法
 * 使用者：首页分类导航、分类详情页
 */
import { defineStore } from 'pinia'

export const useCategoryStore = defineStore('category', {
  state: () => ({
    categoryTree: [], // 保存后端 Category[]（原始树数据）
    loadedAt: 0 // 时间戳
  }),

  actions: {
    /**
     * 设置分类树数据
     * @param {Array} list - 分类树数组（res.data）
     */
    setCategoryTree(list) {
      this.categoryTree = list || []
      this.loadedAt = Date.now()
      console.log('[CategoryStore] 分类树已缓存，共', this.categoryTree.length, '个一级分类')
    },

    /**
     * 根据 ID 查找分类节点
     * @param {string|number} id - 分类 ID
     * @returns {Object|null} 分类节点
     */
    getCategoryById(id) {
      if (!this.categoryTree || this.categoryTree.length === 0) return null
      if (id == null) return null
      // 统一转换为字符串比较，兼容 string/number 类型
      const idStr = String(id)
      return this.categoryTree.find(x => String(x.id) === idStr) || null
    },

    /**
     * 判断是否有分类树数据
     * @returns {boolean}
     */
    hasTree() {
      return Array.isArray(this.categoryTree) && this.categoryTree.length > 0
    }
  }
})
