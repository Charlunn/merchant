<template>
  <view class="logistics-list-container">
    <view class="logistics-card" v-for="(item, index) in list" :key="index">
      <!-- 头部：状态和时间 -->
      <view class="card-header">
        <text class="status">{{ item.status }}</text>
        <view class="header-right">
          <text class="time">{{ item.time }}</text>
          <view class="more-btn" @click.stop="handleMoreClick(item)">
            <text class="dot"></text>
            <text class="dot"></text>
            <text class="dot"></text>
          </view>
        </view>
      </view>
      
      <!-- 分隔线 -->
      <view class="divider"></view>
      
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

    <!-- 底部弹出层 -->
    <view class="popup-mask" v-if="showPopup" @click="closePopup">
      <view class="popup-container" @click.stop>
        <view class="popup-item delete" @click="handleDelete">
          删除这条通知
        </view>
        <view class="popup-item cancel" @click="closePopup">
          取消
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
    id: 1,
    status: '已下单',
    time: '2026-01-14 16:25',
    deliveryMethod: '-----',
    transportStatus: '您的订单正在等待商家确认',
    image: PRODUCT_IMAGE
  },
  {
    id: 2,
    status: '已接单',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '商家已接单，等待揽收',
    image: PRODUCT_IMAGE
  },
  {
    id: 3,
    status: '已揽收',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '您的订单已从【北京市】揽件发出',
    image: PRODUCT_IMAGE
  },
  {
    id: 4,
    status: '运输中',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '您的订单已从【成都市】发往自贡转运中心(如遇问题请与客服沟通)',
    image: PRODUCT_IMAGE
  },
  {
    id: 5,
    status: '派送中',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '您的订单正在由派送员【马云：14725883699】为您派送',
    image: PRODUCT_IMAGE
  },
  {
    id: 6,
    status: '待取件',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '您的快件已到达【菜鸟驿站】，请凭取件码取件',
    image: PRODUCT_IMAGE
  },
  {
    id: 7,
    status: '已签收',
    time: '2026-01-14 16:25',
    deliveryMethod: '顺丰快递',
    transportStatus: '您的订单已签收，感谢您的使用',
    image: PRODUCT_IMAGE
  }
]);

const showPopup = ref(false);
const currentItem = ref(null);


// 定义 emit
const emit = defineEmits(['popup-change']);

const handleMoreClick = (item) => {
  currentItem.value = item;
  showPopup.value = true;
  emit('popup-change', true);
};

const closePopup = () => {
  showPopup.value = false;
  currentItem.value = null;
  emit('popup-change', false);
};

const handleDelete = () => {
  if (currentItem.value) {
    list.value = list.value.filter(item => item.id !== currentItem.value.id);
    closePopup();
    uni.showToast({
      title: '删除成功',
      icon: 'success'
    });
  }
};
</script>

<style lang="scss" scoped>
.logistics-list-container {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 20rpx;
  background-color: #F5F6F7;
  min-height: 100%; 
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
  margin-bottom: 12rpx;
  
  .status {
    font-size: 32rpx;
    font-weight: 600;
    color: #333333;
  }
  
  .header-right {
    display: flex;
    align-items: center;
    gap: 16rpx;
    
    .time {
      font-size: 24rpx;
      color: #999999;
    }
    
    .more-btn {
      display: flex;
      gap: 4rpx;
      padding: 10rpx;
      
      .dot {
        width: 6rpx;
        height: 6rpx;
        border-radius: 50%;
        background-color: #999999;
      }
    }
  }
}

.divider {
  height: 1rpx;
  background-color: #F0F0F0;
  margin-bottom: 20rpx;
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

.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6); // 加深遮罩颜色
  z-index: 9999; // 提高层级
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 0 20rpx calc(20rpx + env(safe-area-inset-bottom));
}

.popup-container {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  // 添加动画
  animation: slide-up 0.2s ease-out;
  width: 100%;
  height: 200rpx;
  background-color: red($color: #000000);
}

@keyframes slide-up {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.popup-item {
  background-color: #FFFFFF;
  height: 110rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  border-radius: 24rpx;
  
  &.delete {
    color: #FF4D4F;
  }
  
  &.cancel {
    color: #333333;
    font-weight: 500;
  }
  
  &:active {
    opacity: 0.8;
  }
}
</style>
