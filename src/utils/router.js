/**
 * 路由工具
 * 职责：封装路由跳转，提供统一的导航接口
 * 使用者：业务代码
 * 
 */

// 导航锁：防止短时间重复 navigateTo（缓解 webviewId not found 与渲染层 setData 乱序问题）
let navigationLock = false
let navigationLockTimer = null

/**
 * 导航到指定页面
 * @param {string} url 页面路径 (例如: '/pages/home/index')
 * @param {Object} params 路由参数 (例如: { id: 123, name: 'iphone' })
 * @param {string} type 跳转类型 'navigate' | 'redirect' | 'switchTab' | 'reLaunch'
 */
export function navigateTo(url, params = {}, type = 'navigate') {
  // 导航锁检查：500ms 内禁止重复导航
  if (navigationLock) {
    console.warn('路由跳转被锁定（防止重复导航）', { url, params, type })
    return
  }

  // 补前导斜杠
  let fullUrl = String(url || '')
  if (!fullUrl) {
    console.error('路由跳转失败：URL 为空', { url, params, type })
    return
  }
  if (fullUrl[0] !== '/') {
    fullUrl = '/' + fullUrl
  }

  // 拼接参数
  const query = Object.keys(params)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`) // encodeURIComponent 防止特殊字符导致出错
    .join('&')

  if (query) {
    fullUrl += (fullUrl.includes('?') ? '&' : '?') + query
  }

  // 设置导航锁（500ms）
  navigationLock = true
  if (navigationLockTimer) {
    clearTimeout(navigationLockTimer)
  }
  navigationLockTimer = setTimeout(() => {
    navigationLock = false
    navigationLockTimer = null
  }, 500)

  const options = {
    url: fullUrl,
    success: () => {
      // 导航成功，保持锁直到超时（防止快速连续点击）
    },
    fail: (err) => {
      // 导航失败，立即释放锁以便重试
      navigationLock = false
      if (navigationLockTimer) {
        clearTimeout(navigationLockTimer)
        navigationLockTimer = null
      }
      console.error('路由跳转失败', {
        fullUrl,
        type,
        params,
        error: err
      })
    }
  }

  switch (type) {
    case 'navigate':
      // 保留当前页，跳转到应用内的某个页面
      uni.navigateTo(options)
      break
    case 'redirect':
      // 关闭当前页面，跳转到应用内的某个页面
      uni.redirectTo(options)
      break
    case 'switchTab':
      // 跳转到 tabBar 页面，并关闭其他所有非 tabBar 页面
      uni.switchTab(options)
      break
    case 'reLaunch':
      // 关闭所有页面，打开到应用内的某个页面
      uni.reLaunch(options)
      break
    default:
      uni.navigateTo(options)
  }
}

/**
 * 返回上一页
 * @param {number} delta 返回的页面数
 */
export function navigateBack(delta = 1) {
  uni.navigateBack({ delta })
}
