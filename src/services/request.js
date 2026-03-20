/**
 * 请求封装
 * 职责：封装 uni.request，提供统一的请求接口、错误处理、token 注入
 * 使用者：所有 API 服务
 */
import { useAuthStore } from '@/store/auth'
import { getEnvConfig } from '@/config/env'
import { logEnvOnce } from '@/utils/logger'
import { mockDelay } from '@/utils/mock'
import { getMockData } from '@/mock/index'
import { DATA_MODE } from '@/config/dataMode'

// 获取环境配置
const envConfig = getEnvConfig()
const BASE_URL = envConfig.baseURL || ''
let lastAuthPromptAt = 0

// 开发环境打印一次环境配置（便于确认当前使用的 baseURL）
logEnvOnce(envConfig)

/**
 * 请求封装
 * @param {Object} options 请求选项
 * @returns {Promise} 请求 Promise
 */
export function request(options) {
  return new Promise(async (resolve, reject) => {
    // 如果启用 mock 模式，拦截请求并返回 mock 数据
    if (envConfig.mock) {
      // 从编译期静态导入的 mock 映射中获取数据
      const mockData = getMockData(options.url)

      if (mockData) {
        try {
          // 模拟网络延迟
          await mockDelay(300)
          console.log(`[mock] 命中: ${options.url}`, mockData)
          resolve(mockData)
          return
        } catch (error) {
          console.warn(`[mock] 处理 mock 数据失败: ${options.url}`, error)
          // mock 失败时返回空结构，不抛错影响页面
          resolve({})
          return
        }
      } else {
        console.warn(`[mock] 未找到 ${options.url} 的 mock 映射，返回空结构`)
        // 未命中时返回空结构，不抛错影响页面
        resolve({})
        return
      }
    }

    const authStore = useAuthStore()
    const requestPath = String(options.url || '')
    const isMerchantPath = /(^|https?:\/\/[^/]+)\/merchant\//i.test(requestPath)
    const isAuthFreePath = /\/merchant\/(login|register|wxlogin)(\/|$)/i.test(requestPath)

    // 未登录时直接拦截受保护接口，避免无效请求打到后端。
    if (isMerchantPath && !isAuthFreePath && !authStore.token) {
      const err = new Error('请先登录')
      err.code = 'UNAUTHORIZED'
      err.statusCode = 401

      const now = Date.now()
      if (now - lastAuthPromptAt > 1500) {
        lastAuthPromptAt = now
        try {
          uni.$emit && uni.$emit('AUTH_ERROR', err)
        } catch (e) {}
      }

      reject(err)
      return
    }

    // 构建完整 URL
    let url = options.url
    if (url.startsWith('http')) {
      // 完整 URL，直接使用
      url = options.url
    } else {
      // 相对路径，拼接 baseURL
      if (!BASE_URL) {
        // mock 模式下 baseURL 为空是正常的，已在上面处理
        if (!envConfig.mock) {
          console.warn('[request] baseURL 未配置，可能导致请求失败。当前平台:', envConfig.platform, '环境:', envConfig.isDev ? '开发' : '生产')
        }
      }
      url = BASE_URL + options.url
    }

    // 构建请求头
    const header = {
      'Content-Type': 'application/json',
      ...options.header
    }

    // 添加 token
    if (authStore.token) {
      header['Authorization'] = `Bearer ${authStore.token}`
    }

    // 排错期间日志：仅 DEV 环境打印请求详情
    if (import.meta.env.DEV) {
      console.log(`[request] env.mock=${envConfig.mock} dataMode=${DATA_MODE}`)
      console.log(`[request] platform=${envConfig.platform} baseURL=${BASE_URL}`)
      console.log(`[request] -> ${options.method || 'GET'} ${url}`)
    }

    // 追踪 /goods/category/list 的调用栈
    if (url.includes('/goods/category/list')) {
      console.log('[TRACE] /goods/category/list called from:', new Error().stack)
    }

    // 读取并打印调用来源标记（如果存在）
    const requestData = options.data || {}
    const trace = requestData.__trace
    if (trace) {
      console.log('[TRACE_TAG]', url, trace)
      delete requestData.__trace
    }

    uni.request({
      url,
      method: options.method || 'GET',
      data: requestData,
      header,
      success: (res) => {
        // 排错期间日志：仅 DEV 环境打印响应详情
        if (import.meta.env.DEV) {
          console.log(`[request] <- statusCode=${res.statusCode} res.data.code=${res.data?.code || 'N/A'}`)
        }

        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else if (res.statusCode === 401) {
          // token 过期：清理登录态（保留）
          authStore.logout()

          // 抛结构化错误（给上层统一处理）
          const err = new Error('登录已过期')
          err.code = 'UNAUTHORIZED'
          err.statusCode = 401

          // 通知上层（不属于 UI 操作，只是事件）
          // 如果你担心 uni.$emit 不可用：保留 try/catch，不影响主流程
          try {
            uni.$emit && uni.$emit('AUTH_ERROR', err)
          } catch (e) { }

          reject(err)
        } else {
          reject(new Error(res.data?.msg || res.data?.message || '请求失败'))
        }
      },
      fail: (err) => {
        // 排错期间日志：仅 DEV 环境打印 fail 详情
        if (import.meta.env.DEV) {
          console.error(`[request] fail errMsg=${err.errMsg || err.message || 'unknown'} url=${url}`)
        }

        // 保留原始错误信息，特别是域名配置错误
        const error = new Error(err.errMsg || err.message || '请求失败')
        error.errMsg = err.errMsg || err.message || 'unknown error'
        error.originalError = err
        // 检查是否是域名配置问题
        if (err.errMsg && (
          err.errMsg.includes('url not in domain list') ||
          err.errMsg.includes('不在以下 request 合法域名列表中') ||
          err.errMsg.includes('request:fail')
        )) {
          error.isDomainError = true
        }
        reject(error)
      }
    })
  })
}

