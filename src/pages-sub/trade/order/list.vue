/**
 * 订单列表页
 * 职责：展示订单列表
 * 使用者：商家
 */
<template>
  <view class="r-order-list-page">
    <view class="r-order-list-content">
      <text class="tip">正在进入订单列表...</text>
    </view>
  </view>
</template>

<script setup>
import { onLoad } from '@dcloudio/uni-app'
import { navigateTo } from '@/utils/router'

// 页面状态
const redirectTarget = '/pages-sub/trade/order/index'

// 数据加载/转换
function normalizeQuery(options = {}) {
  const query = { ...options }

  if (!query.status && query.tab && query.tab !== 'all') {
    query.status = query.tab
  }

  delete query.tab
  return query
}

// 事件处理：当前页仅负责参数归一化后跳转，无独立交互事件

// 生命周期
onLoad((options) => {
  navigateTo(redirectTarget, normalizeQuery(options), 'redirect')
})
</script>

<style lang="scss" scoped>
.r-order-list-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7f8fa;
}

.r-order-list-content {
  display: flex;
  align-items: center;
  justify-content: center;
}

.tip {
  font-size: 28rpx;
  color: #666;
}
</style>
