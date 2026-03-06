<template>
  <view class="page">
    <!-- Header -->
    <view class="header">
      <view class="title">工作台</view>
      <view class="store-info">
        <text class="store-name">Hi,XX官方旗舰店</text>
        <view class="location">
          <image class="location-icon" src="/static/icons/position.png" mode="aspectFit" />
          <text class="location-text">宜宾市翠屏区</text>
        </view>
      </view>
    </view>

    <!-- Stats Cards -->
    <view class="stats-cards">
      <view class="card blue">
        <text class="label">今日成交额</text>
        <text class="value">¥12341.56</text>
      </view>
      <view class="card red">
        <text class="label">今日订单量</text>
        <text class="value">1234</text>
      </view>
      <view class="card orange">
        <text class="label">今日退款额</text>
        <text class="value">¥1234.56</text>
      </view>
    </view>

    <!-- Action Grid -->
    <view class="action-grid">
      <view class="action-item" @click="navigateToStoreProduct">
        <image class="action-icon" src="/static/favorite/shop.png" mode="aspectFit" />
        <text class="action-text">店铺商品</text>
      </view>
      <view class="action-item" @click="navigateToMarketingTools">
        <image class="action-icon" src="/static/icons/hot.png" mode="aspectFit" />
        <text class="action-text">营销工具</text>
      </view>
      <view class="action-item" @click="navigateToStoreRevenue">
        <image class="action-icon" src="/static/wallet/icon-withdraw.png" mode="aspectFit" />
        <text class="action-text">店铺营收</text>
      </view>
      <view class="action-item" @click="navigateToFinancial">
        <image class="action-icon" src="/static/wallet/icon-bank-card.png" mode="aspectFit" />
        <text class="action-text">财务管理</text>
      </view>
    </view>

    <!-- Store Data -->
    <view class="data-section">
      <view class="section-title">店铺数据</view>
      <view class="data-grid">
        <view class="data-item">
          <text class="data-value">¥2,853.4万</text>
          <text class="data-label">成交金额</text>
        </view>
        <view class="data-item">
          <text class="data-value">24.4万</text>
          <text class="data-label">成交订单数</text>
        </view>
        <view class="data-item">
          <text class="data-value">1,327万</text>
          <text class="data-label">成交人数</text>
        </view>
        <view class="data-item">
          <text class="data-value">3,244万</text>
          <text class="data-label">商品访客数</text>
        </view>
        <view class="data-item">
          <text class="data-value">1,255万</text>
          <text class="data-label">退款金额</text>
        </view>
        <view class="data-item">
          <text class="data-value">2.5万</text>
          <text class="data-label">退款订单数</text>
        </view>
      </view>
    </view>

    <!-- Notifications -->
    <view class="notifications">
      <view class="notification-item">
        <image class="notification-icon" src="/static/order/icon-warning.png" mode="aspectFit" />
        <view class="notification-content">
          <text class="notification-title">新订单通知</text>
          <text class="notification-desc">您有一条新的租赁订单消息请前往后台处理</text>
        </view>
      </view>
      <view class="notification-item">
        <image class="notification-icon" src="/static/order/icon-warning.png" mode="aspectFit" />
        <view class="notification-content">
          <text class="notification-title">新订单通知</text>
          <text class="notification-desc">您有一条退租订单消息请前往后台处理</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onLoad } from "@dcloudio/uni-app";

const navigateToStoreProduct = () => {
  uni.navigateTo({
    url: '/pages-sub/ops/store-product/index'
  });
};

const navigateToMarketingTools = () => {
  uni.navigateTo({
    url: '/pages-sub/ops/marketing-tools/index'
  });
};

