/**
 * 我的页面菜单列表区块组件
 * 职责：展示功能菜单列表（收货地址、我的评价、投诉建议、设置等）
 * 使用者：我的页面
 */
<template>
  <view class="mine-menu-block card">
    <view
      v-for="(item, index) in menuItems"
      :key="item.key"
      class="menu-item"
      :class="{ 'menu-item-last': index === menuItems.length - 1 }"
      @click="handleMenuClick(item)"
    >
      <view class="menu-item-left">
        <image :src="item.icon" class="menu-item-icon" mode="aspectFit" />
        <text class="menu-item-label">{{ item.label }}</text>
      </view>
      <text class="menu-item-arrow">›</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { navigateTo } from '@/utils/router'

const menuItems = ref([
  { key: 'merchant-entry', label: '商家入驻', icon: '/static/mine/merchant-entry.png', path: '/pages-sub/ops/merchant-entry/index' },
  { key: 'address', label: '收货地址', icon: '/static/mine/address.png', path: '/pages-sub/trade/address/index' },
  { key: 'review', label: '我的评价', icon: '/static/mine/review.png', path: '/pages-sub/ops/review/mine' },
  { key: 'feedback', label: '投诉建议', icon: '/static/mine/feedback.png', path: '/pages-sub/common/customer-service/index' },
  { key: 'settings', label: '设置', icon: '/static/mine/settings.png', path: '/pages-sub/user/settings/index' },
])

const handleMenuClick = (item) => {
  try {
    navigateTo(item.path)
    // 轻量级验证：记录设置页跳转
    if (item.key === 'settings') {
      // console.log('[MineMenuBlock] 跳转到设置页:', item.path)
    }
  } catch (error) {
    console.error('[MineMenuBlock] 跳转失败:', item.path, error)
  }
}
</script>

<style lang="scss" scoped>
.mine-menu-block.card {
  background: #ffffff;
  border-radius: 18rpx;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.05);
  padding: 0;
  margin-bottom: 18rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 22rpx;
  border-bottom: 1rpx solid #f3f4f6;
  min-height: 52rpx;
  
  &.menu-item-last {
    border-bottom: none;
  }
  
  .menu-item-left {
    display: flex;
    align-items: center;
    flex: 1;
    
    .menu-item-icon {
      width: 36rpx;
      height: 36rpx;
      margin-right: 24rpx;
    }
    
    .menu-item-label {
      font-size: 28rpx;
      color: #333333;
    }
  }
  
  .menu-item-arrow {
    font-size: 20px;
    color: #c8c9cc;
    flex-shrink: 0;
  }
}
</style>
