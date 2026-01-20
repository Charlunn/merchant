/**
 * 实名认证服务
 * 职责：提供实名认证相关的 API
 * 使用者：实名认证页面
 */
import { get, post } from './request'

/**
 * 获取实名认证状态
 * @returns {Promise<Object>} 认证状态信息
 */
export function getVerifyStatus() {
  return get('/api/verify/status')
}

/**
 * 提交实名认证
 * @param {Object} data 认证数据（姓名、身份证号、照片等）
 * @returns {Promise<Object>} 提交结果
 */
export function submitVerify(data) {
  return post('/api/verify/submit', data)
}
