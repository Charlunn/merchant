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
import { phoneNumberLogin } from '@/services/authFlow'

const emit = defineEmits(["close"]);

const STORAGE_KEY = "login_banner_dismissed";
const authStore = useAuthStore()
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
      // 关闭 banner
      handleClose()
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
