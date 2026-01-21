/**
 * 自定义导航栏组件
 * 职责：提供统一的导航栏样式和返回功能
 */
<template>
  <view class="custom-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="custom-navbar-inner">
      <view class="custom-navbar-back" @click="handleBack">
        <text class="custom-navbar-back-icon">‹</text>
      </view>
      <text class="custom-navbar-title">{{ title }}</text>
      <view class="custom-navbar-placeholder"></view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { navigateBack } from '@/utils/router'

const props = defineProps({
  title: {
    type: String,
    default: ''
  }
})

const statusBarHeight = ref(0)

onMounted(() => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
  } catch (error) {
    statusBarHeight.value = 0
  }
})

const handleBack = () => {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    navigateBack()
  } else {
    // 如果没有上一页，跳转到我的页面
    uni.switchTab({
      url: '/pages/mine/index'
    })
  }
}
</script>

<style lang="scss" scoped>
.custom-navbar {
  width: 100%;
  background: transparent;
}

.custom-navbar-inner {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  position: relative;
}

.custom-navbar-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.custom-navbar-back-icon {
  font-size: 32px;
  color: #333333;
  font-weight: 300;
  line-height: 1;
}

.custom-navbar-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 18px;
  font-weight: 600;
  color: #333333;
  white-space: nowrap;
}

.custom-navbar-placeholder {
  width: 44px;
  flex-shrink: 0;
}
</style>
