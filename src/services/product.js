/**
 * 商品服务
 * 职责：提供商品相关的 API（商品列表、详情、搜索等）
 * 使用者：商品列表/详情页面、首页商品流
 */
import { get, post } from './request'

/**
 * 获取商品列表
 * @param {Object} params 查询参数
 * @returns {Promise<Object>} 商品列表（包含分页信息）
 */
export function getProductList(params) {
  return get('/api', params)
}

/**
 * 获取品牌热租商品列表
 * @param {Object} params 查询参数
 * @returns {Promise<Object>} 品牌热租商品列表数据
 */
export function getBrandHotSpu(params) {
  return get('/user/index/hotSpu', params)
}

/**
 * 获取商品详情
 * @param {string} productId 商品 ID
 * @returns {Promise<Object>} 商品详情
 */
export function getProductDetail(productId) {
  return get(`/api/products/${productId}`)
}

/**
 * 搜索商品
 * @param {Object} params 搜索参数
 * @returns {Promise<Object>} 搜索结果
 */
export function searchProducts(params) {
  return get('/api/products/search', params)
}

/**
 * 获取首页商品流（分页）
 * @param {Object} params 分页参数
 * @returns {Promise<Object>} 商品流数据
 */
export function getHomeProductFeed(params) {
  return get('/api/products/home-feed', params)
}
