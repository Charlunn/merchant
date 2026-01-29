/**
 * 定位能力封装
 * 职责：封装获取位置信息的 API，统一处理权限和错误
 * 使用者：需要定位的业务代码
 */
import { ensurePermission } from './permission'

/**
 * 获取平台信息（用于日志输出）
 * @returns {Object} 平台信息
 */
function getPlatformInfo() {
  try {
    const systemInfo = uni.getSystemInfoSync()
    return {
      platform: systemInfo.platform,
      model: systemInfo.model,
      system: systemInfo.system,
      version: systemInfo.version,
      SDKVersion: systemInfo.SDKVersion,
      // #ifdef MP-WEIXIN
      environment: systemInfo.environment || 'unknown',
      // #endif
      // 判断是否开发者工具
      isDevTools: systemInfo.platform === 'devtools' || 
                  (systemInfo.brand && systemInfo.brand.includes('devtools'))
    }
  } catch (e) {
    return { platform: 'unknown', error: e.message }
  }
}

/**
 * 安全获取位置信息（增强版，区分失败类型）
 * @param {Object} options 定位选项
 * @returns {Promise<Object>} 位置信息 { latitude, longitude, ... }
 * @throws {Error} 失败时抛出错误，error.kind = 'location'
 */
export async function getLocationSafe(options = {}) {
  const platformInfo = getPlatformInfo()
  const logPrefix = '[getLocationSafe]'
  
  try {
    // #ifdef MP-WEIXIN
    // 小程序环境需要先申请权限
    try {
      const authRes = await uni.getSetting()
      const authSetting = authRes.authSetting || {}
      
      if (authSetting['scope.userLocation'] === false) {
        // 已拒绝，引导用户去设置
        const err = new Error('用户已拒绝定位权限，请前往设置开启')
        err.kind = 'location'
        err.errMsg = 'auth deny'
        err.platformInfo = platformInfo
        console.error(`${logPrefix} 权限被拒绝`, err)
        throw err
      } else if (authSetting['scope.userLocation'] === undefined) {
        // 未询问过，主动授权
        try {
          await uni.authorize({ scope: 'scope.userLocation' })
          console.log(`${logPrefix} 授权成功`, platformInfo)
        } catch (authErr) {
          const err = new Error('定位权限申请失败，请前往设置开启')
          err.kind = 'location'
          err.errMsg = authErr.errMsg || 'authorize fail'
          err.platformInfo = platformInfo
          console.error(`${logPrefix} 授权失败`, err)
          throw err
        }
      } else {
        console.log(`${logPrefix} 已授权`, platformInfo)
      }
    } catch (permErr) {
      if (permErr.kind === 'location') {
        throw permErr
      }
      // 其他权限错误
      const err = new Error('定位权限检查失败')
      err.kind = 'location'
      err.errMsg = permErr.message || 'permission check fail'
      err.platformInfo = platformInfo
      console.error(`${logPrefix} 权限检查失败`, err)
      throw err
    }
    // #endif
    
    return new Promise((resolve, reject) => {
      uni.getLocation({
        type: 'gcj02', // 国测局坐标
        altitude: options.altitude || false,
        isHighAccuracy: true,
        highAccuracyExpireTime: 3000,
        success: (res) => {
          const location = {
            latitude: res.latitude,
            longitude: res.longitude,
            speed: res.speed,
            accuracy: res.accuracy,
            altitude: res.altitude,
            verticalAccuracy: res.verticalAccuracy,
            horizontalAccuracy: res.horizontalAccuracy
          }
          console.log(`${logPrefix} 定位成功`, { location, platformInfo })
          resolve(location)
        },
        fail: (err) => {
          const errMsg = err.errMsg || 'unknown error'
          let errorMessage = '定位失败'
          let kind = 'location'
          
          // 区分错误类型
          if (errMsg.includes('auth') || errMsg.includes('deny') || errMsg.includes('authorize')) {
            errorMessage = '定位权限被拒绝，请前往设置开启'
            kind = 'location'
          } else if (errMsg.includes('timeout')) {
            errorMessage = '定位超时，请检查网络或稍后重试'
            kind = 'location'
          } else {
            errorMessage = '定位失败，请检查系统定位服务'
            kind = 'location'
          }
          
          const error = new Error(errorMessage)
          error.kind = kind
          error.errMsg = errMsg
          error.platformInfo = platformInfo
          error.originalError = err
          
          console.error(`${logPrefix} 定位失败`, {
            kind,
            errMsg,
            platformInfo,
            error
          })
          
          reject(error)
        }
      })
    })
  } catch (error) {
    // 如果已经有 kind，直接抛出
    if (error.kind) {
      throw error
    }
    // 其他错误包装
    const wrappedError = new Error(error.message || '定位失败')
    wrappedError.kind = 'location'
    wrappedError.errMsg = error.message || 'unknown'
    wrappedError.platformInfo = platformInfo
    wrappedError.originalError = error
    console.error(`${logPrefix} 定位异常`, wrappedError)
    throw wrappedError
  }
}

