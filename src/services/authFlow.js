/**
 * 统一登录流程
 * 职责：封装"手机号授权登录"的唯一流程
 * 使用者：登录入口组件（MineHeaderBlock、MineLoginSheet、LoginBanner、MineLoginPromptBlock）
 */
import { useAuthStore } from '@/store/auth'
import { wxMiniLoginBody, parseWxLoginResp } from '@/services/auth'

/**
 * 手机号授权登录流程
 * @param {{encryptedData?: string, iv?: string}} detail getPhoneNumber 的 e.detail（包含 encryptedData、iv）
 * @returns {Promise<{ ok: boolean, msg: string, token?: string, userInfo?: any, resp?: any, error?: any }>} 登录结果
 */
export async function phoneNumberLogin(detail) {
    const authStore = useAuthStore()

    // 检查是否已有登录请求在进行中
    if (authStore.loginInFlight) {
        return { ok: false, msg: '登录请求进行中，请稍候' }
    }

    // 设置登录锁
    authStore.setLoginInFlight(true)

    try {
        const { encryptedData = '', iv = '' } = detail || {}

        // 校验：如果用户拒绝授权（encryptedData/iv 为空）
        if (!encryptedData || !iv) {
            return { ok: false, msg: '未授权手机号' }
        }

        // 调用 uni.login 获取 code
        let code = ''
        try {
            const loginRes = await new Promise((resolve, reject) => {
                uni.login({
                    provider: 'weixin',
                    success: resolve,
                    fail: reject
                })
            })

            if (loginRes.code) {
                code = loginRes.code
                if (import.meta.env.DEV) {
                    console.log(`[authFlow] uni.login code=${code.substring(0, 10)}...`)
                }
            } else {
                throw new Error('获取登录凭证失败')
            }
        } catch (loginError) {
            if (import.meta.env.DEV) {
                console.error('[authFlow] uni.login error:', loginError)
            }
            throw new Error('获取登录凭证失败')
        }

        // 构建请求体
        /** @type {import('./auth.types').WxPhoneLoginBody} */
        const body = {
            code,
            phoneEncryptedData: encryptedData,
            phoneIv: iv
        }

        if (import.meta.env.DEV) {
            console.log(`[authFlow] calling wxMiniLoginBody with code=${code.substring(0, 10)}...`)
            console.log(`[authFlow] phoneEncryptedData.length=${encryptedData.length} phoneIv.length=${iv.length}`)
        }

        // 调用登录接口
        const resp = await wxMiniLoginBody(body)

        if (import.meta.env.DEV) {
            console.log(`[authFlow] response.code=${resp.code} msg=${resp.msg || 'N/A'}`)
        }

        // 处理响应
        if (resp.code === 200) {
            // 使用统一解析函数
            const { token, userInfo } = parseWxLoginResp(resp)

            // 1) 先写 token
            if (token) {
                authStore.setToken(token)
            }

            // 2) 再写 userInfo（保留原 userInfo 其它字段）
            authStore.setUserInfo({
                ...(authStore.userInfo || {}),
                ...userInfo
            })

            if (import.meta.env.DEV) {
                const storeTokenOk = !!authStore.token
                const storageTokenOk = !!uni.getStorageSync('token')
                console.log(`[authFlow] 存储验证: store=${storeTokenOk ? 'OK' : 'FAIL'} storage=${storageTokenOk ? 'OK' : 'FAIL'}`)
            }

            return {
                ok: true,
                msg: '登录成功',
                token,
                userInfo,
                resp
            }
        } else {
            // 登录失败
            return {
                ok: false,
                msg: resp.msg || '登录失败',
                resp
            }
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
        // 必须释放登录锁
        authStore.setLoginInFlight(false)
    }
}
