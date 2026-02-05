/**
 * 我的页面头部区块组件
 * 职责：展示用户头像、昵称等信息（登录/未登录状态）
 * 使用者：我的页面
 */
<template>
  <view class="mine-header-block">
    <view class="mine-header-user-section">
      <image 
        :src="displayAvatar" 
        class="mine-header-avatar" 
        mode="aspectFill" 
        @click="isLoggedIn ? handleAvatarClick() : null"
      />
      <view class="mine-header-info">
        <text class="mine-header-name">{{ displayName }}</text>
        <text v-if="isLoggedIn && (userInfo.id || userInfo.userId)" class="mine-header-id">ID: {{ userInfo.id || userInfo.userId }}</text>
        <text v-if="!isLoggedIn" class="mine-header-id">未登录</text>
      </view>
      <button
        v-if="!isLoggedIn"
        class="mine-header-login-btn"
        open-type="getPhoneNumber"
        @getphonenumber="handlePhoneNumberLogin"
        :loading="loading"
      >
        登录/注册
      </button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, nextTick } from 'vue'
import { useAuthStore } from '@/store/auth'
import { navigateTo } from '@/utils/router'
import { phoneNumberLogin } from '@/services/authFlow'

const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isLoggedIn)
const userInfo = computed(() => authStore.userInfo || {})
const loading = ref(false)

// 计算显示的头像和昵称
const displayName = computed(() => {
  if (isLoggedIn.value) {
    return userInfo.value.nickName || userInfo.value.nickname || userInfo.value.username || '用户'
  }
  return '点击登录'
})

const displayAvatar = computed(() => {
  if (isLoggedIn.value && (userInfo.value.avatar || userInfo.value.avatarUrl)) {
    return userInfo.value.avatar || userInfo.value.avatarUrl
  }
  // 未登录或没有头像时使用默认头像
  return 'https://img.yzcdn.cn/vant/cat.jpeg'
})

const handleAvatarClick = () => {
  if (isLoggedIn.value) {
    navigateTo('/pages-sub/user/profile/index')
  }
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
.mine-header-block {
  padding: 44rpx 0 0;
}

.mine-header-user-section {
  margin-bottom: 32rpx;
  padding: 0 14rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  position: relative;
  
  .mine-header-login-btn {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    opacity: 0;
    border: none;
    padding: 0;
    margin: 0;
    
    &::after {
      border: none;
    }
  }
  
  .mine-header-avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 60rpx;
    background-color: rgba(255, 255, 255, 0.9);
    border: 4rpx solid rgba(255, 255, 255, 0.8);
  }
  
  .mine-header-info {
    flex: 1;
  }
  
  .mine-header-name {
    font-size: 36rpx;
    font-weight: 600;
    color: #333333;
  }
  
  .mine-header-id {
    font-size: 24rpx;
    color: #999999;
    margin-top: 8rpx;
    display: block;
  }
}
</style>
