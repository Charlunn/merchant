/**
 * 路由工具
 * 职责：封装路由跳转，提供统一的导航接口
 * 使用者：业务代码
 */

/**
 * 导航到指定页面
 * @param {string} url 页面路径
 * @param {Object} params 路由参数
 * @param {string} type 跳转类型 'navigate' | 'redirect' | 'switchTab' | 'reLaunch'
 */
export function navigateTo(url, params = {}, type = 'navigate') {
  let fullUrl = url
  
  // 拼接参数
  const query = Object.keys(params)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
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
      uni.navigateTo(options)
      break
    case 'redirect':
      uni.redirectTo(options)
      break
    case 'switchTab':
      uni.switchTab(options)
      break
    case 'reLaunch':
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
