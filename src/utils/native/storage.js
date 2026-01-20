/**
 * 存储能力封装（带 TTL 支持）
 * 职责：封装本地存储 API，支持 TTL（过期时间）
 * 使用者：需要本地缓存的业务代码
 */

const STORAGE_PREFIX = 'lease_app_'

/**
 * 带 TTL 的设置存储
 * @param {string} key 存储键
 * @param {*} value 存储值
 * @param {number} ttl 过期时间（毫秒）
 */
export function setWithTTL(key, value, ttl) {
  return new Promise((resolve, reject) => {
    const fullKey = STORAGE_PREFIX + key
    const expiresAt = Date.now() + ttl
    const data = {
      value: value,
      expiresAt: expiresAt
    }
    
    try {
      // #ifdef H5
      localStorage.setItem(fullKey, JSON.stringify(data))
      resolve()
      // #endif
      
      // #ifndef H5
      uni.setStorageSync(fullKey, data)
      resolve()
      // #endif
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * 带 TTL 的获取存储
 * @param {string} key 存储键
 * @returns {Promise<*>} 存储值（如果过期则返回 null）
 */
export function getWithTTL(key) {
  return new Promise((resolve) => {
    const fullKey = STORAGE_PREFIX + key
    
    try {
      let data
      // #ifdef H5
      const stored = localStorage.getItem(fullKey)
      data = stored ? JSON.parse(stored) : null
      // #endif
      
      // #ifndef H5
      data = uni.getStorageSync(fullKey)
      // #endif
      
      if (!data) {
        resolve(null)
        return
      }
      
      // 检查是否过期
      if (data.expiresAt && Date.now() > data.expiresAt) {
        // 已过期，删除并返回 null
        remove(key)
        resolve(null)
        return
      }
      
      resolve(data.value)
    } catch (error) {
      console.warn('读取存储失败', error)
      resolve(null)
    }
  })
}

/**
 * 删除存储
 * @param {string} key 存储键
 */
export function remove(key) {
  const fullKey = STORAGE_PREFIX + key
  try {
    // #ifdef H5
    localStorage.removeItem(fullKey)
    // #endif
    
    // #ifndef H5
    uni.removeStorageSync(fullKey)
    // #endif
  } catch (error) {
    console.warn('删除存储失败', error)
  }
}
