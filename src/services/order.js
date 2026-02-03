/**
 * 订单服务
 * 职责：提供订单相关的 API（订单列表、详情、创建、取消等）
 * 使用者：订单列表/详情页面
 */
import { get, post, put } from './request'

/**
 * 获取订单列表
 * @param {Object} params 查询参数（status, page, pageSize 等）
 * @returns {Promise<Object>} 订单列表
 */
export function getOrderList(params) {
  return get('/api/orders', params)
}

/**
 * 获取订单详情
 * @param {string} orderId 订单 ID
 * @returns {Promise<Object>} 订单详情
 */
export function getOrderDetail(orderId) {
  return get(`/api/orders/${orderId}`)
}

/**
 * 创建订单
 * @param {Object} data 订单数据
 * @returns {Promise<Object>} 创建的订单
 */
export function createOrder(data) {
  return post('/api/orders', data)
}

/** 
 * 取消订单
 * @param {string} orderId 订单 ID
 * @returns {Promise}
 */
export function cancelOrder(orderId) {
  return put(`/api/orders/${orderId}/cancel`)
}

/** 
 * 确认收货
 * @param {string} orderId 订单 ID
 * @returns {Promise}
 */
export function confirmReceipt(orderId) {
  return put(`/api/orders/${orderId}/confirm`)
}
