import { get, post } from './request'

/**
 * 用户实名认证服务
 */

/**
 * 获取用户认证信息
 * @returns {Promise<Object>} 认证信息 { userId, realName, idCard, verified, ... } 或 null
 */
export function getAuthenticationInfo() {
  return get('/user/authentication/getInfo')
}

/**
 * 用户人脸认证
 * @param {Object} data { verifyToken, aesKey }
 * @returns {Promise<boolean>} 是否成功
 */
export function userFaceAuth(data) {
  return post('/user/authentication/auth', data)
}

/**
 * 校验认证信息
 * @param {string} code 验证码
 * @returns {Promise<boolean>} 是否通过
 */
export function checkAuthenticationInfo(code) {
  return post(`/user/authentication/checkInfo?code=${code}`)
}
