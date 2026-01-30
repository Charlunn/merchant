/**
 * 举报入口组件
 * 职责：提供举报功能的入口
 * 使用者：商品详情、用户资料等页面
 */
<template>
  <view class="report-entry" @click="handleClick">
    <text class="report-entry-text">举报</text>
  </view>
</template>

<script setup>
import { navigateTo } from '@/utils/router'

const props = defineProps({
  targetType: {
    type: String,
    required: true // 'product' | 'user' | 'review'
  },
  targetId: {
    type: String,
    required: true
  }
})

const handleClick = () => {
  navigateTo('/pages-sub/ops/report/create', {
    targetType: props.targetType,
    targetId: props.targetId
  })
}
</script>

<style lang="scss" scoped>
.report-entry {
  padding: var(--sp-xs, 4px) var(--sp-sm, 8px);
  color: var(--c-text-secondary, #969799);
  font-size: var(--fs-sm, 12px);
  cursor: pointer;
  
  &:active {
    opacity: 0.7;
  }
  
  &-text {
    font-size: inherit;
    color: inherit;
  }
}
</style>
