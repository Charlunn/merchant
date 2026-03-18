import { get, post, put, del } from './request'

/**
 * 优惠券服务
 */

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]'
}

function extractListData(response = {}) {
  if (!isPlainObject(response)) return {}

  const firstLevel = response.data
  if (isPlainObject(firstLevel) && Array.isArray(firstLevel.rows)) {
    return firstLevel
  }

  const secondLevel = firstLevel?.data
  if (isPlainObject(secondLevel) && Array.isArray(secondLevel.rows)) {
    return secondLevel
  }

  if (Array.isArray(response.rows)) {
    return response
  }

  return {}
}

export function normalizeCouponListResponse(response = {}) {
  const data = extractListData(response)
  const rows = Array.isArray(data.rows) ? data.rows : []
  const total = Number(data.total)

  return {
    ...data,
    code: response?.code ?? data?.code,
    msg: response?.msg ?? data?.msg,
    rows,
    total: Number.isFinite(total) ? total : rows.length
  }
}

/**
 * 查询用户可领取和可使用优惠券列表
 * @param {Object} params 查询参数 { pageNum, pageSize, couponType }
 * @returns {Promise<Object>} 优惠券列表
 */
export function getUserAvailableCoupons(params) {
  return get('/couponUser/userPage', params).then(normalizeCouponListResponse)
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
  return get('/couponUser/list', params).then(normalizeCouponListResponse)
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

/**
 * 查询商家优惠券列表
 * 对应文档：/merchant/coupon/list（支持 GET/POST）
 * @param {Object} params 查询参数
 * @param {'GET'|'POST'} method 请求方式，默认 GET
 * @returns {Promise<Object>} 标准化后的分页结构 { total, rows, ... }
 */
export function getMerchantCouponList(params = {}, method = 'GET') {
  const usePost = String(method || 'GET').toUpperCase() === 'POST'
  const requester = usePost ? post : get
  return requester('/merchant/coupon/list', params).then(normalizeCouponListResponse)
}
