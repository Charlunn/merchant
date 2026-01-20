/**
 * 配置服务
 * 职责：提供应用配置相关的 API（UI 配置、评价标签、举报原因等）
 * 使用者：App.vue、评价/举报页面
 */
import { get } from './request'

// Mock 数据路径（开发环境使用）
const MOCK_BASE = '/static/mock'

/**
 * 获取应用 UI 配置
 * @returns {Promise<Object>} UI 配置对象
 */
export async function getAppUiConfig() {
  try {
    // 使用统一的 request 接口，会自动走 mock 拦截
    return await get('/api/config/app-ui')
  } catch (error) {
    console.warn('获取 UI 配置失败，使用默认配置', error)
    // 降级为默认配置
    return {
      colors: {
        primary: '#3cc51f',
        secondary: '#007aff'
      },
      typography: {
        base: '14px'
      }
    }
  }
}

/**
 * 获取评价标签配置
 * @returns {Promise<Array>} 评价标签数组
 */
export async function getReviewTags() {
  try {
    // 使用统一的 request 接口，会自动走 mock 拦截
    return await get('/api/config/review-tags')
  } catch (error) {
    console.warn('获取评价标签失败', error)
    return []
  }
}

/**
 * 获取举报原因配置
 * @param {string} targetType 目标类型（如 'product', 'user'）
 * @returns {Promise<Array>} 举报原因数组
 */
export async function getReportReasons(targetType) {
  try {
    // 使用统一的 request 接口，会自动走 mock 拦截
    const data = await get('/api/config/report-reasons', { targetType })
    // mock 数据返回的是完整对象，需要根据 targetType 提取
    return data[targetType] || []
  } catch (error) {
    console.warn('获取举报原因失败', error)
    return []
  }
}

/**
 * 获取首页区块配置
 * @returns {Promise<Array>} 首页区块配置数组
 * @description 返回首页所有区块的配置，包括背景图、文字内容等，后续由后台配置
 */
export async function getHomeBlocks() {
  try {
    // 使用统一的 request 接口，会自动走 mock 拦截
    // TODO: 后续对接真实接口 /api/home/blocks
    const data = await get('/api/home/blocks')
    return data || []
  } catch (error) {
    console.warn('获取首页区块配置失败，使用默认配置', error)
    // 降级为默认配置
    return []
  }
}