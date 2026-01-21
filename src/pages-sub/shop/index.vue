<template>
  <view class="shop-page">
    <!-- 导航栏 + 搜索框 + 店铺信息（灰色背景区域） -->
    <view class="shop-header-section" :style="{ paddingTop: statusBarHeight + 'px' }">
      <!-- 导航栏 + 搜索框 -->
      <view class="shop-navbar">
        <view class="shop-navbar-inner">
          <view class="shop-navbar-back" @click="handleBack">
            <text class="shop-navbar-back-icon">‹</text>
          </view>
          <view class="shop-search-bar" @click="handleSearchClick">
            <image 
              class="search-icon" 
              src="/static/icons/product-list/icon-search.png" 
              mode="aspectFit"
            />
            <text class="search-text">{{ searchKeyword || '搜索商品' }}</text>
          </view>
        </view>
      </view>
      
      <!-- 店铺信息卡片 -->
      <view class="shop-info-card">
        <image 
          class="shop-avatar" 
          :src="shopInfo.avatar" 
          mode="aspectFill"
        />
        <view class="shop-info">
          <text class="shop-name">{{ shopInfo.name }}</text>
          <text class="shop-followers">{{ shopInfo.followers }}人收藏</text>
        </view>
        <button 
          class="shop-follow-btn" 
          :class="{ 'shop-follow-btn-active': isFollowed }"
          @click="handleFollowClick"
        >
          {{ isFollowed ? '已收藏' : '收藏' }}
        </button>
      </view>
    </view>
    
    <!-- 工具条 + 商品列表（白色容器，上面两个角是圆角） -->
    <view class="shop-content-wrapper">
      <!-- 工具条 -->
      <ProductListToolbar
        v-model:view-mode="viewMode"
        :show-search="false"
        :show-filter="true"
        @filter-click="handleFilterClick"
        @search-click="handleSearchClick"
      />
      
      <!-- 商品列表 -->
      <view 
        class="product-list" 
        :class="`product-list-${viewMode}`"
      >
        <view
          v-for="(product, index) in productList"
          :key="index"
          class="product-item"
          @click="handleProductClick(product)"
        >
          <view class="product-image-wrapper">
            <image 
              class="product-image" 
              :src="product.image" 
              mode="aspectFill"
            />
          </view>
          <view class="product-info">
            <text class="product-title">{{ product.title }}</text>
            <view class="product-tags">
              <text v-if="product.condition" class="product-tag">{{ product.condition }}</text>
              <text v-if="product.brand" class="product-tag">{{ product.brand }}</text>
            </view>
            <view class="product-price-row">
              <text class="product-price">¥{{ product.price }}/天</text>
              <text v-if="product.originalPrice" class="product-original-price">¥{{ product.originalPrice }}/天</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import ProductListToolbar from '@/components/business/ProductListToolbar.vue'
import { navigateTo, navigateBack } from '@/utils/router'

const shopId = ref('')
const viewMode = ref('list')
const searchKeyword = ref('')
const isFollowed = ref(false)
const statusBarHeight = ref(0)

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
})

// 店铺信息（mock）
const shopInfo = ref({
  id: '',
  name: 'Apple产品影音数码专营店',
  avatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
  followers: '9447.1万'
})

// 商品列表（mock 10条）
const productList = ref([
  {
    id: 1,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 2,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 3,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 4,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 5,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 6,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 7,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 8,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 9,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  },
  {
    id: 10,
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款全新未...',
    image: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    price: '5.21',
    originalPrice: '9.22',
    condition: '99新',
    brand: 'iPhone'
  }
])

onLoad((options) => {
  shopId.value = options.shopId || '1'
  // TODO: 根据 shopId 加载店铺信息和商品列表
})

const handleBack = () => {
  navigateBack()
}

const handleSearchClick = () => {
  // TODO: 跳转到搜索页面
  uni.showToast({
    title: 'TODO: 搜索功能',
    icon: 'none'
  })
}

const handleFollowClick = () => {
  isFollowed.value = !isFollowed.value
  uni.showToast({
    title: isFollowed.value ? '已收藏' : '已取消收藏',
    icon: 'none'
  })
}

