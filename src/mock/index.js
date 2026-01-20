/**
 * Mock 数据映射模块
 * 职责：编译期静态导入所有 mock JSON 数据，提供 API 路径到数据的映射
 * 使用者：services/request.js（mock 模式时）
 * 
 * 说明：使用静态 import 导入 JSON，避免运行时网络请求，确保 H5 和 mp-weixin 都能正常工作
 */

// 静态导入所有 mock JSON 文件
import configAppUi from '../../mock/config.app-ui.json'
import configTagsReview from '../../mock/config.tags.review.json'
import configReasonsReport from '../../mock/config.reasons.report.json'
import homeBlocks from '../../mock/home.blocks.json'
import homeFeedPage1 from '../../mock/home.feed.page1.json'
import homeFeedPage2 from '../../mock/home.feed.page2.json'

/**
 * API 路径到 mock 数据的映射表
 * key: API 路径（去掉 baseURL，保留路径部分）
 * value: mock 数据对象
 */
export const mockMap = {
  // 配置相关
  '/api/config/app-ui': configAppUi,
  '/api/config/review-tags': configTagsReview,
  '/api/config/report-reasons': configReasonsReport,
  
  // 首页相关
  '/api/products/home-feed': homeFeedPage1,
  '/api/products': homeFeedPage1,
  
  // 首页区块配置（如果使用）
  '/api/home/blocks': homeBlocks,
}

/**
 * 获取 mock 数据
 * @param {string} url API 路径（可能包含查询参数）
 * @returns {Object|null} mock 数据，不存在则返回 null
 */
export function getMockData(url) {
  // 移除 baseURL 前缀，只保留路径部分
  let path = url
  if (path.includes('?')) {
    path = path.split('?')[0] // 移除查询参数
  }
  
  // 移除开头的斜杠（如果有）
  if (path.startsWith('/')) {
    // 已经是标准路径，直接使用
  } else {
    // 如果没有斜杠，添加一个
    path = '/' + path
  }
  
  // 直接匹配
  if (mockMap[path]) {
    return mockMap[path]
  }
  
  // 尝试匹配带参数的路径（如分页）
  for (const [apiPath, mockData] of Object.entries(mockMap)) {
    if (path.startsWith(apiPath)) {
      // 处理分页：/api/products/home-feed?page=2 -> homeFeedPage2
      if (url.includes('page=2')) {
        // 如果是 page2，返回 page2 的数据
        if (apiPath === '/api/products/home-feed' || apiPath === '/api/products') {
          return homeFeedPage2
        }
      }
      // 其他情况返回匹配到的数据
      return mockData
    }
  }
  
  return null
}

/**
 * 获取所有已支持的 mock API 路径列表（用于调试）
 * @returns {Array<string>} API 路径数组
 */
export function getMockKeys() {
  return Object.keys(mockMap)
}
