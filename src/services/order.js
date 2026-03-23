/**
 * 订单服务
 * 职责：提供订单相关的 API（订单列表、详情、创建、取消等）
 * 使用者：订单列表/详情页面
 */
import { get, post, put } from './request'
import { getMockOrderList, getMockOrderDetail, cancelMockOrder, confirmMockReceipt } from './order.mock'

async function withDevFallback(label, requestTask, fallbackTask) {
  try {
    return await requestTask()
  } catch (error) {
    if (!import.meta.env.DEV) {
      throw error
    }

    console.warn(`[order] ${label} failed, fallback to mock data`, error)
    return fallbackTask()
  }
}

/**
 * 获取订单列表
 * @param {Object} params 查询参数（status, page, pageSize 等）
 * @returns {Promise<Object>} 订单列表
 */
export function getOrderList(params) {
  return withDevFallback('getOrderList', () => get('/order/list', params), () => getMockOrderList(params))
}

/**
 * 获取订单详情
 * @param {string} orderId 订单 ID
 * @returns {Promise<Object>} 订单详情
 */
export function getOrderDetail(orderId) {
  return withDevFallback('getOrderDetail', () => get('/order/detail', { orderId }), () => getMockOrderDetail(orderId))
}

/**
 * 创建订单
 * @param {Object} data 订单数据
 * @returns {Promise<Object>} 创建的订单
 */
export function createOrder(data) {
  return post('/order/createOrder', data)
}

/** 
 * 取消订单
 * @param {string} orderId 订单 ID
 * @returns {Promise}
 */
export function cancelOrder(orderId) {
  return withDevFallback('cancelOrder', () => put(`/api/orders/${orderId}/cancel`), () => cancelMockOrder(orderId))
}

/** 
 * 确认收货
 * @param {string} orderId 订单 ID
 * @returns {Promise}
 */
export function confirmReceipt(orderId) {
  return withDevFallback('confirmReceipt', () => put(`/api/orders/${orderId}/confirm`), () => confirmMockReceipt(orderId))
}

export function setOrderAddress(orderId, userAddressId) {
  return post('/order/userAddress', { orderId, userAddressId })
}

export function createCreditOrder(orderId) {
  return post(`/order/createCreditOrder`, null, { data: { orderId } })
}

export function getOrderLeasePlan(orderId) {
  return get('/order/getOrderLeasePlan', { orderId })
}

/**
 * 顺丰预下单
 * @param {Object} data { orderId, goodsName }
 * @returns {Promise<Object>}
 */
export function sfPreOrder(data) {
  return post('/order/SF/preOrder', data)
}