const handleFilterClick = () => {
  uni.showToast({
    title: 'TODO: 筛选功能',
    icon: 'none'
  })
}

const handleProductClick = (product) => {
  navigateTo('/pages-sub/product/detail', { id: product.id })
}
</script>

<style lang="scss" scoped>
.shop-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

.shop-header-section {
  background-color: #f5f5f5;
  width: 100%;
}

.shop-navbar {
  width: 100%;
  padding: 0 32rpx;
  padding-bottom: 24rpx;
}

.shop-navbar-inner {
  display: flex;
  align-items: center;
  height: 88rpx;
  gap: 16rpx;
}

.shop-navbar-back {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}

.shop-navbar-back-icon {
  font-size: 48rpx;
  color: #333333;
  font-weight: 300;
  line-height: 1;
}

.shop-search-bar {
  display: flex;
  align-items: center;
  flex: 1;
  max-width: 400rpx;
  padding: 0 24rpx;
  height: 64rpx;
  background-color: #ffffff;
  border-radius: 8rpx;
  gap: 16rpx;
  cursor: pointer;
  min-width: 0;
  box-sizing: border-box;
}

.search-icon {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}

.search-text {
  font-size: 28rpx;
  color: #999999;
  flex: 1;
}

.shop-info-card {
  display: flex;
  align-items: center;
  padding: 0 32rpx 32rpx;
  gap: 24rpx;
}

.shop-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: #f5f5f5;
}

.shop-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  flex: 1;
  min-width: 0;
}

.shop-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shop-followers {
  font-size: 24rpx;
  color: #999999;
}

.shop-follow-btn {
  padding: 16rpx 32rpx;
  background-color: #ff6b35;
  border-radius: 40rpx;
  color: #ffffff;
  font-size: 28rpx;
  border: none;
  flex-shrink: 0;
  line-height: 1;
  
  &-active {
    background-color: #e5e5e5;
    color: #666666;
  }
}

.shop-content-wrapper {
  background-color: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  margin-top: 24rpx;
  padding: 0;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  
  // H5 宽屏适配
  @media (min-width: 768px) {
    max-width: 750rpx;
    margin-left: auto;
    margin-right: auto;
  }
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  width: 100%;
  padding: 24rpx 32rpx;
  padding-top: 0;
  box-sizing: border-box;
  
  &-grid {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 16rpx;
  }
}

.product-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  cursor: pointer;
  
  .product-list-list & {
    display: flex;
    flex-direction: row;
    padding: 24rpx;
    gap: 24rpx;
  }
  
  .product-list-grid & {
    width: calc((100% - 16rpx) / 2);
    display: flex;
    flex-direction: column;
  }
}

.product-image-wrapper {
  position: relative;
  flex-shrink: 0;
  
  .product-list-list & {
    width: 240rpx;
    height: 240rpx;
  }
  
  .product-list-grid & {
    width: 100%;
    height: 320rpx;
  }
}

.product-image {
  width: 100%;
  height: 100%;
  background-color: #f5f5f5;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  flex: 1;
  min-width: 0;
  
  .product-list-list & {
    padding: 0;
    justify-content: space-between;
  }
  
  .product-list-grid & {
    padding: 16rpx;
    justify-content: flex-start;
  }
}

.product-title {
  font-size: 28rpx;
  color: #333333;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-all;
  
  .product-list-list & {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }
  
  .product-list-grid & {
    display: block;
    white-space: nowrap;
  }
}

.product-tags {
  display: flex;
  gap: 12rpx;
  flex-wrap: wrap;
}

.product-tag {
  font-size: 28rpx;
  font-weight: 500;
  color: #ff6b35;
  border: none;
  border-radius: 999px;
  padding: 12rpx 24rpx;
  background-color: #ffe9d6;
  line-height: 1.2;
}

.product-price-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.product-price {
  font-size: 32rpx;
  font-weight: 600;
  color: #ee0a24;
}

.product-original-price {
  font-size: 24rpx;
  color: #999999;
  text-decoration: line-through;
}

.product-store {
  font-size: 24rpx;
  color: #999999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
