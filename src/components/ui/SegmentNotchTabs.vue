<template>
  <view class="segment-notch-tabs">
    <view class="segment-tabs-container">
      <!-- 浮起白色滑块 -->
      <view
        class="segment-active"
        :style="{ transform: `translateX(${activeIndex * 100}%) translateY(-4rpx)` }"
      >
        <!-- 凹弧缺口：半圆 mask -->
        <view
          v-if="activeIndex === 0"
          class="notch notch-right"
        ></view>
        <view
          v-if="activeIndex === 1"
          class="notch notch-left"
        ></view>
      </view>
      
      <!-- 文字点击层 -->
      <view
        v-for="(tab, index) in tabs"
        :key="index"
        class="segment-tab"
        :class="{ 'segment-tab-active': index === activeIndex }"
        @click="handleTabClick(index)"
      >
        <text class="segment-tab-text">{{ tab }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  tabs: {
    type: Array,
    required: true
  },
  modelValue: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const activeIndex = ref(props.modelValue)

watch(() => props.modelValue, (val) => {
  activeIndex.value = val
})

const handleTabClick = (index) => {
  activeIndex.value = index
  emit('update:modelValue', index)
  emit('change', index)
}
</script>

<style lang="scss" scoped>
.segment-notch-tabs {
  padding: var(--sp-md, 16px);
}

.segment-tabs-container {
  position: relative;
  display: flex;
  background-color: var(--c-bg-secondary, #f7f8fa);
  border-radius: 999rpx;
  padding: 8rpx;
  overflow: hidden;
}

.segment-active {
  position: absolute;
  top: 8rpx;
  left: 0;
  width: calc(50% - 8rpx);
  height: calc(100% - 16rpx);
  background-color: var(--c-bg-primary, #ffffff);
  border-radius: 24rpx;
  box-shadow: 0 10rpx 20rpx rgba(0, 0, 0, 0.05);
  transition: transform 0.2s ease;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.segment-tab {
  flex: 1;
  position: relative;
  z-index: 2;
  padding: 20rpx 0;
  text-align: center;
  border-radius: 999rpx;
  
  &-text {
    position: relative;
    font-size: var(--fs-base, 14px);
    color: var(--c-text-tertiary, #c8c9cc);
    transition: color 0.2s ease, font-weight 0.2s ease;
  }
  
  &-active {
    .segment-tab-text {
      color: var(--c-text-primary, #323233);
      font-weight: var(--fw-semibold, 600);
    }
  }
}

.notch {
  position: absolute;
  width: 40rpx;
  height: 40rpx;
  background-color: var(--c-bg-secondary, #f7f8fa);
  z-index: 3;
  
  &-left {
    left: -20rpx;
    top: 50%;
    transform: translateY(-50%);
    border-radius: 0 50% 50% 0;
  }
  
  &-right {
    right: -20rpx;
    top: 50%;
    transform: translateY(-50%);
    border-radius: 50% 0 0 50%;
  }
}
</style>