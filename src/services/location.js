/**
 * 位置服务
 * 职责：提供位置相关的 API（城市列表、位置搜索等）
 * 使用者：城市选择页面、定位相关业务
 */
import { get } from './request'

/**
 * 获取城市列表
 * @returns {Promise<Array>} 城市列表
 */
export function getCityList() {
  return get('/api/location/cities')
}

/**
 * 搜索城市
 * @param {string} keyword 搜索关键词
 * @returns {Promise<Array>} 搜索结果
 */
export function searchCity(keyword) {
  return get('/api/location/cities/search', { keyword })
}
