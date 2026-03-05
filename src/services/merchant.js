/**
 * 商家入驻服务
 * 职责：提供商家入驻相关的 API 接口
 */
import { post, upload } from './request'

/**
 * 上传图片（商家入驻用）
 * @param {string} filePath 图片本地路径
 * @param {string} type 图片类型：'license' | 'idCardFront' | 'idCardBack' (Generic upload ignores this, but kept for compatibility)
 * @param {Function} onProgress 上传进度回调 (progress) => void，progress 为 0-100 的数值
 * @returns {Promise<{url: string}>} 上传后的图片 URL
 */
export async function uploadMerchantImage(filePath, type, onProgress) {
  // 使用通用文件上传接口
  return upload('/file/upload', filePath, {
    onProgress: (res) => {
      if (onProgress && res.totalBytesExpectedToSend > 0) {
        const percent = Math.round((res.totalBytesSent / res.totalBytesExpectedToSend) * 100)
        onProgress(percent)
      }
    }
  }).then(res => {
    // 适配接口返回结构: { code: 200, data: { url: '...' } }
    if (res.code === 200 && res.data && res.data.url) {
      return { url: res.data.url }
    }
    throw new Error(res.msg || '上传失败')
  })
}

/**
 * 提交商家入驻申请
 * @param {Object} data 入驻数据
 * @returns {Promise<Object>} 提交结果
 */
export async function submitMerchantEntry(data) {
  return post('/merchant/settle/apply', data)
}

/**
 * 验证图片格式和大小
 * @param {string} filePath 图片路径
 * @returns {Promise<{valid: boolean, message?: string}>} 验证结果
 */
export async function validateImage(filePath) {
  return new Promise((resolve) => {
    // 获取文件信息
    uni.getFileInfo({
      filePath: filePath,
      success: (res) => {
        const fileSize = res.size
        const maxSize = 5 * 1024 * 1024 // 5MB
        
        // 检查文件大小
        if (fileSize > maxSize) {
          resolve({
            valid: false,
            message: '图片大小不能超过5MB'
          })
          return
        }
        
        // 检查文件扩展名
        const ext = filePath.toLowerCase().split('.').pop()
        const allowedExts = ['jpg', 'jpeg', 'png']
        if (!allowedExts.includes(ext)) {
          resolve({
            valid: false,
            message: '仅支持JPG、JPEG、PNG格式'
          })
          return
        }
        
        resolve({ valid: true })
      },
      fail: () => {
        resolve({
          valid: false,
          message: '无法读取文件信息'
        })
      }
    })
  })
}
