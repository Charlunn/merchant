import { get, post, put, del } from './request'

/**
 * 优惠券服务
 */

/**
 * 查询用户可领取和可使用优惠券列表
 * @param {Object} params 查询参数 { pageNum, pageSize, couponType }
 * @returns {Promise<Object>} 优惠券列表
 */
export function getUserAvailableCoupons(params) {
  return get('/couponUser/userPage', params)
}

/**
 * 领取优惠券
 * @param {Object} data 优惠券数据 { id, ... }
 * @returns {Promise<boolean>} 是否成功
 */
export function claimCoupon(data) {
  return post('/couponUser/claim', data)
}

/**
 * 查询用户优惠券列表
 * @param {Object} params 查询参数 { pageNum, pageSize, status, couponType, useType }
 * @returns {Promise<Object>} 优惠券列表
 */
export function getUserCoupons(params) {
  return get('/couponUser/list', params)
}

/**
 * 更新用户优惠券
 * @param {Object} data 更新数据
 * @returns {Promise<boolean>} 是否成功
 */
export function updateUserCoupon(data) {
  return put('/couponUser/update', data)
}

/**
 * 删除用户优惠券
 * @param {number} id 用户优惠券ID
 * @returns {Promise<boolean>} 是否成功
 */
export function deleteUserCoupon(id) {
  return del(`/couponUser/remove/${id}`)
}
