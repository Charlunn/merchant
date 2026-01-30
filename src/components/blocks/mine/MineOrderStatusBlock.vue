/**
 * 我的页面订单状态区块组件
 * 职责：展示订单状态快捷入口（待付款、待发货、待收货、待归还、归还中、售后）
 * 使用者：我的页面
 */
<template>
  <view class="mine-order-status-block card">
    <view class="order-status-header">
      <text class="order-status-title">我的订单</text>
      <view class="order-status-more" @click="handleViewAll">
        <text>查看全部</text>
        <text class="order-status-more-arrow">›</text>
      </view>
    </view>
    <view class="order-status-grid">
      <view
        v-for="item in orderStatusItems"
        :key="item.key"
        class="order-status-item"
        @click="handleStatusClick(item)"
      >
        <view class="order-status-icon-wrapper">
          <image :src="item.icon" class="order-status-icon" mode="aspectFit" />
          <Badge v-if="item.badge" :count="item.badge" />
        </view>
        <text class="order-status-label">{{ item.label }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import Badge from '@/components/ui/Badge.vue'
import { navigateTo } from '@/utils/router'

const orderStatusItems = ref([
  { key: 'pending-payment', label: '待付款', icon: '/static/mine/order-pending-payment.png', badge: 0, orderStatusKey: 'pending_pay' },
  { key: 'pending-delivery', label: '待发货', icon: '/static/mine/order-pending-delivery.png', badge: 0, orderStatusKey: 'pending_deliver' },
  { key: 'pending-receipt', label: '待收货', icon: '/static/mine/order-pending-receipt.png', badge: 0, orderStatusKey: 'pending_receive' },
  { key: 'pending-return', label: '待归还', icon: '/static/mine/order-pending-return.png', badge: 0, orderStatusKey: 'pending_return' },
  { key: 'returning', label: '归还中', icon: '/static/mine/order-returning.png', badge: 0, orderStatusKey: 'returning' },
  { key: 'after-sales', label: '售后', icon: '/static/mine/order-after-sales.png', badge: 0, orderStatusKey: 'after_sale' },
])

const handleStatusClick = (item) => {
  // 使用订单状态 key，跳转到订单页面并自动选中对应状态，默认显示租赁订单
  const orderStatusKey = item.orderStatusKey || 'all'
  navigateTo(`/pages-sub/trade/order/index?status=${orderStatusKey}&type=lease`)
}

const handleViewAll = () => {
  navigateTo('/pages-sub/trade/order/index')
}
</script>

<style lang="scss" scoped>
.mine-order-status-block.card {
  background: #ffffff;
  border-radius: 18rpx;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.05);
  padding: 22rpx;
  margin-bottom: 18rpx;
}

.order-status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
  
  .order-status-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #333333;
  }
  
  .order-status-more {
    display: flex;
    align-items: center;
    font-size: 24rpx;
    color: #999999;
    
    .order-status-more-arrow {
      font-size: 20px;
      color: #c8c9cc;
      margin-left: 4rpx;
      flex-shrink: 0;
    }
  }
}

.order-status-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  
  .order-status-item {
    width: calc(16.666% - 8rpx);
    min-width: 80rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 16rpx;
    position: relative;
    
    .order-status-icon-wrapper {
      width: 56rpx;
      height: 56rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 12rpx;
      position: relative;
      
      .order-status-icon {
        width: 40rpx;
        height: 40rpx;
      }
    }
    
    .order-status-label {
      font-size: 22rpx;
      color: #666666;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
    }
  }
}

// 响应式：小屏适配
@media screen and (max-width: 360px) {
  .order-status-grid .order-status-item {
    width: calc(20% - 8rpx);
    min-width: 70rpx;
    
    .order-status-icon-wrapper {
      width: 50rpx;
      height: 50rpx;
      
      .order-status-icon {
        width: 36rpx;
        height: 36rpx;
      }
    }
    
    .order-status-label {
      font-size: 20rpx;
    }
  }
}

// 响应式：大屏适配
@media screen and (min-width: 415px) {
  .order-status-grid .order-status-item {
    width: calc(16.666% - 12rpx);
    
    .order-status-icon-wrapper {
      width: 60rpx;
      height: 60rpx;
      
      .order-status-icon {
        width: 44rpx;
        height: 44rpx;
      }
    }
  }
}
</style>
