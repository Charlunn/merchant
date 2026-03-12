/**
 * 我的页面资产卡片区块组件
 * 职责：展示余额、优惠券、收藏夹等信息
 * 使用者：我的页面
 */
<template>
  <view class="mine-assets-block">
    <view class="asset-item" @click="handleBalanceClick">
      <view class="asset-value">¥ {{ formatBalance(userInfo.balance) }}</view>
      <view class="asset-label-row">
        <view class="asset-label">钱包</view>
        <view class="asset-recharge" @click.stop="handleRecharge">充值</view>
      </view>
    </view>
    <view class="asset-divider"></view>
    <view class="asset-item" @click="handleCouponsClick">
      <view class="asset-value">{{ formatNumber(userInfo.coupons) }}</view>
      <view class="asset-label">优惠券</view>
    </view>
    <view class="asset-divider"></view>
    <view class="asset-item" @click.stop="handleFavoritesClick">
      <view class="asset-value">{{ formatNumber(userInfo.favorites) }}</view>
      <view class="asset-label">收藏夹</view>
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

// 格式化余额，保留两位小数
const formatBalance = (balance) => {
  if (!balance && balance !== 0) return '0.00'
  const num = Number(balance)
  if (isNaN(num)) return '0.00'
  return num.toFixed(2)
}

// 格式化数字，超过9999显示为"9999+"
const formatNumber = (num) => {
  if (!num && num !== 0) return '0'
  const n = Number(num)
  if (isNaN(n)) return '0'
  if (n > 9999) return '9999+'
  return String(n)
}

const handleBalanceClick = () => {
  navigateTo('/pages-sub/trade/recharge/index')
}

const handleRecharge = () => {
  navigateTo('/pages-sub/trade/recharge/index')
}

const handleCouponsClick = () => {
  navigateTo('/pages-sub/user/coupon/index')
}

const handleFavoritesClick = () => {
  navigateTo('/pages-sub/user/favorite/index')
}
</script>

<style lang="scss" scoped>
.mine-assets-block {
  background: #ffffff;
  border-radius: 18rpx;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.05);
  padding: 44rpx 22rpx;
  margin-bottom: 18rpx;
  display: flex;
  align-items: center;
  justify-content: space-around;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  min-height: 160rpx;
  
  .asset-item {
    flex: 1;
    min-width: 0;
    max-width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    cursor: pointer;
    
    .asset-label-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16rpx;
      width: 100%;
      margin-top: 8rpx;
    }
  }
  
  .asset-value {
    font-size: clamp(24rpx, 32rpx, 32rpx);
    font-weight: 600;
    color: #333333;
    width: 100%;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: 1.2;
    margin-bottom: 8rpx;
  }
  
  .asset-label {
    font-size: 22rpx;
    color: #999999;
    white-space: nowrap;
    text-align: center;
  }
  
  .asset-recharge {
    padding: 8rpx 20rpx;
    background-color: #ffffff;
    border: 1rpx solid #1F82EC;
    border-radius: 8rpx;
    color: #1F82EC;
    font-size: 22rpx;
    white-space: nowrap;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
  
  .asset-divider {
    width: 2rpx;
    height: 100rpx;
    background-color: #f3f4f6;
    margin: 0 16rpx;
    flex-shrink: 0;
  }
}
</style>
