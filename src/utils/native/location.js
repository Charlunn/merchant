/**
 * 定位能力封装
 * 职责：封装获取位置信息的 API，统一处理权限和错误
 * 使用者：需要定位的业务代码
 */
import { ensurePermission } from './permission'

/**
 * 安全获取位置信息
 * @param {Object} options 定位选项
 * @returns {Promise<Object|null>} 位置信息或 null（失败时）
 */
export async function getLocationSafe(options = {}) {
  try {
    // #ifdef MP-WEIXIN
    // 小程序环境需要先申请权限
    await ensurePermission('scope.userLocation')
    // #endif
    
    return new Promise((resolve, reject) => {
      uni.getLocation({
        type: 'gcj02', // 国测局坐标
        altitude: options.altitude || false,
        success: (res) => {
          resolve({
            latitude: res.latitude,
            longitude: res.longitude,
            speed: res.speed,
            accuracy: res.accuracy,
            altitude: res.altitude,
            verticalAccuracy: res.verticalAccuracy,
            horizontalAccuracy: res.horizontalAccuracy
          })
        },
        fail: (err) => {
          console.error('获取位置失败', err)
          // 返回 null 而不是 reject，便于业务层处理
          resolve(null)
        }
      })
    })
  } catch (error) {
    console.error('定位权限申请失败', error)
    return null
  }
}
