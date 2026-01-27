<template>
  <view class="favorite-page">
    <!-- 自定义导航栏 -->
    <CustomNavBar title="收藏夹" backgroundColor="#ffffff" />
    
    <!-- 筛选条 -->
    <view class="filter-bar">
      <view
        v-for="tab in filterTabs"
        :key="tab.key"
        class="filter-tab"
        :class="{ 'filter-tab-active': activeFilter === tab.key }"
        @click="handleFilterChange(tab.key)"
      >
        <text>{{ tab.label }}</text>
      </view>
    </view>

    <!-- 列表 -->
    <scroll-view class="favorite-list" scroll-y @touchstart="handleListTouchStart">
      <view v-if="filteredList.length === 0" class="empty-state">
        <text>暂无收藏</text>
      </view>
      
      <view
        v-for="item in filteredList"
        :key="item.id"
        class="favorite-item-wrapper"
      >
        <SwipeCell
          :action-width="180"
          :action-text="item.type === 'product' ? '删除该商品' : '删除该店铺'"
          :open="openId === item.id"
          @update:open="handleSwipeOpen(item.id, $event)"
          @action="handleDeleteClick(item)"
        >
          <!-- 商品卡片 -->
          <view v-if="item.type === 'product'" class="favorite-item favorite-item-product">
            <image :src="item.cover" class="item-image" mode="aspectFill" />
            <view class="item-content">
              <text class="item-title">{{ item.title }}</text>
              <text class="item-price">{{ item.priceText }}</text>
            </view>
            <view class="item-action">
              <view class="action-btn" @click.stop="handleGoRent(item)">
                <image class="action-btn-icon" src="/static/favorite/cart.png" mode="aspectFit" />
                <text>去租赁</text>
              </view>
            </view>
          </view>

          <!-- 店铺卡片 -->
          <view v-else-if="item.type === 'shop'" class="favorite-item favorite-item-shop">
            <image :src="item.cover" class="item-image" mode="aspectFill" />
            <view class="item-content">
              <text class="item-title">{{ item.shopName }}</text>
              <text v-if="item.descText" class="item-desc">{{ item.descText }}</text>
            </view>
            <view class="item-action">
              <view class="action-btn" @click.stop="handleGoShop(item)">
                <image class="action-btn-icon" src="/static/favorite/shop.png" mode="aspectFit" />
                <text>去逛逛</text>
              </view>
            </view>
          </view>
        </SwipeCell>
      </view>
    </scroll-view>

    <!-- 删除确认弹窗 -->
    <view v-if="showDeleteModal" class="modal-overlay" @click="handleCancelDelete">
      <view class="modal-content" @click.stop>
        <view class="modal-text">
          <text>是否删除该{{ pendingItem?.type === 'product' ? '商品' : '店铺' }}，不再考虑一下吗？</text>
        </view>
        <view class="modal-buttons">
          <view class="modal-btn modal-btn-cancel" @click="handleCancelDelete">
            <text>取消</text>
          </view>
          <view class="modal-btn modal-btn-confirm" @click="handleConfirmDelete">
            <text>确定</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import CustomNavBar from '@/components/common/CustomNavBar.vue'
import SwipeCell from '@/components/common/SwipeCell.vue'

// 筛选
const filterTabs = [
  { key: 'all', label: '全部' },
  { key: 'product', label: '商品' },
  { key: 'shop', label: '店铺' }
]
const activeFilter = ref('all')

// 列表数据
const favoriteList = ref([
  {
    id: '1',
    type: 'product',
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A1 9Pro 芯片 2025 新款全新未拆封',
    priceText: '¥5.21/天起',
    cover: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    shopName: 'Apple产品影音数码专营店'
  },
  {
    id: '2',
    type: 'product',
    title: 'Apple/苹果 iPhone 17 Pro Max 手机 A1 9Pro 芯片 2025 新款全新未拆封',
    priceText: '¥5.21/天起',
    cover: 'https://img.yzcdn.cn/vant/cat.jpeg',
    shopName: 'Apple产品影音数码专营店'
  },
  {
    id: '3',
    type: 'shop',
    shopName: 'Apple产品影音数码专营店',
    cover: 'https://img.yzcdn.cn/vant/cat.jpeg',
    descText: '专业数码产品租赁'
  },
  {
    id: '4',
    type: 'shop',
    shopName: 'Apple产品影音数码专营店',
    cover: 'https://img.yzcdn.cn/vant/ipad.jpeg',
    descText: '专业数码产品租赁'
  }
])

