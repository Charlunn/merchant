/**
 * 图片上传服务
 * 职责：提供图片上传到 OSS 的通用接口
 * 使用者：需要上传图片的业务页面
 */
import { getEnvConfig } from '@/config/env'
import { useAuthStore } from '@/store/auth'

const envConfig = getEnvConfig()
const BASE_URL = envConfig.baseURL || ''

/**
 * 上传图片到 OSS
 * @param {string} filePath 图片本地路径
 * @returns {Promise<{url: string}>} 上传后的图片 URL
 */
export async function uploadImageToOss(filePath) {
    const authStore = useAuthStore()

    // 构建上传 URL
    const uploadUrl = BASE_URL + '/system/oss/upload'

    // 构建请求头（包含 token）
    const header = {}
    if (authStore.token) {
        header['Authorization'] = `Bearer ${authStore.token}`
    }

    return new Promise((resolve, reject) => {
        uni.uploadFile({
            url: uploadUrl,
            filePath: filePath,
            name: 'file',
            header: header,
            success: (res) => {
                try {
                    const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
                    if (data.code === 200 || data.success) {
                        // 尝试多种可能的 URL 路径
                        const url = data.data?.url || data.data?.data?.url || data.url || data.data || filePath
                        resolve({ url })
                    } else {
                        reject(new Error(data.msg || data.message || '上传失败'))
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
            }
        })
    })
}
