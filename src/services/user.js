/**
 * 用户服务
 * 职责：提供用户资料相关的 API
 * 使用者：个人资料页面
 */
import { get, put, post } from './request'

/**
 * 获取用户资料
 * @param {string} userId 用户 ID（可选，不传则获取当前用户）
 * @returns {Promise<Object>} 用户资料
 */
export function getUserProfile(userId) {
  const url = userId ? `/api/users/${userId}` : '/api/user/profile'
  return get(url)
}

/**
 * 更新用户资料
 * @param {Object} data 用户资料数据
 * @returns {Promise<Object>} 更新后的用户资料
 */
export function updateUserProfile(data) {
  return put('/api/user/profile', data)
}

/**
 * 上传头像
 * @param {string} filePath 文件路径
 * @returns {Promise<Object>} 上传结果（包含头像 URL）
 */
export function uploadAvatar(filePath) {
  // TODO: 实现文件上传逻辑
  return Promise.resolve({ url: filePath })
}
