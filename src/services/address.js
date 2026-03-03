import { get, post, put, del } from './request'

/**
 * 获取地址列表
 */
export function getAddressList() {
  return get('/front/user/address/list')
}

/**
 * 添加地址
 * @param {Object} data { receiverName, receiverMobile, province, city, district, detail, isDefault }
 */
export function addAddress(data) {
  return post('/front/user/address', data)
}

/**
 * 修改地址
 * @param {Object} data { id, receiverName, receiverMobile, province, city, district, detail, isDefault }
 */
export function updateAddress(data) {
  return put('/front/user/address', data)
}

/**
 * 删除地址
 * @param {number|string} id 
 */
export function deleteAddress(id) {
  return del(`/front/user/address/${id}`)
}

/**
 * 设置默认地址
 * @param {Object} params { id, userId }
 */
export function setDefaultAddress(params) {
  return put('/front/user/address/default', null, { params })
}
