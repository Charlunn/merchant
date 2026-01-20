/**
 * 扫码能力封装
 * 职责：封装扫码 API，统一返回格式
 * 使用者：需要扫码的业务代码
 */

/**
 * 安全扫码
 * @param {Object} options 扫码选项
 * @returns {Promise<Object>} { raw: 原始数据, type: 类型, parsed: 解析后的对象 }
 */
export function scanCodeSafe(options = {}) {
  return new Promise((resolve, reject) => {
    // #ifdef H5
    // H5 环境不支持扫码，提示用户
    uni.showToast({
      title: 'H5 环境不支持扫码，请使用小程序或 APP',
      icon: 'none',
      duration: 2000
    })
    reject(new Error('H5 环境不支持扫码'))
    // #endif
    
    // #ifndef H5
    uni.scanCode({
      scanType: options.scanType || ['barCode', 'qrCode'],
      onlyFromCamera: options.onlyFromCamera || false,
      success: (res) => {
        const result = {
          raw: res.result,
          type: res.scanType || 'unknown',
          parsed: parseScanResult(res.result)
        }
        resolve(result)
      },
      fail: (err) => {
        reject(err)
      }
    })
    // #endif
  })
}

/**
 * 解析扫码结果
 * @param {string} result 原始扫码结果
 * @returns {Object} 解析后的对象
 */
function parseScanResult(result) {
  const parsed = {}
  
  if (!result) {
    return parsed
  }
  
  // 解析 URL 参数格式：id=123 或 url=https://...
  if (result.includes('=')) {
    const params = result.split('&')
    params.forEach(param => {
      const [key, value] = param.split('=')
      if (key && value) {
        parsed[key] = decodeURIComponent(value)
      }
    })
  }
  
  // 如果是 URL，也记录
  if (result.startsWith('http://') || result.startsWith('https://')) {
    parsed.url = result
  }
  
  return parsed
}
