/**
 * 设备信息读取工具
 * 职责：封装 uni.getSystemInfoSync，提供统一的设备信息读取接口
 * 使用者：adapt/index.js
 */
import { getSystemInfo } from '@/utils/native/system'

/**
 * 读取设备信息
 * @returns {Promise<Object>} 设备信息对象
 */
export async function readDeviceInfo() {
  try {
    const systemInfo = await getSystemInfo()
    return {
      windowWidth: systemInfo.windowWidth || 375,
      windowHeight: systemInfo.windowHeight || 667,
      screenWidth: systemInfo.screenWidth || 375,
      screenHeight: systemInfo.screenHeight || 667,
      pixelRatio: systemInfo.pixelRatio || 2,
      platform: systemInfo.platform || '',
      system: systemInfo.system || '',
      statusBarHeight: systemInfo.statusBarHeight || 0,
      safeArea: systemInfo.safeArea || null
    }
  } catch (error) {
    console.warn('读取设备信息失败，使用默认值', error)
    return {
      windowWidth: 375,
      windowHeight: 667,
      screenWidth: 375,
      screenHeight: 667,
      pixelRatio: 2,
      platform: '',
      system: '',
      statusBarHeight: 0,
      safeArea: null
    }
  }
}
