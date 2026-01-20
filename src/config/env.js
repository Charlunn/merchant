/**
 * 环境配置模块
 * 职责：统一管理多端环境配置（H5/微信小程序/APP），提供 baseURL、开发/生产标识等
 * 输出：getEnvConfig() 返回 { baseURL, isDev, platform, mock }
 * 使用者：services/request.js、需要环境信息的模块
 */

// ==================== baseURL 配置区（按需修改）====================
// H5 端配置
const H5_DEV_BASE_URL = 'http://localhost:8080' // 开发环境，按后端端口调整
const H5_PROD_BASE_URL = 'https://api.xxx.com'   // 生产环境，替换为真实域名

// 微信小程序端配置
const MP_WEIXIN_DEV_BASE_URL = 'https://test-api.xxx.com'  // 开发环境，需配置合法域名
const MP_WEIXIN_PROD_BASE_URL = 'https://api.xxx.com'      // 生产环境，需配置合法域名

// APP 端配置（预留）
const APP_DEV_BASE_URL = 'https://test-api.xxx.com'  // TODO: 开发环境配置
const APP_PROD_BASE_URL = 'https://api.xxx.com'      // TODO: 生产环境配置
// ==================== 配置区结束 ====================

/**
 * 获取环境配置
 * @returns {Object} { baseURL, isDev, platform, mock }
 */
export function getEnvConfig() {
  let platform = 'unknown'
  let baseURL = ''
  let isDev = true
  let mock = false // 预留：是否启用本地 mock
  
  // 判断平台
  // #ifdef H5
  platform = 'h5'
  // 判断 H5 开发/生产环境
  // 尝试使用 import.meta.env.DEV（Vite 环境）
  // 如果不可用，降级为 true（开发环境）
  try {
    // @ts-ignore
    isDev = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.DEV : true
  } catch (e) {
    // 降级处理：如果无法判断，默认开发环境
    isDev = true
  }
  
  // ========== Mock 模式（当前启用，测试用）==========
  baseURL = '' // 本地 mock 模式：不配置 baseURL
  mock = true // 启用 mock 模式
  
  // ========== 真实后端配置（对接后端时取消注释，注释掉上面的 mock 模式）==========
  // baseURL = isDev ? H5_DEV_BASE_URL : H5_PROD_BASE_URL
  // mock = false // 使用真实后端时设为 false
  // ============================================================================
  // #endif
  
  // #ifdef MP-WEIXIN
  platform = 'mp-weixin'
  // TODO: 微信小程序开发/生产环境判断（可通过 manifest.json 配置或环境变量）
  // 目前默认开发环境，后续可细化
  isDev = true
  
  // ========== Mock 模式（当前启用，测试用）==========
  baseURL = '' // 本地 mock 模式：不配置 baseURL
  mock = true // 启用 mock 模式
  
  // ========== 真实后端配置（对接后端时取消注释，注释掉上面的 mock 模式）==========
  // baseURL = isDev ? MP_WEIXIN_DEV_BASE_URL : MP_WEIXIN_PROD_BASE_URL
  // mock = false // 使用真实后端时设为 false
  // ============================================================================
  // #endif
  
  // #ifdef APP-PLUS
  platform = 'app'
  // TODO: APP 端开发/生产环境判断
  isDev = true
  baseURL = isDev ? APP_DEV_BASE_URL : APP_PROD_BASE_URL
  // #endif
  
  return {
    baseURL,
    isDev,
    platform,
    mock
  }
}
