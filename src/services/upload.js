/**
 * 图片上传服务
 * 职责：提供图片上传到 OSS 的通用接口
 * 使用者：需要上传图片的业务页面
 */
import { upload } from './request'

/**
 * 上传图片到 OSS
 * @param {string} filePath 图片本地路径
 * @returns {Promise<{url: string}>} 上传后的图片 URL
 */
export async function uploadImageToOss(filePath) {
    // 使用 request.js 中的通用 upload 方法
    return upload('/file/upload', filePath)
        .then(res => {
            if (res.code === 200) {
                const url = res.data?.url
                if (url) {
                    return { url }
                }
                throw new Error('上传成功但未返回图片URL')
            }
            throw new Error(res.msg || '上传失败')
        })
}
