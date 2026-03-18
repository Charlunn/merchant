/**
 * 统一登录流程
 * 职责：封装手机号授权登录流程
 */
import { useAuthStore } from '@/store/auth'
import { wxMiniLoginBody, parseWxLoginResp } from '@/services/auth'

/**
 * 手机号授权登录流程
 * @param {{encryptedData?: string, iv?: string}} detail
 * @returns {Promise<{ ok: boolean, msg: string, token?: string, userInfo?: any, resp?: any, error?: any }>}
 */
export async function phoneNumberLogin(detail) {
  const authStore = useAuthStore()

  if (authStore.loginInFlight) {
    return { ok: false, msg: '登录请求进行中，请稍后重试' }
  }

  authStore.setLoginInFlight(true)

  try {
    const { encryptedData = '', iv = '' } = detail || {}

    if (!encryptedData || !iv) {
      return { ok: false, msg: '未授权手机号' }
    }

    let code = ''
    try {
      const loginRes = await new Promise((resolve, reject) => {
        uni.login({
          provider: 'weixin',
          success: resolve,
          fail: reject
        })
      })

      if (loginRes?.code) {
        code = loginRes.code
      } else {
        throw new Error('获取登录凭证失败')
      }
    } catch (loginError) {
      if (import.meta.env.DEV) {
        console.error('[authFlow] uni.login error:', loginError)
      }
      throw new Error('获取登录凭证失败')
    }

    const body = {
      code,
      phoneEncryptedData: encryptedData,
      phoneIv: iv
    }

    const resp = await wxMiniLoginBody(body)

    if (resp?.code !== 200) {
      return {
        ok: false,
        msg: resp?.msg || '登录失败',
        resp
      }
    }

    const { token, userInfo } = parseWxLoginResp(resp)

    // 先应用 token/refresh_token/userId
    authStore.applyLoginData(resp?.data || {})

    // 有 token 时做强制兜底
    if (token && !authStore.token) {
      authStore.setToken(token)
    }

    // 写入登录返回里的用户字段
    if (userInfo && Object.keys(userInfo).length > 0) {
      authStore.setUserInfo({
        ...(authStore.userInfo || {}),
        ...userInfo
      })
    }

    // 登录成功后补拉一次当前用户信息，保证全局可用
    try {
      await authStore.fetchCurrentUser({ force: true, silent: true })
    } catch (e) {
      if (import.meta.env.DEV) {
        console.warn('[authFlow] fetch profile after login failed:', e)
      }
    }

    return {
      ok: true,
      msg: '登录成功',
      token: authStore.token,
      userInfo: authStore.userInfo,
      resp
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[authFlow] error:', error)
    }
    return {
      ok: false,
      msg: error.message || '登录失败',
      error
    }
  } finally {
    authStore.setLoginInFlight(false)
  }
}
