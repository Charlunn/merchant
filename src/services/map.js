import { get } from './request'

/**
 * 根据关键词或经纬度搜索地址
 * @param {Object} params
 * @param {string} params.keyword - 搜索关键词
 * @param {string} [params.latStr] - 纬度
 * @param {string} [params.lngStr] - 经度
 * @param {number} [params.radius] - 搜索半径（默认500）
 */
export function searchAddress(params) {
  return get('/map/getAddress', params)
}
