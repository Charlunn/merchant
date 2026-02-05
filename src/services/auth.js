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
 * 微信小程序登录（JSON body）
 * @param {import('./auth.types').WxPhoneLoginBody} body 登录参数 { code, phoneEncryptedData, phoneIv }
 *   - code: uni.login 的 code（必填）
 *   - phoneEncryptedData: getPhoneNumber 返回的 encryptedData（必填）
 *   - phoneIv: getPhoneNumber 返回的 iv（必填）
 * @returns {Promise<import('./auth.types').WxLoginResp>} 登录结果 { code, msg, data: { openid, unionid, phone?, token } }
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
 * 解析微信登录响应数据（增强兼容性，联调期抗变化）
 * @param {import('./auth.types').WxLoginResp} resp 登录响应 { code, msg, data: { frontUser, loginVo } }
 * @returns {import('./auth.types').ParsedWxLoginResult} { token, userInfo }
 */
export function parseWxLoginResp(resp) {
  const root = resp?.data || {}
  const lv = root.loginVo || {}

  // 4.1 token 取值优先级（取第一个非空字符串）
  let token = ''
  const tokenPaths = [
    lv.access_token,
    lv.accessToken,
    lv.token,
    root.token,
    resp.token,
    root.access_token,
    root.accessToken
  ]
  for (const t of tokenPaths) {
    if (t && typeof t === 'string' && t.length > 0) {
      token = t
      break
    }
  }

  // 4.2 user 源优先级
  const user = root.frontUser || root.user || root.userInfo || {}

  // 4.3 nickName 归一（只保留 nickName，唯一真相源）
  const unifiedNick = user.nickName || user.nickname || ''

  // 4.4 openid/unionid/phone 归一输出（写入统一字段）
  const openid = user.openId || user.openid || ''
  const unionid = user.unionId || user.unionid || ''
  const phone = user.phonenumber || user.phoneNumber || ''

  // 4.5 avatar 归一（避免 avatar/avatarUrl 混用）
  const avatar = user.avatar || user.avatarUrl || ''

  // 4.6 保留完整 user 对象，但确保归一字段覆盖同名字段
  return {
    token,
    userInfo: {
      // 先展开原 user 对象（保留所有字段）
      ...user,
      // 再覆盖归一字段（确保统一字段名）
      nickName: unifiedNick,
      openid,
      unionid,
      phone,
      avatar
    }
  }
}