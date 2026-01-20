/**
 * 平台标记计算工具
 * 职责：检测运行平台，生成平台相关的 CSS class
 * 使用者：adapt/index.js
 */
import { isH5, isWeixinMP } from '@/utils/native/system'

/**
 * 计算平台标记
 * @returns {Promise<Object>} { rootClass, platform }
 */
export async function computePlatformFlags() {
  const h5 = await isH5()
  const weixinMP = await isWeixinMP()
  
  const platform = {
    isH5: h5,
    isWeixinMP: weixinMP,
    isIOS: false,
    isAndroid: false
  }
  
  // #ifdef APP-PLUS
  const systemInfo = uni.getSystemInfoSync()
  platform.isIOS = systemInfo.platform === 'ios'
  platform.isAndroid = systemInfo.platform === 'android'
  // #endif
  
  // #ifdef H5
  const ua = navigator.userAgent.toLowerCase()
  platform.isIOS = /iphone|ipad|ipod/.test(ua)
  platform.isAndroid = /android/.test(ua)
  // #endif
  
  // #ifdef MP-WEIXIN
  const systemInfo = uni.getSystemInfoSync()
  platform.isIOS = systemInfo.system.toLowerCase().includes('ios')
  platform.isAndroid = systemInfo.system.toLowerCase().includes('android')
  // #endif
  
  // 生成根元素 class
  const classes = []
  if (platform.isIOS) classes.push('is-ios')
  if (platform.isAndroid) classes.push('is-android')
  if (platform.isH5) classes.push('is-h5')
  if (platform.isWeixinMP) classes.push('is-weixin-mp')
  
  return {
    rootClass: classes.join(' '),
    platform
  }
}
