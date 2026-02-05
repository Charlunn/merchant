/**
 * 认证服务
 * 职责：提供登录、注册、登出等认证相关 API
 * 使用者：登录页面、认证相关业务
 */
import { post, get } from './request'

/**
 * 登录
 * @param {Object} params 登录参数
 * @returns {Promise<Object>} 登录结果（包含 token、userInfo）
 */
export function login(params) {
  return post('/api/auth/login', params)
}

/**
 * 注册
 * @param {Object} params 注册参数
 * @returns {Promise<Object>} 注册结果
 */
export function register(params) {
  return post('/api/auth/register', params)
}

/**
 * 登出
 * @returns {Promise}
 */
export function logout() {
  return post('/api/auth/logout')
}

/**
 * 获取当前用户信息
 * @returns {Promise<Object>} 用户信息
 */
export function getCurrentUser() {
  return get('/api/auth/me')
}

/**
 * 微信小程序登录（旧版：query 参数，保留兼容）
 * @param {Object} params 登录参数 { code, encryptedData?, iv? }
 * @returns {Promise<Object>} 登录结果 { code, msg, data: { openid, unionid, token? } }
 * @deprecated 推荐使用 wxMiniLoginBody（JSON body 传参）
 */
export function wxMiniLogin(params) {
  const { code, encryptedData, iv } = params

  // 根据文档示例，使用 query 参数形式：POST /api/wxlogin?code=...&encryptedData=...&iv=...
  // 手动构建 query 字符串（兼容性更好）
  // 排错期间：支持 code-only 模式（不传 encryptedData/iv）
  const encodeParam = (value) => {
    if (!value) return ''
    return encodeURIComponent(String(value))
  }

  const queryParams = [`code=${encodeParam(code)}`]

  // encryptedData 和 iv 可选（code-only 模式时不传）
  if (encryptedData) {
    queryParams.push(`encryptedData=${encodeParam(encryptedData)}`)
  }
  if (iv) {
    queryParams.push(`iv=${encodeParam(iv)}`)
  }

  // 拼接 URL
  const url = `/api/wxlogin?${queryParams.join('&')}`

  // 排错期间日志：仅 DEV 环境打印登录接口调用
  if (import.meta.env.DEV) {
    console.log(`[login] calling wxMiniLogin url=${url}`)
  }

  // 发送 POST 请求（虽然参数在 query，但方法仍然是 POST）
  return post(url, {})
}

/**
 * 微信小程序登录（JSON body）
 * @param {Object} body 登录参数 { code, phoneEncryptedData, phoneIv }
 *   - code: uni.login 的 code（必填）
 *   - phoneEncryptedData: getPhoneNumber 返回的 encryptedData（必填）
 *   - phoneIv: getPhoneNumber 返回的 iv（必填）
 * @returns {Promise<Object>} 登录结果 { code, msg, data: { openid, unionid, phone?, token } }
 */
export function wxMiniLoginBody(body) {
  // POST /api/wxlogin，使用 JSON body
  // request.js 的 post 方法已默认设置 Content-Type: application/json
  if (import.meta.env.DEV) {
    console.log(`[login] calling wxMiniLoginBody with body:`, {
      code: body.code ? body.code.substring(0, 10) + '...' : 'none',
      phoneEncryptedData: body.phoneEncryptedData ? `length=${body.phoneEncryptedData.length}` : 'none',
      phoneIv: body.phoneIv ? `length=${body.phoneIv.length}` : 'none',
    })
  }

  return post('/api/wxlogin', body)
}

/**
 * 解析微信登录响应数据
 * @param {Object} resp 登录响应 { code, msg, data: { frontUser, loginVo } }
 * @returns {Object} { token, userInfo }
 */
export function parseWxLoginResp(resp) {
  const root = resp?.data || {}
  const fu = root.frontUser || {}
  const lv = root.loginVo || {}
  return {
    token: lv.access_token || '',
    userInfo: {
      avatar: fu.avatar || '',
      nickName: fu.nickName || '',
      userId: fu.userId || '',
      phone: fu.phonenumber || '',
      openid: fu.openId || '',
      unionid: fu.unionId || '',
      userName: fu.userName || '',
      status: fu.status || '', // 保存 status 字段（可能是字符串 "0" 或数字 0）
      // 保存完整的 frontUser 对象，以便后续使用其他字段
      ...fu
    }
  }
}