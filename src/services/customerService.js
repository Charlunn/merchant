/**
 * 客服服务
 * 职责：提供客服相关的 API（FAQ、客服消息等）
 * 使用者：客服页面
 */
import { get, post } from './request'

/**
 * 获取 FAQ 列表
 * @returns {Promise<Array>} FAQ 列表
 */
export function getFaqList() {
  return get('/api/customer-service/faq')
}

/**
 * 提交客服反馈
 * @param {Object} data 反馈数据
 * @returns {Promise}
 */
export function submitFeedback(data) {
  return post('/api/customer-service/feedback', data)
}

/**
 * 提交建议/投诉
 * @param {Object} payload 提交数据 { content: string, img?: string, phone?: string }
 * @returns {Promise<{code: number, msg: string, data: boolean}>}
 */
export function submitSuggestion(payload) {
  return post('/user/suggestion/submit', payload)
}