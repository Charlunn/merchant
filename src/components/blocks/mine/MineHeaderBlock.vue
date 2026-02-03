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
          <text v-if="userInfo.id || userInfo.userId" class="mine-header-id">ID: {{ userInfo.id || userInfo.userId }}</text>
        </view>
      </view>
      <view v-else class="mine-header-unlogged" @click="handleLogin">
        <image src="https://img.yzcdn.cn/vant/cat.jpeg" class="mine-header-avatar" mode="aspectFill" />
        <view class="mine-header-info">
          <text class="mine-header-name">点击登录</text>
          <text class="mine-header-id">未登录</text>
        </view>
      </view>
    </view>
    
    <!-- 登录弹窗 -->
    <MineLoginSheet v-model:show="showLoginSheet" @success="handleLoginSuccess" />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAuthStore } from '@/store/auth'
import { navigateTo } from '@/utils/router'
import MineLoginSheet from './MineLoginSheet.vue'

const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isLoggedIn)
const userInfo = computed(() => authStore.userInfo || {})
const showLoginSheet = ref(false)

const handleAvatarClick = () => {
  if (isLoggedIn.value) {
    navigateTo('/pages-sub/user/profile/index')
  } else {
    handleLogin()
  }
}

const handleLogin = () => {
  showLoginSheet.value = true
}

const handleLoginSuccess = () => {
  // 登录成功后，store 已更新，页面会自动响应式刷新
  // 无需额外操作，computed 会自动更新
  console.log('登录成功，用户信息已更新')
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
  
  .mine-header-id {
    font-size: 24rpx;
    color: #999999;
    margin-top: 8rpx;
    display: block;
  }
}
</style>
