/**
 * 我的页面头部区块组件
 * 职责：展示用户头像、昵称等信息（登录/未登录状态）
 * 使用者：我的页面
 */
<template>
  <view class="mine-header-block">
    <view class="mine-header-user-section">
      <view v-if="isLoggedIn" class="mine-header-logged">
        <image :src="userInfo.avatar || 'https://img.yzcdn.cn/vant/cat.jpeg'" class="mine-header-avatar" mode="aspectFill" @click="handleAvatarClick" />
        <view class="mine-header-info">
          <text class="mine-header-name">{{ userInfo.nickname || userInfo.username || '用户' }}</text>
        </view>
      </view>
      <view v-else class="mine-header-unlogged" @click="handleLogin">
        <image src="https://img.yzcdn.cn/vant/cat.jpeg" class="mine-header-avatar" mode="aspectFill" />
        <view class="mine-header-info">
          <text class="mine-header-name">ID: {{ userInfo.id || '000000' }}</text>
        </view>
      </view>
    </view>
    
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/store/auth'
import { navigateTo } from '@/utils/router'

const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isLoggedIn)
const userInfo = computed(() => authStore.userInfo || {})

const handleAvatarClick = () => {
  navigateTo('/pages-sub/user/profile/index')
}

const handleLogin = () => {
  navigateTo('/pages-sub/user/auth/index')
}

</script>

<style lang="scss" scoped>
.mine-header-block {
  padding: 44rpx 0 0;
}

.mine-header-user-section {
  margin-bottom: 32rpx;
  padding: 0 14rpx;
  
  .mine-header-logged,
  .mine-header-unlogged {
    display: flex;
    align-items: center;
    gap: 24rpx;
  }
  
  .mine-header-unlogged {
    cursor: pointer;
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
}
</style>