// 筛选后的列表
const filteredList = computed(() => {
  if (activeFilter.value === 'all') {
    return favoriteList.value
  }
  return favoriteList.value.filter(item => item.type === activeFilter.value)
})

// 左滑状态
const openId = ref(null)

// 删除弹窗
const showDeleteModal = ref(false)
const pendingItem = ref(null)

// 筛选切换
const handleFilterChange = (key) => {
  activeFilter.value = key
  // 切换筛选时关闭已打开的滑块
  openId.value = null
}

// 左滑打开/关闭
const handleSwipeOpen = (id, isOpen) => {
  if (isOpen) {
    // 打开新的时关闭旧的
    if (openId.value && openId.value !== id) {
      openId.value = null
    }
    openId.value = id
  } else {
    if (openId.value === id) {
      openId.value = null
    }
  }
}

// 点击列表区域关闭已打开的滑块
const handleListTouchStart = () => {
  if (openId.value) {
    openId.value = null
  }
}

// 点击删除
const handleDeleteClick = (item) => {
  pendingItem.value = item
  showDeleteModal.value = true
}

// 取消删除
const handleCancelDelete = () => {
  showDeleteModal.value = false
  pendingItem.value = null
  openId.value = null
}

// 确认删除
const handleConfirmDelete = () => {
  if (pendingItem.value) {
    const index = favoriteList.value.findIndex(item => item.id === pendingItem.value.id)
    if (index > -1) {
      favoriteList.value.splice(index, 1)
    }
  }
  showDeleteModal.value = false
  pendingItem.value = null
  openId.value = null
}

// 去租赁
const handleGoRent = (item) => {
  // TODO: 跳转到商品详情页
}

// 去逛逛
const handleGoShop = (item) => {
  // TODO: 跳转到店铺页
}
</script>

<style lang="scss" scoped>
.favorite-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 32rpx 0;
  background-color: #ffffff;
  border-bottom: none;
}

.filter-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  font-size: 30rpx;
  color: #666666;
  transition: color 0.3s;
  position: relative;
  
  &.filter-tab-active {
    color: #ff6b35;
    font-weight: 600;
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 60rpx;
      height: 4rpx;
      background-color: #ff6b35;
      border-radius: 2rpx;
    }
  }
}

.favorite-list {
  flex: 1;
  padding: 18rpx;
}

.favorite-item-wrapper {
  margin-bottom: 18rpx;
  border-radius: 18rpx;
  overflow: hidden;
}

.favorite-item {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background-color: #ffffff;
}

.favorite-item-product {
  min-height: 170rpx;
}

.favorite-item-shop {
  min-height: 120rpx;
}

.item-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  margin-right: 24rpx;
  flex-shrink: 0;
  background-color: #f0f0f0;
}

.favorite-item-shop .item-image {
  width: 100rpx;
  height: 100rpx;
}

.item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin-right: 16rpx;
}

.item-title {
  font-size: 28rpx;
  color: #333333;
  font-weight: 500;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-bottom: 12rpx;
}

.favorite-item-shop .item-title {
  font-weight: 600;
  -webkit-line-clamp: 1;
  margin-bottom: 8rpx;
}

.item-price {
  font-size: 28rpx;
  color: #ff6b35;
  font-weight: 600;
}

.item-desc {
  font-size: 24rpx;
  color: #999999;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-action {
  flex-shrink: 0;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 12rpx 24rpx;
  background-color: #ff6b35;
  border-radius: 40rpx;
  color: #ffffff;
  font-size: 24rpx;
}

.action-btn-icon {
  width: 28rpx;
  height: 28rpx;
  flex-shrink: 0;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
  color: #999999;
  font-size: 28rpx;
}

/* 删除确认弹窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 600rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 60rpx 40rpx 40rpx;
  box-sizing: border-box;
}

.modal-text {
  text-align: center;
  font-size: 32rpx;
  color: #333333;
  line-height: 1.6;
  margin-bottom: 60rpx;
}

.modal-buttons {
  display: flex;
  gap: 24rpx;
}

.modal-btn {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  font-size: 32rpx;
  font-weight: 500;
}

.modal-btn-cancel {
  background-color: #f5f5f5;
  color: #666666;
}

.modal-btn-confirm {
  background-color: #ff6b35;
  color: #ffffff;
}
</style>
