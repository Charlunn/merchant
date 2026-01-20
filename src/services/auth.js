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
