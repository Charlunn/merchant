/**
 * 举报服务
 * 职责：提供举报相关的 API
 * 使用者：举报页面
 */
import { get, post } from './request'

/**
 * 提交举报
 * @param {Object} data 举报数据
 * @returns {Promise<Object>} 举报结果
 */
export function submitReport(data) {
  return post('/api/reports', data)
}

/**
 * 获取举报结果
 * @param {string} reportId 举报 ID
 * @returns {Promise<Object>} 举报结果
 */
export function getReportResult(reportId) {
  return get(`/api/reports/${reportId}`)
}
