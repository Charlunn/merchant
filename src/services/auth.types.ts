/**
 * 认证服务类型定义
 * 职责：定义微信手机号登录相关的类型（联调期允许字段变化，避免过严）
 */

/**
 * 微信手机号登录请求体
 */
export interface WxPhoneLoginBody {
  code: string
  phoneEncryptedData: string
  phoneIv: string
}

/**
 * 前端用户信息（兼容多种字段名）
 */
export interface FrontUser {
  avatar?: string
  nickName?: string           // ✅ 唯一昵称字段（后续展示与更新统一用它）
  userId?: string
  id?: string
  phonenumber?: string
  phoneNumber?: string
  openId?: string
  openid?: string
  unionId?: string
  unionid?: string
  userName?: string
  username?: string
  status?: string | number
  balance?: number | string
  avatarUrl?: string
  [k: string]: any
}

/**
 * 登录凭证信息（兼容多种 token 字段名）
 */
export interface LoginVo {
  access_token?: string
  accessToken?: string
  token?: string
  [k: string]: any
}

/**
 * 微信登录响应数据（兼容多种结构）
 */
export interface WxLoginData {
  frontUser?: FrontUser
  user?: FrontUser
  userInfo?: FrontUser
  loginVo?: LoginVo
  token?: string
  access_token?: string
  accessToken?: string
  [k: string]: any
}

/**
 * 微信登录响应（兼容多种结构）
 */
export interface WxLoginResp {
  code?: number
  msg?: string
  message?: string
  data?: WxLoginData
  token?: string
  [k: string]: any
}

/**
 * 解析后的登录结果
 */
export interface ParsedWxLoginResult {
  token: string
  userInfo: FrontUser
}
