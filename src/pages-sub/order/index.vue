/**
 * 我的订单页
 * 职责：订单入口，自定义导航栏 + 租赁/非租赁分类导航
 * 使用者：我的页面「查看全部」等入口
 */
<template>
  <view class="order-page">
    <!-- 自定义导航栏 -->
    <view class="order-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="order-navbar-inner">
        <view class="order-navbar-back" @click="handleBack">
          <text class="order-navbar-back-icon">‹</text>
        </view>
        <text class="order-navbar-title">我的订单</text>
        <view class="order-navbar-placeholder"></view>
      </view>
    </view>

    <!-- 两个分类导航 -->
    <view class="order-tabs">
      <view
        v-for="(tab, index) in mainTabs"
        :key="tab.key"
        class="order-tab"
        :class="{ 'order-tab-active': activeMainTab === index }"
        @click="handleMainTabChange(index)"
      >
        <text class="order-tab-text">{{ tab.label }}</text>
      </view>
    </view>

    <!-- 内容占位 -->
    <view class="order-content">
      <text class="order-placeholder">
        {{ mainTabs[activeMainTab].label }} 内容待实现
      </text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { navigateBack } from '@/utils/router'

const statusBarHeight = ref(0)
const activeMainTab = ref(0)

const mainTabs = [
  { key: 'lease', label: '租赁订单' },
  { key: 'non-lease', label: '非租赁订单' }
]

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

const handleMainTabChange = (index) => {
  activeMainTab.value = index
}
</script>

<style lang="scss" scoped>
.order-page {
  min-height: 100vh;
  background-color: var(--c-bg-secondary, #f7f8fa);
  display: flex;
  flex-direction: column;
}

.order-navbar {
  width: 100%;
  background-color: var(--c-bg-primary, #ffffff);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
}

.order-navbar-inner {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--sp-md, 16px);
  position: relative;
}

.order-navbar-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.order-navbar-back-icon {
  font-size: 36px;
  color: var(--c-text-primary, #323233);
  line-height: 1;
  font-weight: 300;
}

.order-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: var(--fs-lg, 18px);
  font-weight: var(--fw-bold, 700);
  color: var(--c-text-primary, #323233);
  white-space: nowrap;
}

.order-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}

.order-tabs {
  display: flex;
  background-color: var(--c-bg-primary, #ffffff);
  border-bottom: 1px solid var(--c-border-light, #f2f3f5);
  padding: 0 var(--sp-md, 16px);
}

.order-tab {
  flex: 1;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;

  &-text {
    font-size: var(--fs-base, 14px);
    color: var(--c-text-secondary, #969799);
    font-weight: 500;
  }

  &-active {
    .order-tab-text {
      color: #ff6b35;
      font-weight: var(--fw-bold, 700);
    }

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 24px;
      height: 3px;
      background-color: #ff6b35;
      border-radius: 2px;
    }
  }
}

.order-content {
  flex: 1;
  padding: var(--sp-md, 16px);
}

.order-placeholder {
  font-size: var(--fs-base, 14px);
  color: var(--c-text-secondary, #969799);
  text-align: center;
  display: block;
  padding: var(--sp-xl, 32px) 0;
}
</style>
