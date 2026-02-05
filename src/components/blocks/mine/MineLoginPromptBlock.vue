/**
 * 我的页面登录提示区块组件
 * 职责：在未登录时显示登录提示（可作为 LoginBanner 的替代或补充）
 * 使用者：我的页面
 */
<template>
  <view v-if="!isLoggedIn" class="mine-login-prompt-block">
    <text class="mine-login-prompt-text">登录后享受更多服务</text>
    <button
      class="mine-login-prompt-btn"
      open-type="getPhoneNumber"
      @getphonenumber="handlePhoneNumberLogin"
      :loading="loading"
    >
      登录/注册
    </button>
  </view>
</template>

<script setup>
import { computed, ref, nextTick } from 'vue'
import { useAuthStore } from '@/store/auth'
import { wxMiniLoginBody, parseWxLoginResp } from '@/services/auth'

const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isLoggedIn)
const loading = ref(false)

// Token 提取函数（遍历常见路径）
const extractToken = (response) => {
  const paths = [
    { path: 'data.token', value: response.data?.token },
    { path: 'data.saToken', value: response.data?.saToken },
    { path: 'data.accessToken', value: response.data?.accessToken },
    { path: 'data.access_token', value: response.data?.access_token },
    { path: 'token', value: response.token },
    { path: 'data.data.token', value: response.data?.data?.token }
  ]
  
  for (const { path, value } of paths) {
    if (value && typeof value === 'string' && value.length > 0) {
      return { token: value, hitPath: path }
    }
  }
  
  return { token: null, hitPath: 'none' }
}

/**
 * 手机号登录处理函数
 */
const handlePhoneNumberLogin = async (e) => {
  // #ifndef MP-WEIXIN
  uni.showToast({ title: '请在微信小程序中使用', icon: 'none' })
  return
  // #endif

  // #ifdef MP-WEIXIN
  if (loading.value) return
  
  // 全局锁检查
  if (authStore.loginInFlight) return
  authStore.setLoginInFlight(true)
  loading.value = true

  try {
    const { encryptedData = '', iv = '' } = e.detail || {}
    if (!encryptedData || !iv) {
      uni.showToast({ title: '未授权手机号', icon: 'none' })
      return
    }

    const loginRes = await new Promise((resolve, reject) => {
      uni.login({ provider: 'weixin', success: resolve, fail: reject })
    })
    const code = loginRes.code
    if (!code) throw new Error('获取登录凭证失败')

    // ✅ 关键：只传三字段
    const body = {
      code,
      phoneEncryptedData: encryptedData,
      phoneIv: iv
    }

    console.log('[login] FINAL BODY =>', JSON.stringify(body))

    const resp = await wxMiniLoginBody(body)
    console.log('[login] resp =>', resp)
    // ✅ 全量打印 resp.data 确认字段结构
    console.log('[login] resp.data 全量 =>', JSON.stringify(resp.data, null, 2))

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

      // 3) 等待 DOM 更新
      await nextTick()

      // 4) 显示成功提示
      uni.showToast({ title: '登录成功', icon: 'success' })
    } else {
      uni.showToast({ title: resp.msg || '登录失败', icon: 'none' })
    }
  } catch (err) {
    console.error('[login] error:', err)
    uni.showToast({ title: err?.message || '登录失败', icon: 'none' })
  } finally {
    loading.value = false
    authStore.setLoginInFlight(false)
  }
  // #endif
}
</script>

<style lang="scss" scoped>
.mine-login-prompt-block {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--sp-md, 16px);
  background-color: var(--c-bg-primary, #ffffff);
  margin-bottom: var(--sp-md, 16px);
  border-radius: var(--radius-md, 8px);
  
  &-text {
    font-size: var(--fs-base, 14px);
    color: var(--c-text-primary, #323233);
  }
  
  &-btn {
    padding: var(--sp-xs, 4px) var(--sp-md, 16px);
    background-color: var(--c-primary, #3cc51f);
    color: #ffffff;
    border-radius: var(--radius-full, 9999px);
    font-size: var(--fs-sm, 12px);
  }
}
</style>
