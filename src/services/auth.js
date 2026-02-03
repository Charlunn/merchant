/**
 * 认证服务
 * 职责：提供登录、注册、登出等认证相关 API
 * 使用者：登录页面、认证相关业务
 */
import { post, get } from './request'

/**
 * 登录
 * @param {Object} params 登录参数
 * @returns {Promise<Object>} 登录结果（包含 token、userInfo）
 */
export function login(params) {
  return post('/api/auth/login', params)
}

/**
 * 注册
 * @param {Object} params 注册参数
 * @returns {Promise<Object>} 注册结果
 */
export function register(params) {
  return post('/api/auth/register', params)
}

/**
 * 登出
 * @returns {Promise}
 */
export function logout() {
  return post('/api/auth/logout')
}

/**
 * 获取当前用户信息
 * @returns {Promise<Object>} 用户信息
 */
export function getCurrentUser() {
  return get('/api/auth/me')
}

/**
 * 微信小程序登录
 * @param {Object} params 登录参数 { code, encryptedData, iv }
 * @returns {Promise<Object>} 登录结果 { code, msg, data: { openid, unionid, token? } }
 */
export function wxMiniLogin(params) {
  const { code, encryptedData, iv } = params

  // 根据文档示例，使用 query 参数形式：POST /api/wxlogin?code=...&encryptedData=...&iv=...
  // 手动构建 query 字符串（兼容性更好）
  const encodeParam = (value) => {
    if (!value) return ''
    return encodeURIComponent(String(value))
  }

  const queryParams = [
    `code=${encodeParam(code)}`,
    `encryptedData=${encodeParam(encryptedData)}`,
    `iv=${encodeParam(iv)}`
  ].join('&')

  // 拼接 URL
  const url = `/api/wxlogin?${queryParams}`

  // 发送 POST 请求（虽然参数在 query，但方法仍然是 POST）
  return post(url, {})
}