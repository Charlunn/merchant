/**
 * 认证服务
 * 职责：提供登录、注册、退出、当前用户信息等接口封装
 */
import { post, get } from './request'

/**
 * 账号密码登录
 * @param {{username:string,password:string}} params
 */
export function login(params) {
  return post('/merchant/login', params)
}

/**
 * 注册
 */
export function register(params) {
  return post('/merchant/register', params)
}

/**
 * 退出登录（后端未实现时由调用方兜底清理本地状态）
 */
export function logout() {
  return post('/merchant/logout')
}

/**
 * 获取当前登录用户信息
 */
export function getCurrentUser() {
  return get('/merchant/profile')
}

/**
 * 微信手机号登录（沿用商家登录接口）
 * @param {import('./auth.types').WxPhoneLoginBody} body
 */
export function wxMiniLoginBody(body) {
  if (import.meta.env.DEV) {
    console.log('[login] call /merchant/login with phone auth payload')
  }
  return post('/merchant/login', body)
}

/**
 * 解析登录响应，兼容多种后端字段
 * @param {import('./auth.types').WxLoginResp} resp
 * @returns {import('./auth.types').ParsedWxLoginResult}
 */
export function parseWxLoginResp(resp) {
  const root = resp?.data || {}
  const loginVo = root.loginVo || {}

  let token = ''
  const tokenCandidates = [
    root.access_token,
    root.accessToken,
    root.token,
    loginVo.access_token,
    loginVo.accessToken,
    loginVo.token,
    resp?.access_token,
    resp?.token
  ]

  for (const candidate of tokenCandidates) {
    if (typeof candidate === 'string' && candidate) {
      token = candidate
      break
    }
  }

  const user = root.frontUser || root.user || root.userInfo || root.profile || {}

  const normalizedUser = {
    ...user,
    id: user.id || user.userId || root.userId || '',
    userId: user.userId || user.id || root.userId || '',
    userName: user.userName || user.username || root.userName || '',
    username: user.username || user.userName || root.userName || '',
    nickName: user.nickName || user.nickname || root.nickName || '',
    phonenumber: user.phonenumber || user.phoneNumber || root.phonenumber || '',
    avatar: user.avatar || '',
    avatarUrl: user.avatarUrl || root.avatarUrl || ''
  }

  return {
    token,
    userInfo: normalizedUser
  }
}
