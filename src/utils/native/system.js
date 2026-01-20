/**
 * 系统能力封装
 * 职责：封装系统信息获取、平台检测等系统级 API
 * 使用者：适配层、业务代码
 */

/**
 * 获取系统信息
 * @returns {Promise<Object>} 系统信息对象
 */
export function getSystemInfo() {
  return new Promise((resolve, reject) => {
    try {
      // #ifdef H5
      const info = {
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        screenWidth: window.screen.width,
        screenHeight: window.screen.height,
        pixelRatio: window.devicePixelRatio || 2,
        platform: 'h5',
        system: navigator.platform,
        statusBarHeight: 0,
        safeArea: null
      }
      resolve(info)
      // #endif
      
      // #ifndef H5
      const info = uni.getSystemInfoSync()
      resolve(info)
      // #endif
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * 判断是否为 H5 环境
 * @returns {Promise<boolean>}
 */
export async function isH5() {
  // #ifdef H5
  return Promise.resolve(true)
  // #endif
  // #ifndef H5
  return Promise.resolve(false)
  // #endif
}

/**
 * 判断是否为微信小程序环境
 * @returns {Promise<boolean>}
 */
export async function isWeixinMP() {
  // #ifdef MP-WEIXIN
  return Promise.resolve(true)
  // #endif
  // #ifndef MP-WEIXIN
  return Promise.resolve(false)
  // #endif
}
