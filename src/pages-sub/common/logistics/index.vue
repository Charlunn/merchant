<template>
  <view class="container">
    <view class="logistics-list">
      <view class="logistics-card" v-for="(item, index) in list" :key="index">
        <!-- 头部：状态和时间 -->
        <view class="card-header">
          <text class="status">{{ item.status }}</text>
          <text class="time">{{ item.time }}</text>
        </view>
        
        <!-- 内容区域 -->
        <view class="card-body">
          <view class="info-section">
            <view class="info-row">
              <text class="label">配送方式</text>
              <text class="value">{{ item.deliveryMethod }}</text>
            </view>
            <view class="info-row">
              <text class="label">运输状态</text>
              <text class="value highlight">{{ item.transportStatus }}</text>
            </view>
          </view>
          <image class="product-image" :src="item.image" mode="aspectFill"></image>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';

// 图片路径
const PRODUCT_IMAGE = '/static/chat/Product Image.png';

const list = ref([
  {
    status: '已下单',
    time: '2026-01-14 16:25',
    deliveryMethod: '-----',
    transportStatus: '您的订单正在等待商家确认',
    image: PRODUCT_IMAGE
  },
  {
    status: '已接单',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '商家已接单，等待揽收',
    image: PRODUCT_IMAGE
  },
  {
    status: '已揽收',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '您的订单已从【北京市】揽件发出',
    image: PRODUCT_IMAGE
  },
  {
    status: '运输中',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '您的订单已从【成都市】发往自贡转运中心(如遇问题请与客服沟通)',
    image: PRODUCT_IMAGE
  },
  {
    status: '派送中',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '您的订单正在由派送员【马云：14725883699】为您派送',
    image: PRODUCT_IMAGE
  },
  {
    status: '待取件',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '您的快件已到达【菜鸟驿站】，请凭取件码取件',
    image: PRODUCT_IMAGE
  },
  {
    status: '已签收',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '您的订单已签收，感谢您的使用',
    image: PRODUCT_IMAGE
  }
]);
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: #F5F6F7;
  padding: 20rpx;
}

.logistics-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.logistics-card {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
  
  .status {
    font-size: 32rpx;
    font-weight: 600;
    color: #333333;
  }
  
  .time {
    font-size: 24rpx;
    color: #999999;
  }
}

.card-body {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  
  .info-section {
    flex: 1;
    margin-right: 20rpx;
    display: flex;
    flex-direction: column;
    gap: 12rpx;
  }
  
  .info-row {
    display: flex;
    align-items: baseline;
    
    .label {
      font-size: 26rpx;
      color: #666666;
      width: 120rpx; // 固定宽度对齐
      flex-shrink: 0;
    }
    
    .value {
      font-size: 26rpx;
      color: #333333;
      line-height: 1.4;
      
      &.highlight {
        color: #333333; // 可以根据需要调整颜色
      }
    }
  }
  
  .product-image {
    width: 120rpx;
    height: 120rpx;
    border-radius: 8rpx;
    background-color: #f0f0f0;
    flex-shrink: 0;
  }
}
</style>
