/**
 * 品牌搜索服务
 * 职责：提供品牌商品搜索相关的 API
 * 使用者：商品列表页、品牌详情页
 */
import { get, post } from './request'

/**
 * 获取品牌搜索条件（筛选属性列表）
 * @param {number} categoryId 分类ID
 * @returns {Promise<Object>} 搜索条件数据（CategoryAttributeVo[]）
 */
export function getBrandSearchCondition(categoryId) {
  if (!categoryId) {
    return Promise.reject(new Error('categoryId 不能为空'))
  }
  return get('/user/brand/searchCondition', { categoryId })
}

/**
 * 品牌商品搜索
 * @param {Object} pageParams 分页参数
 * @param {number} pageParams.pageNum 当前页码，默认1
 * @param {number} pageParams.pageSize 每页条数，默认10
 * @param {Object} body 搜索条件（GoodsSearchBo）
 * @param {number} body.minPrice 最低价格（单位：分）
 * @param {number} body.maxPrice 最高价格（单位：分）
 * @param {number} body.goodsTagId 成新度标签ID
 * @param {number} body.userId 用户ID
 * @param {string} body.name 商品名称关键词
 * @param {number} body.brandId 品牌ID
 * @param {number} body.deposit 押金金额（单位：分）
 * @param {number} body.rentalDays 租期天数
 * @param {string} body.orderColumn 排序列名
 * @param {string} body.isAsc 排序方向：asc/desc
 * @param {number[]} body.categoryAttributeIds 分类属性ID数组
 * @returns {Promise<Object>} 商品列表（包含分页信息）
 */
export function brandSearch(pageParams = {}, body = {}) {
  const { pageNum = 1, pageSize = 10 } = pageParams
  
  // 构建请求体（删除 undefined/null/空字符串字段）
  const requestBody = { ...body }
  Object.keys(requestBody).forEach(k => {
    if (requestBody[k] === undefined || requestBody[k] === null || requestBody[k] === '') {
      delete requestBody[k]
    }
  })
  
  // POST 请求：query 参数拼接到 URL，body 放在 data
  const url = `/user/brand/search?pageNum=${pageNum}&pageSize=${pageSize}`
  console.log('品牌搜索请求:', { url, requestBody })
  return post(url, requestBody)
}
