<template>
  <view class="page">
    <OverlayNavBar title="店铺商品" :withSpacer="true" />

    <view class="search-container">
      <view class="search-bar">
        <image class="search-icon" src="/static/merchant/common/search-outline.png" mode="aspectFit" />
        <input class="search-input" type="text" placeholder="搜索商品名称" placeholder-class="placeholder" />
      </view>
    </view>

    <view class="tabs">
      <view class="tab-item" :class="{ active: currentTab === 0 }" @click="switchTab(0)">
        <text class="tab-text">全部商品</text>
        <view v-if="currentTab === 0" class="tab-line"></view>
      </view>
      <view class="tab-item" :class="{ active: currentTab === 1 }" @click="switchTab(1)">
        <text class="tab-text">租赁商品</text>
        <view v-if="currentTab === 1" class="tab-line"></view>
      </view>
      <view class="tab-item" :class="{ active: currentTab === 2 }" @click="switchTab(2)">
        <text class="tab-text">下架商品</text>
        <view v-if="currentTab === 2" class="tab-line"></view>
      </view>
    </view>

    <view class="product-list">
      <view class="product-item" v-for="item in productList" :key="item.id" @click="handleProductClick(item)">
        <image class="product-image" :src="item.image" mode="aspectFill" />
        <view class="product-info">
          <text class="product-title">{{ item.title }}</text>

          <view class="product-stats">
            <text class="stat-text">成交量：{{ item.volume }}</text>
            <text v-if="item.stock !== undefined" class="stat-text">库存：{{ item.stock }}</text>
            <text v-if="item.views !== undefined" class="stat-text">浏览量：{{ item.views }}</text>
          </view>

          <view class="product-price">
            <text class="price-symbol">¥</text>
            <text class="price-value">{{ item.price }}</text>
            <text class="price-unit">/天</text>
          </view>
        </view>

        <view class="status-badge" :class="item.statusClass">
          <text class="status-text">{{ item.statusText }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import OverlayNavBar from '@/components/common/OverlayNavBar.vue'

const currentTab = ref(0)

const sourceList = [
  {
    id: 'p-1',
    image: '/static/chat/Product Image.png',
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新品上新',
    volume: '24.4万',
    stock: 0,
    price: '5.21',
    statusText: '缺货',
    statusClass: 'out-of-stock',
    tab: 0,
  },
  {
    id: 'p-2',
    image: '/static/chat/Product Image.png',
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新品上新',
    volume: '24.4万',
    stock: 1000,
    price: '5.21',
    statusText: '有货',
    statusClass: 'in-stock',
    tab: 1,
  },
  {
    id: 'p-3',
    image: '/static/chat/Product Image.png',
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新品上新',
    volume: '24.4万',
    views: '1234.53万',
    price: '5.21',
    statusText: '已下架',
    statusClass: 'off-shelf',
    tab: 2,
  },
]

const productList = computed(() => {
  if (currentTab.value === 0) return sourceList
  return sourceList.filter(item => item.tab === currentTab.value)
})

const switchTab = index => {
  currentTab.value = index
}

const handleProductClick = item => {
  uni.navigateTo({ url: `/pages-sub/trade/product/detail?id=${item.id}` })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f6f7;
  padding-bottom: 20rpx;
}

.search-container {
  padding: 16rpx 24rpx;
}

.search-bar {
  height: 72rpx;
  border-radius: 14rpx;
  background: #f2f2f2;
  display: flex;
  align-items: center;
  padding: 0 20rpx;
}

.search-icon {
  width: 30rpx;
  height: 30rpx;
  margin-right: 10rpx;
  opacity: 0.6;
}

.search-input {
  flex: 1;
  font-size: 26rpx;
  color: #303133;
}

.placeholder {
  color: #b8b8b8;
}

.tabs {
  background: #fff;
  height: 92rpx;
  display: flex;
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
  font-size: 36rpx;
  color: #303133;
}

.tab-item.active .tab-text {
  color: #1F82EC;
}

.tab-line {
  position: absolute;
  bottom: 10rpx;
  width: 42rpx;
  height: 6rpx;
  border-radius: 6rpx;
  background: #1F82EC;
}

.product-list {
  padding: 18rpx 20rpx;
}

.product-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  background: #f8f8f8;
  border-radius: 20rpx;
  padding: 18rpx;
  margin-bottom: 16rpx;
}

.product-image {
  width: 150rpx;
  height: 150rpx;
  border-radius: 14rpx;
  background: #ececec;
  flex-shrink: 0;
}

.product-info {
  flex: 1;
  margin-left: 16rpx;
  padding-right: 108rpx;
}

.product-title {
  font-size: 30rpx;
  color: #333;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.product-stats {
  display: flex;
  gap: 20rpx;
  margin-top: 10rpx;
}

.stat-text {
  font-size: 26rpx;
  color: #999;
}

.product-price {
  display: flex;
  align-items: baseline;
  margin-top: 8rpx;
}

.price-symbol,
.price-value,
.price-unit {
  color: #1F82EC;
}

.price-symbol,
.price-unit {
  font-size: 28rpx;
}

.price-value {
  font-size: 42rpx;
  font-weight: 600;
  margin: 0 2rpx;
}

.status-badge {
  position: absolute;
  top: 0;
  right: 0;
  height: 62rpx;
  min-width: 120rpx;
  padding: 0 20rpx;
  border-bottom-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-text {
  font-size: 28rpx;
  color: #fff;
}

.out-of-stock {
  background: #fb4b41;
}

.in-stock {
  background: #1F82EC;
}

.off-shelf {
  background: #a6a6a6;
}
</style>
