/**
 * 环境配置模块
 * 职责：统一管理多端环境配置（H5/微信小程序/APP），提供 baseURL、开发/生产标识等
 * 输出：getEnvConfig() 返回 { baseURL, isDev, platform, mock }
 * 使用者：services/request.js、需要环境信息的模块
 */

// ==================== baseURL 配置区（按需修改）====================
// 局域网后端配置（另一台电脑的后端服务，前端和后端不在同一台电脑）
const LAN_BACKEND_BASE_URL = 'http://192.168.1.40:8081' // 局域网后端 IP（别人的电脑）

// H5 端配置
const H5_DEV_BASE_URL = 'http://localhost:8080' // 同一台电脑的本地后端（localhost，前端和后端在同一台电脑）
const H5_LAN_BACKEND_URL = LAN_BACKEND_BASE_URL // 使用局域网后端 IP（192.168.1.40:8081）
const H5_PROD_BASE_URL = 'https://api.xxx.com'   // 生产环境，替换为真实域名

// 微信小程序端配置
const MP_WEIXIN_DEV_BASE_URL = LAN_BACKEND_BASE_URL // 开发环境，使用局域网后端 IP（另一台电脑）
const MP_WEIXIN_PROD_BASE_URL = 'https://api.xxx.com'      // 生产环境，需配置合法域名

// APP 端配置（预留）
const APP_DEV_BASE_URL = LAN_BACKEND_BASE_URL  // 开发环境，使用局域网后端 IP（另一台电脑）
const APP_PROD_BASE_URL = 'https://api.xxx.com'      // 生产环境配置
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

  // ========== 模式切换说明 ==========
  // 方式1：Mock 模式（测试用，不请求真实后端）
  // baseURL = '' // Mock 模式：不配置 baseURL
  // mock = true // 启用 mock 模式

  // 方式2：局域网后端模式（对接另一台电脑的后端 192.168.1.40:8081）- 当前启用
  baseURL = H5_LAN_BACKEND_URL // 使用局域网后端 IP（前端在你的电脑，后端在别人的电脑）
  mock = false // 关闭 mock 模式

  // 方式3：本地开发模式（前端和后端在同一台电脑，使用 localhost）
  // baseURL = isDev ? H5_DEV_BASE_URL : H5_PROD_BASE_URL
  // mock = false // 关闭 mock 模式

  // 方式4：生产环境模式
  // baseURL = H5_PROD_BASE_URL
  // mock = false // 关闭 mock 模式
  // ============================================================================
  // #endif

  // #ifdef MP-WEIXIN
  platform = 'mp-weixin'
  // TODO: 微信小程序开发/生产环境判断（可通过 manifest.json 配置或环境变量）
  // 目前默认开发环境，后续可细化
  isDev = true

  // ========== 模式切换说明 ==========
  // 方式1：Mock 模式（测试用，不请求真实后端）
  // baseURL = '' // Mock 模式：不配置 baseURL
  // mock = true // 启用 mock 模式

  // 方式2：局域网后端模式（对接另一台电脑的后端 192.168.1.40:8081）- 当前启用
  baseURL = MP_WEIXIN_DEV_BASE_URL // 使用局域网后端 IP（前端在你的电脑，后端在别人的电脑，需在微信开发者工具中配置合法域名或关闭域名校验）
  mock = false // 关闭 mock 模式

  // 方式3：生产环境模式
  // baseURL = MP_WEIXIN_PROD_BASE_URL
  // mock = false // 关闭 mock 模式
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
