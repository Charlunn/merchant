import { useLoadingStore } from '@/store/loading'

/**
 * 显示全局 Loading
 * @param {string|Object} options - 提示文字或配置对象 { title, mask, image }
 */
export function showLoading(options) {
  const store = useLoadingStore()
  store.show(options)
}

/**
 * 隐藏全局 Loading
 */
export function hideLoading() {
  const store = useLoadingStore()
  store.hide()
}

// 挂载到 uni 对象上，方便全局调用（可选，建议尽量 import 使用）
uni.$showLoading = showLoading
uni.$hideLoading = hideLoading
