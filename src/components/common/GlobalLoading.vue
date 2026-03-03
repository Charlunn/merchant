<template>
  <view v-if="visible" class="loading-overlay" :class="{ 'has-mask': mask }" @touchmove.stop.prevent>
    <view class="loading-content">
      <!-- 模式1: 自定义图片/GIF -->
      <image
        v-if="customImage"
        :src="customImage"
        mode="aspectFit"
        class="loading-img"
      />
      
      <!-- 模式2: 默认 CSS 动画 -->
      <view v-else class="loading-spinner"></view>
      
      <!-- 文字提示 -->
      <text v-if="text" class="loading-text">{{ text }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useLoadingStore } from '@/store/loading'

const loadingStore = useLoadingStore()

const visible = computed(() => loadingStore.visible)
const text = computed(() => loadingStore.text)
const mask = computed(() => loadingStore.mask)
const customImage = computed(() => loadingStore.customImage)
</script>

<style lang="scss" scoped>
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &.has-mask {
    background-color: rgba(255, 255, 255, 0.5); // 或者透明遮罩防止点击
  }
}

.loading-content {
  background-color: rgba(0, 0, 0, 0.7);
  border-radius: 12rpx;
  padding: 30rpx;
  min-width: 200rpx;
  min-height: 200rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.loading-img {
  width: 80rpx;
  height: 80rpx;
  margin-bottom: 20rpx;
}

.loading-spinner {
  width: 60rpx;
  height: 60rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #ffffff;
  text-align: center;
  line-height: 1.4;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