const navigateToStoreRevenue = () => {
  console.log('Navigating to Store Revenue...');
  uni.navigateTo({
    url: '/pages-sub/ops/store-revenue/index',
    success: (res) => {
      console.log('Navigate success', res);
    },
    fail: (err) => {
      console.error('Navigate failed', err);
      // Fallback or alert
      uni.showToast({
        title: '跳转失败: ' + (err.errMsg || '未知错误'),
        icon: 'none'
      });
    }
  });
};

const navigateToFinancial = () => {
  uni.navigateTo({
    url: '/pages-sub/ops/financial/index'
  });
};

// No complex logic needed for static display
onLoad(() => {
  console.log('Merchant Workbench Loaded');
});
</script>

<style lang="scss" scoped>
.page {
  padding: 30rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
  padding-bottom: 100rpx; // Space for tabbar
}

.header {
  margin-bottom: 40rpx;
  padding-top: 40rpx; // Status bar padding simulation
  
  .title {
    font-size: 36rpx;
    font-weight: 500;
    text-align: center;
    margin-bottom: 40rpx;
    color: #333;
  }
  
  .store-info {
    .store-name {
      font-size: 34rpx;
      font-weight: bold;
      color: #333;
      display: block;
      margin-bottom: 16rpx;
    }
    
    .location {
      display: flex;
      align-items: center;
      
      .location-icon {
        width: 32rpx;
        height: 32rpx;
        margin-right: 8rpx;
      }
      
      .location-text {
        font-size: 26rpx;
        color: #666;
      }
    }
  }
}

.stats-cards {
  display: flex;
  justify-content: space-between;
  margin-bottom: 40rpx;
  
  .card {
    flex: 1;
    margin: 0 10rpx;
    padding: 30rpx 20rpx;
    border-radius: 16rpx;
    color: white;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 160rpx;
    box-sizing: border-box;
    
    &:first-child {
      margin-left: 0;
    }
    &:last-child {
      margin-right: 0;
    }
    
    &.blue { background-color: #2b85e4; }
    &.red { background-color: #f55347; }
    &.orange { background-color: #ffaa4e; }
    
    .label {
      font-size: 24rpx;
      margin-bottom: 10rpx;
      opacity: 0.9;
    }
    
    .value {
      font-size: 32rpx;
      font-weight: bold;
      white-space: nowrap;
    }
  }
}

.action-grid {
  display: flex;
  justify-content: space-between;
  padding: 0 10rpx;
  margin-bottom: 40rpx;
  
  .action-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 25%;
    
    .action-icon {
      width: 64rpx;
      height: 64rpx;
      margin-bottom: 16rpx;
    }
    
    .action-text {
      font-size: 26rpx;
      color: #333;
    }
  }
}

.data-section {
  background-color: white;
  padding: 30rpx;
  border-radius: 24rpx;
  margin-bottom: 30rpx;
  
  .section-title {
    font-size: 30rpx;
    font-weight: bold;
    margin-bottom: 40rpx;
    color: #333;
  }
  
  .data-grid {
    display: flex;
    flex-wrap: wrap;
    
    .data-item {
      width: 33.33%;
      margin-bottom: 40rpx;
      text-align: center;
      
      .data-value {
        font-size: 34rpx;
        font-weight: bold;
        color: #333;
        display: block;
        margin-bottom: 10rpx;
      }
      
      .data-label {
        font-size: 24rpx;
        color: #999;
      }
    }
  }
}

.notifications {
  .notification-item {
    background-color: white;
    padding: 30rpx;
    border-radius: 24rpx;
    margin-bottom: 20rpx;
    display: flex;
    align-items: flex-start;
    
    .notification-icon {
      width: 40rpx;
      height: 40rpx;
      margin-right: 20rpx;
      flex-shrink: 0;
      margin-top: 4rpx;
    }
    
    .notification-content {
      flex: 1;
      
      .notification-title {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
        display: block;
        margin-bottom: 8rpx;
      }
      
      .notification-desc {
        font-size: 26rpx;
        color: #666;
        line-height: 1.4;
      }
    }
  }
}
</style>
