/**
 * 左滑删除组件
 * 职责：提供左滑显示操作区的功能
 */
<template>
  <view class="swipe-cell" :class="{ 'swipe-cell-open': isOpen }">
    <view
      class="swipe-cell-wrapper"
      :style="{ transform: `translateX(${translateX}px)` }"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
    >
      <view class="swipe-cell-content">
        <slot></slot>
      </view>
    </view>
    <view class="swipe-cell-action" :style="{ width: `${actionWidth}px` }">
      <slot name="action">
        <view class="swipe-cell-action-inner" @click="handleActionClick">
          <image class="swipe-cell-action-icon" src="/static/favorite/delete.png" mode="aspectFit" />
          <text class="swipe-cell-action-text">{{ actionText }}</text>
        </view>
      </slot>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  actionWidth: {
    type: Number,
    default: 180
  },
  actionText: {
    type: String,
    default: '删除'
  },
  open: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:open', 'action'])

const translateX = ref(0)
const startX = ref(0)
const startY = ref(0)
const currentX = ref(0)
const isDragging = ref(false)
const isHorizontal = ref(false)

const isOpen = computed(() => props.open)

watch(() => props.open, (newVal) => {
  if (newVal) {
    translateX.value = -props.actionWidth
  } else {
    translateX.value = 0
  }
}, { immediate: true })

const handleTouchStart = (e) => {
  startX.value = e.touches[0].clientX
  startY.value = e.touches[0].clientY
  isDragging.value = false
  isHorizontal.value = false
}

const handleTouchMove = (e) => {
  if (!isDragging.value) {
    const deltaX = Math.abs(e.touches[0].clientX - startX.value)
    const deltaY = Math.abs(e.touches[0].clientY - startY.value)
    
    if (deltaX > 10 || deltaY > 10) {
      isDragging.value = true
      isHorizontal.value = deltaX > deltaY
    }
  }
  
  if (isDragging.value && isHorizontal.value) {
    e.preventDefault()
    currentX.value = e.touches[0].clientX
    const deltaX = currentX.value - startX.value
    
    if (deltaX < 0) {
      translateX.value = Math.max(-props.actionWidth, deltaX)
    } else if (props.open) {
      translateX.value = Math.min(0, -props.actionWidth + deltaX)
    }
  }
}

const handleTouchEnd = () => {
  if (isDragging.value && isHorizontal.value) {
    const threshold = props.actionWidth * 0.35
    const shouldOpen = Math.abs(translateX.value) > threshold
    
    if (shouldOpen) {
      translateX.value = -props.actionWidth
      emit('update:open', true)
    } else {
      translateX.value = 0
      emit('update:open', false)
    }
  }
  
  isDragging.value = false
  isHorizontal.value = false
}

const handleActionClick = () => {
  emit('action')
}
</script>

<style lang="scss" scoped>
.swipe-cell {
  position: relative;
  overflow: hidden;
  background-color: #ffffff;
}

.swipe-cell-wrapper {
  position: relative;
  transition: transform 0.3s ease;
  z-index: 2;
}

.swipe-cell-content {
  background-color: #ffffff;
}

.swipe-cell-action {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  z-index: 1;
}

.swipe-cell-action-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  color: #666666;
}

.swipe-cell-action-icon {
  width: 40rpx;
  height: 40rpx;
  flex-shrink: 0;
}

.swipe-cell-action-text {
  font-size: 22rpx;
  color: #666666;
}
</style>
