/**
 * 缓存工具（内存缓存）
 * 职责：提供内存缓存功能，用于临时数据缓存
 * 使用者：业务代码、API 服务
 */
const cache = new Map()

/**
 * 设置缓存
 * @param {string} key 缓存键
 * @param {*} value 缓存值
 * @param {number} ttl 过期时间（毫秒）
 */
export function setCache(key, value, ttl = 0) {
  const item = {
    value,
    expiresAt: ttl > 0 ? Date.now() + ttl : null
  }
  cache.set(key, item)
}

/**
 * 获取缓存
 * @param {string} key 缓存键
 * @returns {*} 缓存值（过期返回 undefined）
 */
export function getCache(key) {
  const item = cache.get(key)
  if (!item) {
    return undefined
  }
  
  if (item.expiresAt && Date.now() > item.expiresAt) {
    cache.delete(key)
    return undefined
  }
  
  return item.value
}

/**
 * 删除缓存
 * @param {string} key 缓存键
 */
export function removeCache(key) {
  cache.delete(key)
}

/**
 * 清空所有缓存
 */
export function clearCache() {
  cache.clear()
}
