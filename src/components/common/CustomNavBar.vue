/**
 * 自定义导航栏组件
 * 职责：提供统一的导航栏样式和返回功能
 * 布局：返回键和标题在同一行
 */
<template>
  <view class="custom-navbar" :style="{ paddingTop: statusBarHeight + 'px', backgroundColor: backgroundColor }">
    <view class="custom-navbar-inner">
      <view class="custom-navbar-back" @click="handleBack">
        <text class="custom-navbar-back-icon" :style="{ color: backIconColor }">‹</text>
      </view>
      <text class="custom-navbar-title" :style="{ color: titleColor }">{{ title }}</text>
      <view class="custom-navbar-placeholder"></view>
    </view>
    <view v-if="subtitle" class="custom-navbar-subtitle-wrapper">
      <text class="custom-navbar-subtitle" :style="{ color: subtitleColor }">{{ subtitle }}</text>
    </view>
  </view>
</template>

<script setup>
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'
import { useSmartBack } from '@/composables/useSmartBack'

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  backgroundColor: {
    type: String,
    default: 'transparent'
  },
  titleColor: {
    type: String,
    default: '#333333'
  },
  subtitleColor: {
    type: String,
    default: 'rgba(0, 0, 0, 0.6)'
  },
  backIconColor: {
    type: String,
    default: '#333333'
  }
})

const statusBarHeight = useStatusBarHeight()
const handleBack = useSmartBack()
</script>

<style lang="scss" scoped>
.custom-navbar {
  width: 100%;
}

.custom-navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
  min-height: 88rpx;
  position: relative;
}

.custom-navbar-back {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.custom-navbar-back-icon {
  font-size: 48rpx;
  font-weight: 300;
  line-height: 1;
}

.custom-navbar-title {
  flex: 1;
  font-size: 40rpx;
  font-weight: 700;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.custom-navbar-placeholder {
  width: 88rpx;
  flex-shrink: 0;
}

.custom-navbar-subtitle-wrapper {
  padding: 0 32rpx;
  padding-top: 12rpx;
  padding-bottom: 20rpx;
  display: flex;
  justify-content: center;
}

.custom-navbar-subtitle {
  font-size: 24rpx;
  text-align: center;
  white-space: nowrap;
}
</style>