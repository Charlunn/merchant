/**
 * 商家入驻服务
 * 职责：提供商家入驻相关的 API 接口
 */
import { post, put } from './request'
import { chooseImageSafe, uploadFileSafe } from '@/utils/native/upload'
import { getEnvConfig } from '@/config/env'
import { useAuthStore } from '@/store/auth'

const envConfig = getEnvConfig()
const BASE_URL = envConfig.baseURL || ''

/**
 * 上传图片（商家入驻用）
 * @param {string} filePath 图片本地路径
 * @param {string} type 图片类型：'license' | 'idCardFront' | 'idCardBack'
 * @param {Function} onProgress 上传进度回调 (progress) => void，progress 为 0-100 的数值
 * @returns {Promise<{url: string}>} 上传后的图片 URL
 */
export async function uploadMerchantImage(filePath, type, onProgress) {
  const authStore = useAuthStore()
  
  // 构建上传 URL
  const uploadUrl = BASE_URL + '/api/merchant/upload-image'
  
  // 构建请求头（包含 token）
  const header = {}
  if (authStore.token) {
    header['Authorization'] = `Bearer ${authStore.token}`
  }
  
  // 构建 formData
  const formData = {
    type: type // 'license' | 'idCardFront' | 'idCardBack'
  }
  
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: uploadUrl,
      filePath: filePath,
      name: 'file',
      formData: formData,
      header: header,
      progress: (progressEvent) => {
        // 计算上传进度百分比
        if (onProgress && progressEvent.total > 0) {
          const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100)
          onProgress(percent)
        }
      },
      success: (res) => {
        try {
          const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
          if (data.code === 200 || data.success) {
            resolve({
              url: data.data?.url || data.url || filePath
            })
          } else {
            reject(new Error(data.message || '上传失败'))
          }
        } catch (e) {
          // 如果解析失败，可能是 mock 模式或返回格式不同
          if (envConfig.mock) {
            // mock 模式下直接返回本地路径
            resolve({ url: filePath })
          } else {
            reject(new Error('服务器响应格式错误'))
          }
        }
      },
      fail: (err) => {
        // 如果是 mock 模式，直接返回本地路径
        if (envConfig.mock) {
          console.log('[mock] 上传图片，返回本地路径:', filePath)
          resolve({ url: filePath })
        } else {
          reject(new Error(err.errMsg || '上传失败'))
        }
      },
      complete: () => {
        // 上传完成（无论成功或失败）
        if (onProgress) {
          onProgress(0) // 重置进度
        }
      }
    })
  })
}

/**
 * 提交商家入驻申请
 * @param {Object} data 入驻数据
 * @returns {Promise<Object>} 提交结果
 */
export async function submitMerchantEntry(data) {
  return post('/api/merchant/entry', data)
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
