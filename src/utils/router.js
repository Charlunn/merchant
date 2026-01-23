/**
 * 路由工具
 * 职责：封装路由跳转，提供统一的导航接口
 * 使用者：业务代码
 * 
 */

/**
 * 导航到指定页面
 * @param {string} url 页面路径 (例如: '/pages/home/index')
 * @param {Object} params 路由参数 (例如: { id: 123, name: 'iphone' })
 * @param {string} type 跳转类型 'navigate' | 'redirect' | 'switchTab' | 'reLaunch'
 */
export function navigateTo(url, params = {}, type = 'navigate') {
  let fullUrl = url

  // 拼接参数
  const query = Object.keys(params)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`) // encodeURIComponent 防止特殊字符导致出错
    .join('&')

  if (query) {
    fullUrl += (url.includes('?') ? '&' : '?') + query
  }

  const options = {
    url: fullUrl,
    fail: (err) => {
      console.error('路由跳转失败', err)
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
