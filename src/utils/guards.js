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
 * @param {Function} showLoginSheet 显示登录弹窗的函数（可选，如果不提供则触发全局事件）
 */
export function requireAuth(callback, showLoginSheet) {
  if (isLoggedIn()) {
    callback && callback()
  } else {
    // 不再跳转登录页，改为触发登录弹窗
    if (showLoginSheet && typeof showLoginSheet === 'function') {
      showLoginSheet()
    } else {
      // 触发全局事件，让页面监听并显示弹窗
      try {
        uni.$emit && uni.$emit('SHOW_LOGIN_SHEET')
      } catch (e) {
        console.warn('无法触发登录弹窗事件，请确保页面已监听 SHOW_LOGIN_SHEET 事件')
      }
    }
  }
}