/**
 * 安全逆地理编码（增强版，区分失败类型）
 * @param {number} lat 纬度
 * @param {number} lng 经度
 * @returns {Promise<Object>} { province, city, district, formatted }
 * @throws {Error} 失败时抛出错误，error.kind = 'geocode'
 */
export async function reverseGeocodeSafe(lat, lng) {
  const platformInfo = getPlatformInfo()
  const logPrefix = '[reverseGeocodeSafe]'
  
  try {
    // 静态导入 geocoding service（避免动态导入导致 is not a function）
    const geocodingModule = await import('@/services/geocoding')
    const reverseGeocode = geocodingModule.reverseGeocode
    
    if (typeof reverseGeocode !== 'function') {
      throw new Error('reverseGeocode is not a function')
    }
    
    console.log(`${logPrefix} 开始逆地理编码`, { lat, lng, platformInfo })
    
    const result = await reverseGeocode(lat, lng)
    
    console.log(`${logPrefix} 逆地理编码成功`, { result, platformInfo })
    
    return result
  } catch (error) {
    const errMsg = error.message || error.errMsg || 'unknown error'
    let errorMessage = '逆地理编码失败'
    let kind = 'geocode'
    
    // 检查是否是 reverseGeocode 不存在
    if (errMsg.includes('reverseGeocode is not a function') || errMsg.includes('is not a function')) {
      // 兜底方案：返回基本格式，不抛出错误
      console.warn(`${logPrefix} reverseGeocode 不可用，使用兜底方案`, error)
      return {
        province: '',
        city: '',
        district: '',
        address: `定位成功（${lat.toFixed(6)},${lng.toFixed(6)}）`,
        formatted: `定位成功（${lat.toFixed(6)},${lng.toFixed(6)}）`
      }
    }
    
    // 检查是否是域名配置问题（mp-weixin）
    // #ifdef MP-WEIXIN
    if (error.isDomainError || 
        errMsg.includes('url not in domain list') || 
        errMsg.includes('request:fail') ||
        errMsg.includes('不在以下 request 合法域名列表中')) {
      errorMessage = '请前往微信公众平台配置 request 合法域名（开发管理 -> 开发设置 -> 服务器域名）'
      kind = 'geocode'
    }
    // #endif
    
    // 检查是否是 key 问题
    if (errMsg.includes('key') || errMsg.includes('KEY') || errMsg.includes('密钥')) {
      errorMessage = '地图服务 Key 配置错误，请检查配置'
      kind = 'geocode'
    }
    
    // 检查是否是网络问题
    if (errMsg.includes('timeout') || errMsg.includes('network') || errMsg.includes('网络')) {
      errorMessage = '网络请求失败，请检查网络连接'
      kind = 'geocode'
    }
    
    // 检查响应状态
    let statusCode = null
    let responseBody = null
    if (error.response) {
      statusCode = error.response.status || error.response.statusCode
      responseBody = typeof error.response.data === 'string' 
        ? error.response.data.substring(0, 200) 
        : JSON.stringify(error.response.data || {}).substring(0, 200)
    }
    
    const wrappedError = new Error(errorMessage)
    wrappedError.kind = kind
    wrappedError.errMsg = errMsg
    wrappedError.platformInfo = platformInfo
    wrappedError.statusCode = statusCode
    wrappedError.responseBody = responseBody
    wrappedError.originalError = error
    
    console.error(`${logPrefix} 逆地理编码失败`, {
      kind,
      errMsg,
      statusCode,
      responseBody,
      platformInfo,
      error: wrappedError
    })
    
    throw wrappedError
  }
}
