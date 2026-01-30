/**
 * 路由守卫工具
 * 职责：提供路由拦截、登录检查等功能
 * 使用者：需要权限控制的页面
 */
import { useAuthStore } from '@/store/auth'
import { navigateTo } from '@/utils/router'

/**
 * 检查是否已登录
 * @returns {boolean}
 */
export function isLoggedIn() {
  const authStore = useAuthStore()
  return authStore.isLoggedIn
}

/**
 * 需要登录的页面守卫
 * @param {Function} callback 登录后的回调
 */
export function requireAuth(callback) {
  if (isLoggedIn()) {
    callback && callback()
  } else {
    navigateTo('/pages-sub/user/auth/index', {}, 'navigate')
  }
}
