/**
 * 商品服务
 * 职责：提供商品相关的 API（商品列表、详情、搜索等）
 * 使用者：商品列表/详情页面、首页商品流
 */
import { get, post, request } from './request'
import { getEnvConfig } from '@/config/env'

const { baseURL } = getEnvConfig()

/**
 * 解析图片 URL
 * @param {string} url 图片路径
 * @returns {string} 完整图片 URL
 */
const resolveImageUrl = (url) => {
  if (!url) return '/static/icons/placeholder.png'
  let s = String(url).trim()
  // 清理反引号/引号/空格
  s = s.replace(/^`+|`+$/g, '')
  s = s.replace(/^"+|"+$/g, '')
  s = s.replace(/^'+|'+$/g, '')
  s = s.replace(/\s+/g, '')
  if (s.startsWith('http') || s.startsWith('https')) {
    return s
  }
  return `${baseURL}${s}`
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

export function getSpuPage(params = {}) {
  const query = {
    categoryId: params.categoryId,
    brandId: params.brandId,
    name: params.name,
    status: params.status ?? 1,
    pageNum: params.pageNum ?? 1,
    pageSize: params.pageSize ?? 20
  }
  Object.keys(query).forEach(k => query[k] === undefined && delete query[k])
  return get('/user/index/spuPage', query)
}

export function parseSpuPageToFeed(resp) {
  if (!resp || resp.code !== 200 || !resp.data) {
    return []
  }
  const rows = Array.isArray(resp.data.rows) ? resp.data.rows : []
  return rows.map(item => ({
    id: item.spuId,
    image: resolveImageUrl(item.mainImage),
    title: item.name || '',
    price: item.dailyRent != null ? `¥ ${item.dailyRent}/天` : '暂无报价',
    originPrice: item.originalPrice != null ? `¥ ${item.originalPrice}/天` : ''
  }))
}

/**
 * 获取商品详情
 * @param {number|string} spuId 商品 SPU ID
 * @returns {Promise<Object>}
 */
export function getSpuDetail(spuId) {
  return get('/user/goods/detail', { spuId })
}

/**
 * 解析商品详情响应
 * @param {Object} resp 接口响应
 * @returns {Object|null} 规范化后的详情
 */
export function parseSpuDetailResponse(resp) {
  if (!resp || resp.code !== 200 || !resp.data) return null
  const d = resp.data
  const images = []
  if (d.mainImage) images.push(resolveImageUrl(d.mainImage))
  if (Array.isArray(d.subImages)) {
    d.subImages.forEach(img => images.push(resolveImageUrl(img)))
  }
  // 解析规格 -> 维度选项
  const optionMap = {} // { '颜色': Set([...]), '内存': Set([...]) }
  if (Array.isArray(d.skus)) {
    d.skus.forEach(sku => {
      const spec = sku.specifications || ''
      spec.split(';').forEach(pair => {
        const [k, v] = pair.split(':').map(s => (s || '').trim()).filter(Boolean)
        if (k && v) {
          if (!optionMap[k]) optionMap[k] = new Set()
          optionMap[k].add(v)
        }
      })
    })
  }
  // 解析 attributeVo -> 颜色/内存/租期/型号
  const attrList = Array.isArray(d.attributeVo) ? d.attributeVo : []
  const pickOpts = (attrId) =>
    attrList
      .filter(a => a.attrId === attrId)
      .map(a => ({ label: a.value, value: String(a.id) }))
  const modelOptions = pickOpts(3) // 型号（值为规格值ID）
  const colorOptions = pickOpts(1) // 颜色（值为规格值ID）
  const storageOptions = pickOpts(2) // 内存（值为规格值ID）
  const periodOptions = (attrList
    .filter(a => a.attrId === 4)
    .map(a => {
      const days = String(a.valueKey ?? String(a.value || '').replace(/[^0-9]/g, ''))
      return { label: a.value, value: days }
    }))
  // 租赁方案
  const rentalOptions = Array.isArray(d.leasePlanList)
    ? d.leasePlanList.map(p => ({
        label: p.planName || '',
        value: p.id, // 使用方案ID作为值
        billingCycle: p.billingCycle,
        minDays: p.minDays,
        maxDays: p.maxDays
      }))
    : []
  return {
    spuId: d.spuId,
    merchantId: d.merchantId,
    name: d.name || '',
    images,
    rentalPrice: d.rentalPrice,
    dailyRent: d.dailyRent,
    originalPrice: d.originalPrice,
    deposit: d.deposit,
    creditFree: d.creditDeposit === 1,
    attributes: Array.isArray(d.attributes) ? d.attributes : [],
    optionMap,
    modelOptions,
    colorOptions,
    storageOptions,
    periodOptions,
    rentalOptions
  }
}

export function getSkuStock(params = {}) {
  const goodsSpuId = params.goodsSpuId
  const rawAttr = params.attrId
  let url = '/user/goods/skuStock'
  const qs = []
  if (goodsSpuId !== undefined && goodsSpuId !== null) {
    qs.push(`goodsSpuId=${encodeURIComponent(goodsSpuId)}`)
  }
  if (rawAttr !== undefined && rawAttr !== null) {
    let csv = ''
    if (Array.isArray(rawAttr)) {
      const uniq = Array.from(new Set(rawAttr.filter(Boolean).map(String)))
      csv = uniq.join(',')
    } else {
      csv = String(rawAttr)
    }
    if (csv.length > 0) {
      qs.push(`attrId=${csv}`)
    }
  }
  if (qs.length > 0) {
    url += `?${qs.join('&')}`
  }
  return request({ url, method: 'GET' })
}

export function countRent(body = {}) {
  return post('/user/goods/countRent', body)
}