/**
 * GET 请求
 */
export function get(url, params = {}, options = {}) {
  return request({
    url,
    method: 'GET',
    data: params,
    ...options
  })
}

/**
 * POST 请求
 */
export function post(url, data = {}, options = {}) {
  return request({
    url,
    method: 'POST',
    data,
    ...options
  })
}

/**
 * PUT 请求
 */
export function put(url, data = {}, options = {}) {
  return request({
    url,
    method: 'PUT',
    data,
    ...options
  })
}

/**
 * DELETE 请求
 */
export function del(url, params = {}, options = {}) {
  return request({
    url,
    method: 'DELETE',
    data: params,
    ...options
  })
}

/**
 * 获取基础 URL
 */
export function getBaseUrl() {
  return BASE_URL
}

/**
 * 上传文件
 * @param {string} url 上传地址
 * @param {string} filePath 文件路径
 * @param {Object} options 其他选项 { name, formData, header, onProgress }
 */
export function upload(url, filePath, options = {}) {
  return new Promise((resolve, reject) => {
    const authStore = useAuthStore()
    
    // 构建完整 URL
    let fullUrl = url
    if (!fullUrl.startsWith('http')) {
      if (!BASE_URL) {
        if (!envConfig.mock) {
          console.warn('[upload] baseURL 未配置')
        }
      }
      fullUrl = BASE_URL + url
    }

    // 构建请求头
    const header = {
      ...options.header
    }
    
    // 强制清除 Content-Type 头
    if (header['Content-Type']) delete header['Content-Type']
    if (header['content-type']) delete header['content-type']

    // 上传鉴权双通道：Authorization + Cookie 同时带，兼容网关策略差异
    if (authStore.token) {
        header['Authorization'] = `Bearer ${authStore.token}`
        header['Cookie'] = `Authorization=${authStore.token}`
        header['Accept'] = '*/*'
    }

    // 打印调试信息
    console.log('[upload] url:', fullUrl)
    console.log('[upload] header:', header)
    console.log('[upload] filePath:', filePath)

    const uploadTask = uni.uploadFile({
      url: fullUrl,
      filePath: filePath,
      name: options.name || 'file',
      formData: options.formData || {},
      header: header,
      success: (res) => {
        try {
          // uni.uploadFile 返回的 data 是字符串，需要 parse
          const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(data)
          } else {
            reject(new Error(data?.msg || data?.message || '上传失败'))
          }
        } catch (e) {
          reject(new Error('解析响应失败'))
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '上传失败'))
      }
    })

    // 监听进度
    if (options.onProgress) {
      uploadTask.onProgressUpdate((res) => {
        options.onProgress(res)
      })
    }
  })
}
