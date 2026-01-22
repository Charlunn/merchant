<template>
  <view class="coupon-page">
    <!-- 自定义导航栏 -->
    <view class="coupon-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="coupon-navbar-inner">
        <view class="coupon-navbar-back" @click="handleBack">
          <text class="coupon-navbar-back-icon">‹</text>
        </view>
        <text class="coupon-navbar-title">优惠券</text>
        <view class="coupon-navbar-placeholder"></view>
      </view>
    </view>
    
    <!-- 标签导航 -->
    <view class="coupon-tabs">
      <view
        v-for="(tab, index) in tabs"
        :key="tab.key || index"
        class="coupon-tab"
        :class="{ 'coupon-tab-active': activeTab === tab.key }"
        @click="handleTabClick(tab)"
      >
        <text class="coupon-tab-text">{{ tab.label }}</text>
      </view>
    </view>
    
    <!-- 内容区域（占位） -->
    <view class="coupon-content">
      <!-- 内容占位 -->
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { navigateBack } from '@/utils/router'

const statusBarHeight = ref(0)
const activeTab = ref('all')

const tabs = ref([
  { key: 'all', label: '全部' },
  { key: 'rental', label: '租赁券' },
  { key: 'purchase', label: '购买券' },
  { key: 'renewal', label: '续租券' }
])

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
})

const handleBack = () => {
  navigateBack()
}

const handleTabClick = (tab) => {
  activeTab.value = tab.key
  // TODO: 切换标签内容
}
</script>

<style lang="scss" scoped>
.coupon-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.coupon-navbar {
  background-color: #ffffff;
  width: 100%;
}

.coupon-navbar-inner {
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 32rpx;
}

.coupon-navbar-back {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}

.coupon-navbar-back-icon {
  font-size: 48rpx;
  color: #333333;
  font-weight: 300;
  line-height: 1;
}

.coupon-navbar-title {
  flex: 1;
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.coupon-navbar-placeholder {
  width: 88rpx;
  flex-shrink: 0;
}

.coupon-tabs {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  padding: 0 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.coupon-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  position: relative;
  cursor: pointer;
}

.coupon-tab-text {
  font-size: 28rpx;
  color: #666666;
  transition: color 0.3s;
}

.coupon-tab-active .coupon-tab-text {
  color: #ff6b35;
  font-weight: 600;
}

.coupon-tab-active::after {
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

.coupon-content {
  padding: 32rpx;
  min-height: calc(100vh - 176rpx);
}
</style>
