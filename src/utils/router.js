/**
 * 路由工具
 * 职责：封装路由跳转，提供统一的导航接口
 * 使用者：业务代码
 * 
 * =============================================================================
 * ⚡️ 快速上手指南 (复制即用)
 * =============================================================================
 * 
 * 1. 引入工具：
 * import { navigateTo, navigateBack } from '@/utils/router'
 * 
 * 2. 常用场景代码：
 * 
 *    👉 场景 A：普通跳转 (最常用)
 *    // 跳转到商品详情，带上商品ID
 *    navigateTo('/pages-sub/product/detail', { id: 123 })
 * 
 *    👉 场景 B：跳转到底部 Tab 页面 (首页、我的、消息等)
 *    // 注意：第三个参数必须传 'switchTab'
 *    navigateTo('/pages/mine/index', {}, 'switchTab')
 * 
 *    👉 场景 C：返回上一页
 *    navigateBack()
 * 
 * =============================================================================
 */

/**
 * 导航到指定页面
 * @param {string} url 页面路径 (例如: '/pages/home/index')
 * @param {Object} params 路由参数 (例如: { id: 123, name: 'iphone' })
 * @param {string} type 跳转类型 'navigate' | 'redirect' | 'switchTab' | 'reLaunch'
 */
export function navigateTo(url, params = {}, type = 'navigate') {
  let fullUrl = url
  
  // 1. 拼接参数：把对象转成 URL 查询字符串
  // 例如：把 { id: 123, name: 'abc' } 变成 "id=123&name=abc"
  const query = Object.keys(params)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`) // encodeURIComponent 防止特殊字符导致出错
    .join('&')
  
  // 2. 把参数拼接到 URL 后面
  // 结果变成：/pages/home/index?id=123&name=abc
  if (query) {
    fullUrl += (url.includes('?') ? '&' : '?') + query
  }
  
  const options = {
    url: fullUrl,
    fail: (err) => {
      console.error('路由跳转失败', err)
    }
  }
  
  // 3. 根据类型调用 uni 原生 API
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
