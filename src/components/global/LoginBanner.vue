/** * 全局登录提示条 * 职责：在未登录时显示登录提示条，可关闭（带 TTL） *
使用者：App.vue */
<template>
  <view class="login-banner">
    <view class="login-banner-content">
      <text class="login-banner-text">立即登录，享受更多服务</text>
      <view class="login-banner-actions">
        <button
          class="login-banner-link-btn"
          open-type="getPhoneNumber"
          @getphonenumber="handlePhoneNumberLogin"
          :loading="loading"
        >
          登录/注册
        </button>
        <text class="login-banner-close" @click="handleClose">×</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, nextTick } from "vue";
import { setWithTTL } from "@/utils/native/storage";
import { useAuthStore } from '@/store/auth'
import { wxMiniLoginBody, parseWxLoginResp } from '@/services/auth'

const emit = defineEmits(["close"]);

const STORAGE_KEY = "login_banner_dismissed";
const authStore = useAuthStore()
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

      // 4) 关闭 banner
      handleClose()

      // 5) 显示成功提示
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

/**
 * 处理关闭点击（设置 TTL 为当天不再显示）
 */
const handleClose = async () => {
  emit("close");

  // 设置今天不再显示（到当天 23:59:59）
  const now = new Date();
  const endOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59
  );
  const ttl = endOfDay.getTime() - now.getTime();

  await setWithTTL(STORAGE_KEY, true, ttl);
};
</script>

<style lang="scss" scoped>
.login-banner {
  background: linear-gradient(
    135deg,
    var(--c-primary, #3cc51f) 0%,
    var(--c-secondary, #007aff) 100%
  );
  padding: var(--sp-sm, 8px) var(--sp-md, 16px);
  color: #ffffff;

  &-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &-text {
    font-size: var(--fs-sm, 12px);
    flex: 1;
  }

  &-actions {
    display: flex;
    align-items: center;
    gap: var(--sp-md, 16px);
  }

  &-link-btn {
    font-size: var(--fs-sm, 12px);
    text-decoration: underline;
    background: transparent;
    border: none;
    padding: 0;
    margin: 0;
    color: #ffffff;
    line-height: 1;
    
    &::after {
      border: none;
    }
  }

  &-close {
    font-size: var(--fs-lg, 18px);
    line-height: 1;
    cursor: pointer;
    opacity: 0.8;

    &:active {
      opacity: 0.6;
    }
  }
}
</style>
