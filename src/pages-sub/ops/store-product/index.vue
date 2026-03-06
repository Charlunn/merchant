<template>
  <view class="page">
    <!-- Search Bar -->
    <view class="search-container">
      <view class="search-bar">
        <image class="search-icon" src="/static/icons/search.png" mode="aspectFit" />
        <input class="search-input" type="text" placeholder="搜索商品名称" placeholder-class="placeholder" />
      </view>
    </view>

    <!-- Tabs -->
    <view class="tabs">
      <view 
        class="tab-item" 
        :class="{ active: currentTab === 0 }"
        @click="switchTab(0)"
      >
        <text class="tab-text">全部商品</text>
        <view class="tab-line" v-if="currentTab === 0"></view>
      </view>
      <view 
        class="tab-item" 
        :class="{ active: currentTab === 1 }"
        @click="switchTab(1)"
      >
        <text class="tab-text">租赁商品</text>
        <view class="tab-line" v-if="currentTab === 1"></view>
      </view>
      <view 
        class="tab-item" 
        :class="{ active: currentTab === 2 }"
        @click="switchTab(2)"
      >
        <text class="tab-text">下架商品</text>
        <view class="tab-line" v-if="currentTab === 2"></view>
      </view>
    </view>

    <!-- Product List -->
    <view class="product-list">
      <view class="product-item" v-for="(item, index) in productList" :key="index" @click="handleProductClick(item)">
        <image class="product-image" :src="item.image" mode="aspectFill" />
        <view class="product-info">
          <view class="product-header">
            <text class="product-title">{{ item.title }}</text>
            <view class="status-badge" :class="item.statusClass">
              <text class="status-text">{{ item.statusText }}</text>
            </view>
          </view>
          
          <view class="product-stats">
            <text class="stat-text">成交量: {{ item.volume }}</text>
            <text class="stat-text" v-if="item.stock !== undefined">库存: {{ item.stock }}</text>
            <text class="stat-text" v-if="item.views !== undefined">浏览量: {{ item.views }}</text>
          </view>
          
          <view class="product-price">
            <text class="price-symbol">¥</text>
            <text class="price-value">{{ item.price }}</text>
            <text class="price-unit">/天</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const currentTab = ref(0)

const switchTab = (index) => {
  currentTab.value = index
}

const handleProductClick = (item) => {
  // Use a mock ID or item.id if available
  const id = item.id || '1';
  uni.navigateTo({
    url: `/pages-sub/trade/product/detail?id=${id}`
  });
};

// Mock data
const productList = ref([
  {
    image: '/static/icons/iPhoneIcon.png', // Placeholder path
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新...',
    volume: '24.4万',
    stock: 0,
    price: '5.21',
    statusText: '缺货',
    statusClass: 'out-of-stock'
  },
  {
    image: '/static/icons/iPhoneIcon.png',
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新...',
    volume: '24.4万',
    stock: 1000,
    price: '5.21',
    statusText: '有货',
    statusClass: 'in-stock'
  },
  {
    image: '/static/icons/iPhoneIcon.png',
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新...',
    volume: '24.4万',
    views: '1234.53万',
    price: '5.21',
    statusText: '已下架',
    statusClass: 'off-shelf'
  }
])
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f6f7;
  padding-bottom: 20rpx;
}

/* Search Bar */
.search-container {
  padding: 20rpx 30rpx;
  background-color: #fff;
}

.search-bar {
  display: flex;
  align-items: center;
  background-color: #f7f8fa;
  border-radius: 8rpx;
  height: 72rpx;
  padding: 0 20rpx;
}

.search-icon {
  width: 32rpx;
  height: 32rpx;
  margin-right: 16rpx;
}

.search-input {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}

.placeholder {
  color: #999;
}

/* Tabs */
.tabs {
  display: flex;
  background-color: #fff;
  height: 88rpx;
  margin-bottom: 20rpx;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.tab-text {
  font-size: 28rpx;
  color: #666;
  font-weight: 400;
}

.tab-item.active .tab-text {
  color: #1890ff; /* Blue color for active tab */
  font-weight: 500;
}

.tab-line {
  position: absolute;
  bottom: 0;
  width: 40rpx;
  height: 4rpx;
  background-color: #1890ff;
  border-radius: 2rpx;
}

/* Product List */
.product-list {
  padding: 0 20rpx;
}

.product-item {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  display: flex;
  position: relative;
}

.product-image {
  width: 180rpx;
  height: 180rpx;
  border-radius: 8rpx;
  margin-right: 24rpx;
  background-color: #f0f0f0; /* Placeholder color */
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-right: 90rpx; /* Make space for the absolute badge */
}

.product-title {
  font-size: 28rpx;
  color: #333;
  line-height: 40rpx;
  flex: 1;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

/* Status Badges */
.status-badge {
  position: absolute;
  top: 24rpx;
  right: 0;
  padding: 4rpx 16rpx;
  border-top-left-radius: 20rpx;
  border-bottom-left-radius: 20rpx;
  font-size: 24rpx;
  color: #fff;
}

.status-badge.out-of-stock {
  background-color: #ff4d4f; /* Red */
}

.status-badge.in-stock {
  background-color: #1890ff; /* Blue */
}

.status-badge.off-shelf {
  background-color: #999; /* Gray */
}

.product-stats {
  display: flex;
  align-items: center;
  margin-top: 12rpx;
}

.stat-text {
  font-size: 24rpx;
  color: #999;
  margin-right: 20rpx;
}

.product-price {
  margin-top: 12rpx;
  display: flex;
  align-items: baseline;
}

.price-symbol {
  font-size: 24rpx;
  color: #1890ff;
  font-weight: bold;
}

.price-value {
  font-size: 36rpx;
  color: #1890ff;
  font-weight: bold;
  margin: 0 4rpx;
}

.price-unit {
  font-size: 24rpx;
  color: #1890ff;
}
</style>
