/**
 * 上传能力封装
 * 职责：封装图片选择、文件上传等 API
 * 使用者：需要上传功能的业务代码
 */

/**
 * 安全选择图片
 * @param {Object} options 选项
 * @param {number} options.count 最大选择数量
 * @param {string} options.sizeType 图片尺寸类型
 * @param {string} options.sourceType 图片来源
 * @returns {Promise<Array>} 图片路径数组
 */
export function chooseImageSafe(options = {}) {
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count: options.count || 9,
      sizeType: options.sizeType || ['original', 'compressed'],
      sourceType: options.sourceType || ['album', 'camera'],
      success: (res) => {
        resolve(res.tempFilePaths)
      },
      fail: reject
    })
  })
}

/**
 * 安全上传文件
 * @param {Object} options 上传选项
 * @param {string} options.url 上传地址
 * @param {string} options.filePath 文件路径
 * @param {string} options.name 文件对应的 key
 * @param {Object} options.formData 额外的 form data
 * @param {Object} options.header 请求头
 * @returns {Promise<Object>} 上传结果
 */
export function uploadFileSafe(options) {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: options.url,
      filePath: options.filePath,
      name: options.name || 'file',
      formData: options.formData || {},
      header: options.header || {},
      success: (res) => {
        try {
          const data = JSON.parse(res.data)
          resolve(data)
        } catch (e) {
          resolve(res.data)
        }
      },
      fail: reject
    })
  })
}
