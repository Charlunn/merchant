import { post } from './request'

/**
 * 模拟支付
 * @param {Object} data { orderId }
 */
export function mockPay(data) {
  console.log('[payment] mockPay', data)
  return post('/order/pay', data)
}

/**
 * 创建信用支付订单
 * @param {Object} data 
 */
export function createCreditOrder(data) {
  return post('/order/pay/credit', data)
}
