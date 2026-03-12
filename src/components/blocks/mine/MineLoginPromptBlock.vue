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
import { phoneNumberLogin } from '@/services/authFlow'

const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isLoggedIn)
const loading = ref(false)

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
  
  // 全局锁检查（可选，flow 内也会锁）
  if (authStore.loginInFlight) return
  
  loading.value = true

  try {
    const result = await phoneNumberLogin(e.detail)
    
    if (result.ok) {
      // 等待 DOM 更新
      await nextTick()
      // 显示成功提示
      uni.showToast({ title: '登录成功', icon: 'success' })
    } else {
      uni.showToast({ title: result.msg || '登录失败', icon: 'none' })
    }
  } catch (err) {
    console.error('[login] error:', err)
    uni.showToast({ title: err?.message || '登录失败', icon: 'none' })
  } finally {
    loading.value = false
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
    background-color: var(--c-primary, #1F82EC);
    color: #ffffff;
    border-radius: var(--radius-full, 9999px);
    font-size: var(--fs-sm, 12px);
  }
}
</style>
