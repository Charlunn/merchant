/**
 * 聊天服务
 * 职责：提供聊天相关的 API（会话列表、消息列表、发送消息等）
 * 使用者：聊天页面、消息列表页面
 */
import { get, post } from './request'

/**
 * 获取会话列表
 * @returns {Promise<Array>} 会话列表
 */
export function getConversationList() {
  return get('/api/chat/conversations')
}

/**
 * 获取消息列表
 * @param {string} conversationId 会话 ID
 * @param {Object} params 分页参数
 * @returns {Promise<Object>} 消息列表
 */
export function getMessageList(conversationId, params) {
  return get(`/api/chat/conversations/${conversationId}/messages`, params)
}

/**
 * 发送消息
 * @param {Object} data 消息数据
 * @returns {Promise<Object>} 发送的消息
 */
export function sendMessage(data) {
  return post('/api/chat/messages', data)
}
