/**
 * 我的页面头部区块组件
 * 职责：展示用户头像、昵称、余额、优惠券、收藏夹等信息（登录/未登录状态）
 * 使用者：我的页面
 */
<template>
  <view class="mine-header-block">
    <view class="mine-header-user-section">
      <view v-if="isLoggedIn" class="mine-header-logged">
        <image :src="userInfo.avatar || '/static/icons/default-avatar.png'" class="mine-header-avatar" mode="aspectFill" @click="handleAvatarClick" />
        <view class="mine-header-info">
          <text class="mine-header-name">{{ userInfo.nickname || userInfo.username || '用户' }}</text>
        </view>
      </view>
      <view v-else class="mine-header-unlogged" @click="handleLogin">
        <image src="https://via.placeholder.com/120" class="mine-header-avatar" mode="aspectFill" />
        <view class="mine-header-info">
          <text class="mine-header-name">ID: {{ userInfo.id || '000000' }}</text>
        </view>
      </view>
    </view>
    
    <view v-if="isLoggedIn" class="mine-header-assets">
      <view class="asset-item" @click="handleBalanceClick">
        <view class="asset-value">¥ {{ userInfo.balance || '0.00' }}</view>
        <view class="asset-label">余额</view>
        <button class="asset-btn" @click.stop="handleRecharge">充值</button>
      </view>
      <view class="asset-divider"></view>
      <view class="asset-item" @click="handleCouponsClick">
        <view class="asset-value">{{ userInfo.coupons || '0' }}</view>
        <view class="asset-label">优惠券</view>
      </view>
      <view class="asset-divider"></view>
      <view class="asset-item" @click="handleFavoritesClick">
        <view class="asset-value">{{ userInfo.favorites || '0' }}</view>
        <view class="asset-label">收藏夹</view>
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
  navigateTo('/pages-sub/profile/index')
}

const handleLogin = () => {
  navigateTo('/pages-sub/auth/index')
}

const handleBalanceClick = () => {
  // TODO: 跳转到余额页面
}

const handleRecharge = () => {
  // TODO: 跳转到充值页面
}

const handleCouponsClick = () => {
  // TODO: 跳转到优惠券页面
}

const handleFavoritesClick = () => {
  // TODO: 跳转到收藏夹页面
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

.mine-header-assets {
  background: #ffffff;
  border-radius: 18rpx;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.05);
  padding: 22rpx;
  display: flex;
  align-items: center;
  justify-content: space-around;
  
  .asset-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
  }
  
  .asset-value {
    font-size: 32rpx;
    font-weight: 600;
    color: #333333;
    margin-bottom: 8rpx;
  }
  
  .asset-label {
    font-size: 22rpx;
    color: #999999;
  }
  
  .asset-btn {
    position: absolute;
    right: -20rpx;
    top: 0;
    padding: 4rpx 16rpx;
    background-color: #FF6B35;
    border-radius: 20rpx;
    color: #ffffff;
    font-size: 20rpx;
    transform: scale(0.9);
  }
  
  .asset-divider {
    width: 2rpx;
    height: 60rpx;
    background-color: #f3f4f6;
    margin: 0 16rpx;
  }
}
</style>
