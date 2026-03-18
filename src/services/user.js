/**
 * 用户服务
 * 职责：商家用户资料读取和更新
 */
import { get, put, upload } from './request'

function normalizeProfilePayload(data = {}) {
  const payload = {}

  const nickName = data.nickName || data.nickname
  if (nickName !== undefined) payload.nickName = nickName

  if (data.email !== undefined) payload.email = data.email

  const phone = data.phonenumber || data.phoneNumber || data.phone
  if (phone !== undefined) payload.phonenumber = phone

  if (data.sex !== undefined) payload.sex = data.sex

  const avatar = data.avatar || data.avatarId || data.avatarUrl
  if (avatar !== undefined) payload.avatar = avatar

  return payload
}

/**
 * 获取用户资料
 * @param {string|number} userId 不传时获取当前登录用户
 */
export function getUserProfile(userId) {
  if (userId !== undefined && userId !== null && userId !== '') {
    return get('/merchant/info', { userId })
  }
  return get('/merchant/profile')
}

/**
 * 更新当前登录用户资料
 */
export function updateUserProfile(data) {
  return put('/merchant/profile', normalizeProfilePayload(data))
}

/**
 * 上传头像
 * 说明：后端返回结构通常为 { code, data: { url|id } }
 */
export async function uploadAvatar(filePath) {
  const res = await upload('/file/upload', filePath, { name: 'file' })
  const fileData = res?.data || {}
  return {
    ...res,
    url: fileData.url || fileData.avatarUrl || '',
    id: fileData.id || fileData.fileId || ''
  }
}
