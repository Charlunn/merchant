/**
 * 分类服务
 * 职责：提供商品分类相关的 API
 * 使用者：分类导航、分类页面
 */
import { get } from './request'

/**
 * 获取分类树结构
 * @param {Object} params 查询参数
 * @param {number} params.type 分类类型（1: 商品分类, 2: 其他分类类型）
 * @returns {Promise<Object>} 分类树数据
 */
export function getCategoryList(params = {}) {
    // 默认 type = 1（商品分类）
    const queryParams = {
        type: params.type || 1,
        ...params
    }
    return get('/goods/category/list', queryParams)
}
