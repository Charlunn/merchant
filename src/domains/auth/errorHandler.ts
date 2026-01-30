/**
 * 认证错误统一处理
 * 职责：处理认证相关错误（401/UNAUTHORIZED），统一显示 toast
 * 使用者：App.vue（全局监听 AUTH_ERROR 事件）
 */
export function handleAuthError(err: any) {
  if (!err) return false

  const code = err.code
  const statusCode = err.statusCode

  if (code === 'UNAUTHORIZED' || statusCode === 401) {
    uni.showToast({
      title: err.message || '登录已过期',
      icon: 'none',
    })
    return true
  }

  return false
}
