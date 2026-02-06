/**
 * 商品服务
 * 职责：提供商品相关的 API（商品列表、详情、搜索等）
 * 使用者：商品列表/详情页面、首页商品流
 */
import { get, post } from './request'
import { getEnvConfig } from '@/config/env'

const { baseURL } = getEnvConfig()

/**
 * 解析图片 URL
 * @param {string} url 图片路径
 * @returns {string} 完整图片 URL
 */
const resolveImageUrl = (url) => {
  if (!url) return '/static/icons/placeholder.png'
  if (url.startsWith('http') || url.startsWith('https')) {
    return url
  }
  return `${baseURL}${url}`
}

/**
 * 获取商品列表
 * @param {Object} params 查询参数
 * @param {number} params.page 页码
 * @param {number} params.pageSize 每页数量
 * @returns {Promise<Object>} 商品列表（包含分页信息）
 */
export function getProductList(params) {
  // 使用原商品列表接口
  return get('/api', params)
}

/**
 * 获取品牌商品更多推荐列表
 * @param {Object} params 查询参数
 * @param {number} params.categoryId 商品分类ID
 * @param {number} params.brandId 品牌ID
 * @param {string} params.name 商品名称模糊搜索
 * @param {number} params.status 商品状态(1:上架, 0:下架)
 * @param {number} params.pageNum 当前页码，默认1
 * @param {number} params.pageSize 每页条数，默认10
 * @param {string} params.orderByColumn 排序列名
 * @param {string} params.isAsc 排序方向(asc/desc)
 * @returns {Promise<Object>} 商品列表（包含分页信息）
 */
export function getMoreSpuList(params = {}) {
  const query = {
    categoryId: params.categoryId,
    brandId: params.brandId,
    name: params.name,
    status: params.status ?? 1,
    pageNum: params.pageNum ?? 1,
    pageSize: params.pageSize ?? 10,
    orderByColumn: params.orderByColumn,
    isAsc: params.isAsc,
    __trace: 'DETAIL_moreSpu'
  }
  // 删除 undefined 字段，避免传给后端
  Object.keys(query).forEach(k => query[k] === undefined && delete query[k])
  return get('/user/brand/moreSpu', query)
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
 * 解析热租榜单响应数据
 * @param {Object} resp 接口响应数据
 * @returns {Array} 解析后的卡片列表
 */
export function parseHotSpuResponse(resp) {
  if (!resp || resp.code !== 200 || !resp.data) {
    return []
  }

  const dataList = Array.isArray(resp.data) ? resp.data : []

  return dataList.map(item => ({
    id: item.id,
    // 处理图片路径
    image: resolveImageUrl(item.mainImage || item.image),
    // 字段映射
    title: item.name || item.title || '商品名称',
    // 价格处理
    price: item.dailyRent ? `¥ ${item.dailyRent}/天` : '暂无报价',
    originPrice: item.originalPrice ? `¥ ${item.originalPrice}/天` : ''
  }))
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
