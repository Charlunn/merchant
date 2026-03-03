/**
 * 手动构建 multipart/form-data 请求体
 * 解决 uni.uploadFile 在某些后端框架下 Content-Type 包含 charset=utf-8 导致报错的问题
 */

/**
 * 将字符串转换为 Uint8Array
 */
function stringToUint8Array(str) {
  const arr = []
  for (let i = 0; i < str.length; i++) {
    arr.push(str.charCodeAt(i) & 0xff)
  }
  return new Uint8Array(arr)
}

/**
 * 手动上传文件
 * @param {Object} options
 * @param {string} options.url - 上传地址
 * @param {string} options.filePath - 文件路径
 * @param {string} options.name - 文件字段名
 * @param {Object} options.formData - 其他表单字段
 * @param {Object} options.header - 请求头
 * @returns {Promise}
 */
export function uploadFileManual(options) {
  return new Promise((resolve, reject) => {
    const fs = wx.getFileSystemManager()
    
    // 1. 读取文件内容
    fs.readFile({
      filePath: options.filePath,
      success: (res) => {
        const fileBuffer = res.data
        const boundary = '--------------------------' + Math.random().toString(36).substring(2)
        const boundaryBytes = stringToUint8Array(`\r\n--${boundary}\r\n`)
        const endBoundaryBytes = stringToUint8Array(`\r\n--${boundary}--\r\n`)
        
        let parts = []
        
        // 2. 构建普通字段部分
        if (options.formData) {
          for (const key in options.formData) {
            const value = options.formData[key]
            parts.push(boundaryBytes)
            parts.push(stringToUint8Array(`Content-Disposition: form-data; name="${key}"\r\n\r\n${value}`))
          }
        }
        
        // 3. 构建文件部分
        parts.push(boundaryBytes)
        // 注意：这里 filename 可以随便写，但 content-type 最好根据文件类型设置，或者 application/octet-stream
        parts.push(stringToUint8Array(`Content-Disposition: form-data; name="${options.name}"; filename="image.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`))
        
        // 4. 拼接文件二进制数据
        if (fileBuffer instanceof ArrayBuffer) {
           parts.push(new Uint8Array(fileBuffer))
        } else {
           // 如果是字符串（通常 readFile 返回 ArrayBuffer，但为了保险）
           parts.push(stringToUint8Array(fileBuffer))
        }
        
        // 5. 结束边界
        parts.push(endBoundaryBytes)
        
        // 6. 合并所有部分
        const totalLength = parts.reduce((acc, part) => acc + part.length, 0)
        const finalBuffer = new Uint8Array(totalLength)
        let offset = 0
        for (const part of parts) {
          finalBuffer.set(part, offset)
          offset += part.length
        }
        
        // 7. 发送请求
        // 注意：必须使用 wx.request 而不是 uni.request，因为 uni.request 对 data 为 ArrayBuffer 的处理可能有所不同
        wx.request({
          url: options.url,
          method: 'POST',
          data: finalBuffer.buffer,
          header: {
            ...options.header,
            'content-type': `multipart/form-data; boundary=${boundary}` // 关键：手动设置 boundary 且不带 charset
          },
          success: (response) => {
            // 解析返回的数据
            if (typeof response.data === 'string') {
               try {
                 response.data = JSON.parse(response.data)
               } catch (e) {}
            }
            resolve(response)
          },
          fail: (err) => {
            reject(err)
          }
        })
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}
