<template>
  <view class="after-sales-list-container">
    <view class="after-sales-card" v-for="(item, index) in list" :key="index">
      <!-- 头部：图标、标题和时间 -->
      <view class="card-header">
        <view class="header-left">
          <image class="header-icon" src="/static/message/service_active.png" mode="aspectFit"></image>
          <text class="header-title">客服服务</text>
        </view>
        <view class="header-right">
          <text class="time">{{ item.time }}</text>
          <view class="more-btn" @click.stop="handleMoreClick(item)">
            <text class="dot"></text>
            <text class="dot"></text>
            <text class="dot"></text>
          </view>
        </view>
      </view>
      
      <!-- 内容区域 -->
      <view class="card-body">
        <view class="info-section">
          <text class="item-title">{{ item.title }}</text>
          <text class="item-details">{{ item.details }}</text>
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
    title: '您的服务单通过审核',
    details: '详细信息 您好，您提交的服务单777788889999已通过审核',
    time: '2026-01-14 16:25',
    image: PRODUCT_IMAGE
  },
  {
    id: 2,
    title: '您的服务单处理完成',
    details: '详细信息 您好，您提交的服务单777788889999已经处理完成',
    time: '2026-01-14 16:25',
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
.after-sales-list-container {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 20rpx;
  background-color: #F5F6F7;
  min-height: 100%; 
}

.after-sales-card {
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
  
  .header-left {
    display: flex;
    align-items: center;
    gap: 12rpx;
    
    .header-icon {
      width: 32rpx;
      height: 32rpx;
    }
    
    .header-title {
      font-size: 28rpx;
      color: #999999;
    }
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
  
  .item-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #333333;
    line-height: 1.4;
  }
  
  .item-details {
    font-size: 26rpx;
    color: #666666;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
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
  background-color: rgba(0, 0, 0, 0.6);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 0 20rpx calc(20rpx + env(safe-area-inset-bottom));
}

.popup-container {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  animation: slide-up 0.2s ease-out;
  width: 100%;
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
