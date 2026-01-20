/**
 * 骨架屏组件
 * 职责：在数据加载时显示骨架屏占位
 * 使用者：需要加载状态的列表/卡片
 */
<template>
  <view class="skeleton" :style="{ width, height }">
    <view class="skeleton-shimmer"></view>
  </view>
</template>

<script setup>
defineProps({
  width: {
    type: String,
    default: '100%'
  },
  height: {
    type: String,
    default: '20px'
  }
})
</script>

<style lang="scss" scoped>
.skeleton {
  position: relative;
  background-color: var(--c-bg-tertiary, #ededed);
  border-radius: var(--radius-sm, 4px);
  overflow: hidden;
  
  &-shimmer {
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.4),
      transparent
    );
    animation: shimmer 1.5s infinite;
  }
}

@keyframes shimmer {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}
</style>
