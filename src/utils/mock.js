/**
 * Mock 数据工具
 * 职责：提供 mock 数据延迟模拟和工具函数
 * 使用者：services/request.js（mock 模式时）
 * 
 * 注意：mock 数据映射已迁移到 src/mock/index.js，使用编译期静态导入
 */

/**
 * 模拟网络延迟
 * @param {number} ms 延迟毫秒数
 * @returns {Promise}
 */
export function mockDelay(ms = 300) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
